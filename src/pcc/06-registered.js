// Registered businesses: the parties that registered for a project's Iulaan (collected the bid
// documents). Added in bulk from the vendor list or pasted, one by one if needed. The bids table
// starts with these names, so only the bid details are typed on the opening day.
const regOf = p => (Array.isArray(p.registered) ? p.registered : []);
const regHas = (p, name) => regOf(p).some(r => docKey(r.name) === docKey(name));
// Adds names not already listed (and new names to the vendor list); returns how many were added.
function regAdd(p, names, date) {
  let n = 0; p.registered = regOf(p);
  names.map(s2 => String(s2 || "").trim()).filter(Boolean).forEach(nm => {
    if (regHas(p, nm)) return; p.registered.push({ name: nm, date: date || today() }); n++;
    if (!(Z().vendors || []).some(y => docKey(y.name) === docKey(nm))) (Z().vendors = Z().vendors || []).push({ name: nm, category: (Z().vendorCats || [])[0] || "Other", status: "Active" });
  });
  return n;
}
async function regBulk(p) {
  const V = (Z().vendors || []).filter(v => v.status !== "Inactive" && v.status !== "Blacklisted").slice().sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const cats = [...new Set(V.map(v => v.category).filter(Boolean))].sort();
  const q = I("", { type: "search", placeholder: "Search businesses…", style: { flex: "1", minWidth: "180px" } });
  const cat = S([["", "All categories"], ...cats.map(c => [c, c])], "", { style: { width: "auto" } });
  const date = o("input", { type: "date", value: today() });
  const ticks = new Map(), cnt = o("b", {}, "0");
  const list = o("div", { class: "pcc-reg-pick" });
  const upd = () => { cnt.textContent = String([...ticks.values()].filter(c => c.checked && !c.disabled).length); };
  V.forEach(v => { const done = regHas(p, v.name), cb = o("input", { type: "checkbox", checked: done, disabled: done }); cb.onchange = upd; ticks.set(v, cb);
    v.__row = o("label", { class: "pcc-reg-opt" + (done ? " done" : "") }, cb, o("span", { dir: "auto" }, v.name, v.nameDv && v.nameDv !== v.name ? o("small", { class: "muted", dir: "rtl" }, " · " + v.nameDv) : null), v.category ? o("small", { class: "muted" }, v.category) : null, done ? o("small", { class: "pcc-tag" }, "Registered") : null); list.append(v.__row); });
  if (!V.length) list.append(o("p", { class: "muted small" }, "No businesses in the vendor list yet — paste or type the names below."));
  const shown = () => V.filter(v => v.__row.style.display !== "none");
  const filt = () => { const t = docKey(q.value); V.forEach(v => { v.__row.style.display = (!cat.value || v.category === cat.value) && (!t || docKey(v.name + " " + (v.nameDv || "")).includes(t)) ? "" : "none"; }); };
  q.addEventListener("input", filt); cat.addEventListener("change", filt);
  const allBtn = btn("Tick all shown", () => { shown().forEach(v => { const c = ticks.get(v); c.disabled || (c.checked = true); }); upd(); }, "small"), noneBtn = btn("Untick all", () => { ticks.forEach(c => { c.disabled || (c.checked = false); }); upd(); }, "small");
  const paste = o("textarea", { rows: 4, dir: "auto", placeholder: "Or paste names here, one per line (e.g. copied from an Excel column). New names are added to the vendor list." });
  const ok = await form("Registered businesses — " + p.ref, [o("div", { style: { gridColumn: "1/-1" } },
    o("p", { class: "muted small" }, "Tick the businesses that registered for this Iulaan. They are listed in the bids table so only the bid amount and documents need typing. A business that registered but did not submit a bid can be left empty there."),
    o("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", alignItems: "center" } }, q, cat, allBtn, noneBtn, o("span", { class: "muted small" }, cnt, " ticked")),
    list,
    o("div", { style: { marginTop: "10px" } }, paste),
    o("div", { class: "row", style: { marginTop: "8px", alignItems: "center", gap: "8px" } }, o("label", { class: "small" }, "Registration date"), date))], { one: true, ok: "Add",
    check: () => { if (![...ticks.values()].some(c => c.checked && !c.disabled) && !paste.value.trim()) throw err("Tick at least one business or paste names"); } });
  if (!ok) return;
  const names = [...V.filter(v => ticks.get(v).checked && !ticks.get(v).disabled).map(v => v.name), ...paste.value.split(/\r?\n/).map(l => l.split("\t")[0].replace(/^\s*\d+[.)]\s*/, "").trim())];
  save(() => { need("pdocs"); const n = regAdd(p, names, date.value || today()); audit(p, "Registered businesses added", n + " added"); }, "Registered businesses added");
}
async function regOne(p) {
  const nm = I("", { list: "pcc-vendors-reg", placeholder: "Business name" }), date = o("input", { type: "date", value: today() });
  if (!(await form("Add a registered business", [o("datalist", { id: "pcc-vendors-reg" }, (Z().vendors || []).map(v => o("option", { value: v.name }))), ["Name", nm], ["Registration date", date]], { check: () => { if (!nm.value.trim()) throw err("Type the business name"); if (regHas(p, nm.value)) throw err(nm.value.trim() + " is already registered"); } }))) return;
  save(() => { need("pdocs"); regAdd(p, [nm.value], date.value || today()); audit(p, "Registered business added", nm.value.trim()); }, "Added");
}
function regCard(p) {
  const R = regOf(p), ED = can("pdocs") && !p.__ro, bid = new Set((p.bidders || []).map(b => docKey(b.vendor)));
  const sub = R.filter(r => bid.has(docKey(r.name))).length;
  if (!R.length && !ED) return null;
  return o("div", { class: "card" }, o("div", { class: "row", style: { alignItems: "center" } }, o("h3", { style: { margin: 0 } }, "Registered businesses", R.length ? o("span", { class: "muted", style: { fontWeight: 400 } }, ` · ${R.length} registered` + ((p.bidders || []).length ? ` · ${sub} submitted` : "")) : null),
      ED ? o("div", { class: "grow right pcc-acts" }, btn("+ Add in bulk", () => regBulk(p), "small primary"), btn("+ Add one", () => regOne(p), "small")) : null),
    R.length ? o("div", { class: "pcc-reg-list" }, R.map((r, i) => o("span", { class: "pcc-reg-chip" + (bid.has(docKey(r.name)) ? " sub" : ""), title: (r.date ? "Registered " + fd(r.date) : "") + (bid.has(docKey(r.name)) ? " · bid submitted" : "") }, o("span", { class: "muted small" }, String(i + 1)), o("span", { dir: "auto" }, r.name), bid.has(docKey(r.name)) ? o("b", { class: "ok" }, "✓") : null,
        ED ? o("button", { type: "button", class: "x", title: "Remove", onclick: () => save(() => { need("pdocs"); p.registered = regOf(p).filter(x => x !== r); audit(p, "Registered business removed", r.name); }, "Removed") }, "✕") : null)))
      : o("p", { class: "muted small", style: { margin: "8px 0 0" } }, "No businesses registered yet. Add the ones that registered for the Iulaan — they will be listed in the bids table automatically."));
}
