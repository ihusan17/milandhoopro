// Registered businesses: the parties that registered for a project's Iulaan (collected the bid
// documents). Added in bulk from the vendor list or pasted, one by one if needed. The bids table
// starts with these names, so only the bid details are typed on the opening day.
const regOf = p => (Array.isArray(p.registered) ? p.registered : []);
// Registered businesses that may bid: when attending the information session is compulsory, only those who attended.
const regEligible = p => regOf(p).filter(r => !(p.infoSession && p.infoReq) || r.att);
const regHas = (p, name) => regOf(p).some(r => docKey(r.name) === docKey(name));
// Adds names not already listed (and new names to the vendor list); returns how many were added.
const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
// "10:30", "10.30 am", an Excel time fraction (0.4375) or the time part of "05/11/2026 10:30".
const cellHM = v => { const t = String(v ?? "").trim(); if (!t) return ""; if (/^0?\.\d+$/.test(t) || /^\d{5}\.\d+$/.test(t)) { const f = Number(t) % 1, m = Math.round(f * 1440); return f ? String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0") : ""; } const m = t.match(/(\d{1,2}[:.]\d{2}(?::\d{2})?\s*(?:[ap]\.?m\.?)?)\s*$/i); return m ? toHM(m[1].replace(/^(\d{1,2}[:.]\d{2}):\d{2}/, "$1")) : toHM(t); };
// A date-and-time cell: "11/4/2026, 5:45:23 AM", "04.11.2026 17:45", "2026-11-04 05:45" or an Excel
// date number (46330.24). order: "mdy" or "dmy" for slashed dates (worked out per column).
const cellDT = (v, order) => { const t = String(v ?? "").trim(); if (!t) return { date: "", time: "" };
  if (/^\d{5}(\.\d+)?$/.test(t)) return { date: toISO(String(Math.floor(Number(t)))) || "", time: /\./.test(t) ? cellHM(t) : "" };
  const m = t.match(/^(\d{1,4})[./-](\d{1,2})[./-](\d{2,4})\s*,?\s*(.*)$/); if (!m) return { date: toISO(t) || "", time: "" };
  let [, a, b, c, rest] = m, y, mo, d; if (a.length === 4) { y = a; mo = b; d = c; } else { y = c.length === 2 ? "20" + c : c; [mo, d] = order === "mdy" ? [a, b] : [b, a]; }
  const iso = `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`; return { date: isISO(iso) ? iso : "", time: rest ? cellHM(rest) : "" }; };
const dtOrder = vals => { let md = false, dm = false; vals.forEach(v => { const m = String(v ?? "").trim().match(/^(\d{1,2})[./-](\d{1,2})[./-]\d{2,4}/); if (m) { +m[2] > 12 && (md = true); +m[1] > 12 && (dm = true); } }); return md && !dm ? "mdy" : "dmy"; };
const hm12 = t => { if (!t) return ""; const [h, m] = t.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
const regWhen = r => [r.date ? fd(r.date) : "", hm12(r.time)].filter(Boolean).join(" · ");
function regAdd(p, names, date, time) {
  let n = 0; p.registered = regOf(p);
  names.map(s2 => String(s2 || "").trim()).filter(Boolean).forEach(nm => {
    if (regHas(p, nm)) return; p.registered.push({ name: nm, date: date || today(), time: time == null ? nowHM() : time }); n++;
  });
  return n;
}
async function regBulk(p) {
  // Only businesses that took part in projects before (registered, bid or contractor) — not the
  // shops and suppliers used for purchases.
  const seen = new Map(), use = (nm, pr) => { const k = docKey(nm); if (!k) return; const e = seen.get(k) || seen.set(k, { name: String(nm).trim(), n: 0, types: new Set() }).get(k); e.n++; pr.type && e.types.add(pr.type); };
  PRJ().forEach(pr => { if (pr.id === p.id) return; regOf(pr).forEach(r => use(r.name, pr)); (pr.bidders || []).forEach(b => use(b.vendor, pr)); pr.vendor && use(pr.vendor, pr); });
  const V = [...seen.values()].map(e => { const v = (Z().vendors || []).find(x => docKey(x.name) === docKey(e.name)) || {}; return { name: e.name, nameDv: v.nameDv, category: [...e.types].join(", "), n: e.n, status: v.status }; }).filter(v => v.status !== "Blacklisted").sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const cats = [...new Set(V.flatMap(v => v.category ? v.category.split(", ") : []))].sort();
  const q = I("", { type: "search", placeholder: "Search businesses…", style: { flex: "1", minWidth: "180px" } });
  const cat = S([["", "All types"], ...cats.map(c => [c, c])], "", { style: { width: "auto" } });
  const date = o("input", { type: "date", value: today() }), time = TM(nowHM());
  const ticks = new Map(), cnt = o("b", {}, "0");
  const list = o("div", { class: "pcc-reg-pick" });
  const upd = () => { cnt.textContent = String([...ticks.values()].filter(c => c.checked && !c.disabled).length); };
  V.forEach(v => { const done = regHas(p, v.name), cb = o("input", { type: "checkbox", checked: done, disabled: done }); cb.onchange = upd; ticks.set(v, cb);
    v.__row = o("label", { class: "pcc-reg-opt" + (done ? " done" : "") }, cb, o("span", { dir: "auto" }, v.name, v.nameDv && v.nameDv !== v.name ? o("small", { class: "muted", dir: "rtl" }, " · " + v.nameDv) : null), v.category ? o("small", { class: "muted" }, v.category + (v.n > 1 ? " · " + v.n + " projects" : "")) : null, done ? o("small", { class: "pcc-tag" }, "Registered") : null); list.append(v.__row); });
  if (!V.length) list.append(o("p", { class: "muted small" }, "No businesses from earlier projects yet — upload an Excel file or paste the names below."));
  const shown = () => V.filter(v => v.__row.style.display !== "none");
  const filt = () => { const t = docKey(q.value); V.forEach(v => { v.__row.style.display = (!cat.value || (v.category || "").split(", ").includes(cat.value)) && (!t || docKey(v.name + " " + (v.nameDv || "")).includes(t)) ? "" : "none"; }); };
  q.addEventListener("input", filt); cat.addEventListener("change", filt);
  const allBtn = btn("Tick all shown", () => { shown().forEach(v => { const c = ticks.get(v); c.disabled || (c.checked = true); }); upd(); }, "small"), noneBtn = btn("Untick all", () => { ticks.forEach(c => { c.disabled || (c.checked = false); }); upd(); }, "small");
  const upDates = {}; // registration date and time read from an uploaded sheet, by name
  const NAMEH = /business|company|bidder|contractor|supplier|party|firm|vendor|name|ނަން|ފަރާތ|ކުންފުނި|ވިޔަފާރި/i, DATEH = /date|ތާރީޚް|ތާރީހް/i, TIMEH = /time|ގަޑި/i;
  const upNote = o("div", { class: "pcc-reg-note", style: { display: "none" } });
  // Date and time for names without one (typed or pasted). Hidden when the file gives every name its own.
  const dtLbl = o("div", { class: "small", style: { fontWeight: 600 } }, "Registration date and time");
  const dtBox = o("div", { class: "pcc-reg-dt" }, dtLbl, o("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap" } }, date, time));
  const dtSync = () => { const L = paste.value.split(/\r?\n/).map(l => l.split("\t")[0].replace(/^\s*\d+[.)]\s*/, "").trim()).filter(Boolean), miss = L.filter(nm => !(upDates[docKey(nm)] || {}).date).length;
    dtBox.style.display = L.length && !miss ? "none" : ""; dtLbl.textContent = Object.keys(upDates).length && miss ? `Date and time for the ${miss} name${miss === 1 ? "" : "s"} without one in the file` : "Registration date and time"; };
  const fromExcel = async () => {
    const f = await pickFile(".xlsx,.xlsm"); if (!f) return;
    try {
      const book = await readBook(await toU8(f)); let best = null;
      // The heading row: a short cell such as "Business name" in a row with other headings (not a
      // title line like "Registered businesses — …"). An exact "Business name" / "Name" wins.
      book.forEach(sh => sh.rows.slice(0, 25).forEach((r, ri) => { if (!r) return; const filled = r.filter(v => String(v || "").trim()).length; if (filled < 2) return;
        r.forEach((h, c) => { const t = String(h || "").trim(); if (!t || t.length > 30 || !NAMEH.test(t) || /signature|ސޮއި|designation|registered|ރަޖިސްޓްރީވި/i.test(t)) return; const sc = (/^(business|company|bidder|contractor|party|vendor)?\s*name$|^ނަން$/i.test(t) ? 10 : 5) + filled; if (!best || sc > best.sc) best = { sh, ri, c, sc, dc: r.findIndex(x => DATEH.test(String(x || "")) && String(x).trim().length <= 30), tc: r.findIndex(x => TIMEH.test(String(x || "")) && !DATEH.test(String(x || "")) && String(x).trim().length <= 30) }; }); }));
      // No heading: take the first column that holds text in the first sheet.
      if (!best) { const sh = book[0]; const c = sh && (sh.rows.find(r => r && r.some(v => /[^\d\s.,-]/.test(String(v || "")))) || []).findIndex(v => /[^\d\s.,-]/.test(String(v || ""))); if (!sh || c < 0) throw err("No business names found in the file"); best = { sh, ri: -1, c, dc: -1, tc: -1 }; }
      const got = best.sh.rows.slice(best.ri + 1).filter(r => r && String(r[best.c] || "").trim() && !/^(total|ޖުމްލަ|ޖުމުލަ)/i.test(String(r[best.c]).trim()) && /[A-Za-z\u0780-\u07BF]/.test(String(r[best.c])));
      if (!got.length) throw err("No business names found under the heading in sheet " + best.sh.name);
      const have = new Set(paste.value.split(/\r?\n/).map(docKey)), add = [];
      const ord = best.dc >= 0 ? dtOrder(got.map(r => r[best.dc])) : "dmy";
      got.forEach(r => { const nm = String(r[best.c]).trim(); { const x = best.dc >= 0 ? cellDT(r[best.dc], ord) : { date: "", time: "" }, tm = best.tc >= 0 ? cellHM(r[best.tc]) || x.time : x.time; (x.date || tm) && (upDates[docKey(nm)] = { date: x.date, time: tm }); } if (!have.has(docKey(nm)) && !regHas(p, nm)) { have.add(docKey(nm)); add.push(nm); } });
      // Names from earlier projects are ticked; the rest go in the box below.
      const left = add;
      paste.value = [paste.value.trim(), ...left].filter(Boolean).join("\n"); dtSync();
      const skip = got.length - add.length;
      upNote.className = "pcc-reg-note ok"; upNote.replaceChildren(o("b", {}, `✓ ${add.length} business${add.length === 1 ? "" : "es"} read from the file`), add.length ? o("div", { class: "small pcc-reg-list2" }, add.map(nm => { const u = upDates[docKey(nm)] || {}; return o("div", {}, o("span", { dir: "auto" }, nm), u.date || u.time ? o("span", { class: "muted" }, " — " + [u.date ? fd(u.date) : "", hm12(u.time)].filter(Boolean).join(" · ")) : o("span", { class: "muted" }, " — no date in the file")); })) : null, o("div", { class: "small" }, add.length ? (add.every(nm => (upDates[docKey(nm)] || {}).date) ? "Dates and times are taken from the file. " : "") + "Press Add below to save them to this project." : "Nothing new to add.", skip ? ` ${skip} skipped (already registered or listed twice).` : ""));
    } catch (e) { upNote.className = "pcc-reg-note bad"; upNote.textContent = e.message; }
  };
  const tplDl = async () => { try { const u8 = await xlsxSimple({ sheet: "Registered", title: [`Registered businesses — ${p.ref}`, (p.nameDv || p.name || "") + (p.advertNo ? "  ·  Iulaan " + p.advertNo : "")], head: ["#", "Business name", "Registration date & time", "Phone", "Remarks"], rows: Array.from({ length: 20 }, (_, i) => [i + 1, "", "", "", ""]), widths: [6, 40, 26, 16, 30] }); ii(new Blob([u8], { type: MIME.xlsx }), `Registered_${safeName(p.ref)}.xlsx`); } catch (e) { xt(e.message, "err"); } };
  const paste = o("textarea", { rows: 8, dir: "auto", placeholder: "Paste names here, one per line (e.g. copied from an Excel column) — or upload an Excel file below." });
  paste.addEventListener("input", () => dtSync());
  const ok = await form("Registered businesses — " + p.ref, [o("div", { style: { gridColumn: "1/-1" } },
    o("p", { class: "muted small" }, "Upload the registration list from Excel, or paste the names (one per line). They are listed in the bids table so only the bid amount and documents need typing. A business that registered but did not submit a bid can be left empty there."),
    o("div", { style: { marginTop: "10px" } }, paste),
    o("div", { class: "row", style: { marginTop: "8px", gap: "8px", flexWrap: "wrap", alignItems: "center" } }, btn("Upload Excel file…", fromExcel, "small primary"), btn("Download Excel template", tplDl, "small"), o("span", { class: "muted small" }, "Reads the column headed Business name / Name / ނަން (and Registration date & time if there — one column, e.g. 11/4/2026, 5:45 AM).")),
    upNote,
    dtBox)], { one: true, ok: "Add",
    check: () => { if (!paste.value.trim()) throw err("Upload an Excel file or paste the names"); } });
  if (!ok) return;
  const names = [...paste.value.split(/\r?\n/).map(l => l.split("\t")[0].replace(/^\s*\d+[.)]\s*/, "").trim())];
  save(() => { need("pdocs"); const n0 = regOf(p).length, n = regAdd(p, names, date.value || today(), time.value || ""); regOf(p).slice(n0).forEach(r => { const d2 = upDates[docKey(r.name)]; d2 && d2.date && (r.date = d2.date); d2 && d2.time && (r.time = d2.time); }); audit(p, "Registered businesses added", n + " added"); }, "Registered businesses added");
}
async function regOne(p) {
  const nm = I("", { list: "pcc-vendors-reg", placeholder: "Business name" }), date = o("input", { type: "date", value: today() }), time = TM(nowHM());
  if (!(await form("Add a registered business", [o("datalist", { id: "pcc-vendors-reg" }, [...new Set(PRJ().flatMap(pr => [...regOf(pr).map(r => r.name), ...(pr.bidders || []).map(b => b.vendor), pr.vendor]).filter(Boolean))].map(v => o("option", { value: v }))), ["Name", nm], ["Registration date", date], ["Registration time", time]], { check: () => { if (!nm.value.trim()) throw err("Type the business name"); if (regHas(p, nm.value)) throw err(nm.value.trim() + " is already registered"); } }))) return;
  save(() => { need("pdocs"); regAdd(p, [nm.value], date.value || today(), time.value || ""); audit(p, "Registered business added", nm.value.trim()); }, "Added");
}
async function regWhenEdit(p, r) {
  const date = o("input", { type: "date", value: r.date || today() }), time = TM(r.time || "");
  if (!(await form("Registered — " + r.name, [["Registration date", date], ["Registration time", time]]))) return;
  save(() => { need("pdocs"); r.date = date.value || r.date; r.time = time.value || ""; audit(p, "Registration time changed", r.name + " · " + regWhen(r)); }, "Saved");
}
async function regExport(p) {
  const bid = new Set((p.bidders || []).map(b => docKey(b.vendor)));
  const u8 = await xlsxSimple({ sheet: "Registered", title: [`Registered businesses — ${p.ref}`, (p.nameDv || p.name || "") + (p.advertNo ? "  ·  Iulaan " + p.advertNo : "")], head: ["#", "Business name", "Registration date & time", "Bid submitted"], rows: regOf(p).map((r, i) => [i + 1, r.name, [r.date ? fd(r.date) : "", hm12(r.time)].filter(Boolean).join(" "), bid.has(docKey(r.name)) ? "Yes" : "No"]), widths: [6, 40, 26, 14] });
  ii(new Blob([u8], { type: MIME.xlsx }), `Registered_${safeName(p.ref)}.xlsx`);
}
// Before the bid opening: one list of everyone registered. After bids are entered: a progress bar and Submitted a bid / Did not submit lists.
const REG_ISM = new Set();
function regCard(p) {
  const R = regOf(p), ED = can("pdocs") && !p.__ro, bid = new Set((p.bidders || []).map(b => docKey(b.vendor))), hasBids = (p.bidders || []).length > 0;
  if (!R.length && !ED) return null;
  const S1 = R.map((r, i) => [r, i]).filter(([r]) => bid.has(docKey(r.name))), S2 = R.map((r, i) => [r, i]).filter(([r]) => !bid.has(docKey(r.name)));
  const rm = r => ED ? o("button", { type: "button", class: "x", title: "Remove " + r.name, onclick: () => save(() => { need("pdocs"); p.registered = regOf(p).filter(x => x !== r); audit(p, "Registered business removed", r.name); }, "Removed") }, "✕") : null;
  // Information session: when the Iulaan held one, each registered business is marked as attended or not.
  const IS = !!p.infoSession, nAtt = R.filter(r => r.att).length;
  const attEl = r => !IS ? null : ED ? o("button", { type: "button", dir: "ltr", class: "pcc-att" + (r.att ? " on" : ""), title: r.att ? "Attended the information session — click to undo" : "Mark as attended the information session", onclick: () => save(() => { need("pdocs"); r.att = !r.att; audit(p, r.att ? "Attended the information session" : "Attendance at the information session removed", r.name); }) }, r.att ? "✓ Attended" : "Attended?") : r.att ? o("span", { class: "pcc-att on", dir: "ltr" }, "✓ Attended") : null;
  // Information session: one button with a small menu (switches + tick all). Stays open across redraws.
  const isMenu = () => {
    const sw = (label, note, on, fn) => o("label", { class: "pcc-ism-it" }, o("span", {}, label, note ? o("small", {}, note) : null), o("input", { type: "checkbox", class: "pcc-sw", checked: on, disabled: !ED, onchange: e => fn(e.target.checked) }));
    const all = R.length > 0 && nAtt === R.length;
    const pop = o("div", { class: "pcc-ism-pop", hidden: !REG_ISM.has(p.id) },
      sw("Information session held", "Mark who attended; the TV shows the count", IS, v => save(() => { need("pdocs"); p.infoSession = v; audit(p, v ? "Information session held" : "Information session removed"); })),
      IS ? sw("Compulsory to bid", "Non-attendees are left out of Bids received", !!p.infoReq, v => save(() => { need("pdocs"); p.infoReq = v; audit(p, v ? "Attending the information session made compulsory to bid" : "Attending the information session no longer compulsory"); })) : null,
      ED && IS && R.length ? [o("hr"), o("button", { type: "button", class: "pcc-ism-ac", onclick: () => save(() => { need("pdocs"); R.forEach(r => { r.att = !all; }); audit(p, !all ? "All registered businesses marked as attended the information session" : "Attendance at the information session cleared"); }, all ? "Attendance cleared" : "All marked as attended") }, all ? "Untick all attended" : "✓ Tick all attended")] : null);
    const tag = IS ? (p.infoReq ? "Compulsory · " : "") + `${nAtt}/${R.length}` : "Off";
    const b = o("button", { type: "button", class: "pcc-ism-b" + (IS ? " on" : ""), onclick: e => { e.stopPropagation(); pop.hidden = !pop.hidden; pop.hidden ? REG_ISM.delete(p.id) : REG_ISM.add(p.id); } }, "Info session ", o("i", {}, tag), " ▾");
    const w = o("span", { class: "pcc-ism" }, b, pop);
    const close = e => { if (!document.contains(w)) return document.removeEventListener("click", close); if (!w.contains(e.target)) { pop.hidden = true; REG_ISM.delete(p.id); } };
    document.addEventListener("click", close);
    return w;
  };
  const row = ([r, i], ok) => o("div", { class: "pcc-rg-row" + (IS && !r.att ? " noatt" + (p.infoReq ? " inel" : "") : ""), title: IS && p.infoReq && !r.att ? "Did not attend the information session — cannot submit a bid" : null }, o("span", { class: "n" }, String(i + 1)), o("span", { class: "nm", dir: "auto" }, r.name), r.date || r.time ? (ED ? o("button", { type: "button", class: "d", title: "Change the registration date / time", onclick: () => regWhenEdit(p, r) }, regWhen(r)) : o("span", { class: "d" }, regWhen(r))) : null, attEl(r), ok ? o("span", { class: "tick" }, "✓") : ok === false ? o("span", { class: "dot" }) : null, rm(r));
  const pct = R.length ? Math.round(S1.length / R.length * 100) : 0;
  return o("div", { class: "card pcc-rg" }, o("div", { class: "row", style: { alignItems: "center" } }, o("h3", { style: { margin: 0 } }, "Registered businesses"),
      o("div", { class: "grow right pcc-acts" }, ED || IS ? isMenu() : null, R.length ? btn("⤓ Excel", () => regExport(p).catch(e => xt(e.message, "err")), "small") : null, ED ? btn("+ Add one", () => regOne(p), "small") : null, ED ? btn("+ Add in bulk", () => regBulk(p), "small primary") : null)),
    R.length ? (hasBids ? [
      // After the bid opening meeting: who submitted a bid and who did not.
      o("div", { class: "pcc-rg-bar" }, o("i", { style: { width: pct + "%" } })),
      o("div", { class: "small muted" }, o("b", { class: "pcc-rg-ok" }, `${S1.length} of ${R.length}`), " registered businesses submitted a bid at the opening", IS ? ` · ${nAtt} attended the information session` : ""),
      o("div", { class: "pcc-rg-cols" },
        o("div", { class: "pcc-rg-grp g1" }, o("h4", {}, o("span", {}, "✓ Submitted a bid"), o("span", {}, String(S1.length))), S1.length ? S1.map(x => row(x, true)) : o("div", { class: "pcc-rg-empty" }, "None of the registered businesses submitted a bid.")),
        o("div", { class: "pcc-rg-grp g2" }, o("h4", {}, o("span", {}, "Did not submit"), o("span", {}, String(S2.length))), S2.length ? S2.map(x => row(x, false)) : o("div", { class: "pcc-rg-empty" }, "Every registered business submitted a bid.")))]
      // Before the opening: one list of everyone registered.
      : [o("div", { class: "small muted", style: { marginTop: "10px" } }, o("b", {}, String(R.length)), ` business${R.length === 1 ? "" : "es"} registered`, IS ? o("span", {}, " · ", o("b", { class: "pcc-rg-ok" }, String(nAtt)), " attended the information session", p.infoReq && nAtt < R.length ? ` · ${R.length - nAtt} cannot bid (attendance compulsory)` : "") : null, p.bidOpening ? " · bid opening " + fd(p.bidOpening) + (p.bidOpeningTime ? " at " + hm12(toHM(p.bidOpeningTime)) : "") : ""),
        o("div", { class: "pcc-rg-grp g0", style: { marginTop: "12px" } }, o("div", { class: "pcc-rg-one" }, R.map((r, i) => row([r, i], null))))])
      : o("p", { class: "muted small", style: { margin: "8px 0 0" } }, "No businesses registered yet. Add the ones that registered for the Iulaan — they will be listed in the bids table automatically."));
}
