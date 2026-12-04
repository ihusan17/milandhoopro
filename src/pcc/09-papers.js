// Papers made by the portal, in one place.
// A · "📄 Documents ▾" in the project header: the papers of the stage the project is at now (the next one to
//     make highlighted), what each still needs, and all of them in one PDF. Earlier stages are listed under it.
// C · "🔍 Review papers" on a meeting row: one paper at a time — the page as it prints, its own details to
//     change beside it (the page follows), "Looks good" to go on; then every paper in one PDF, in signing order.
const PAPER_STAGES = [["eval", "Evaluation"], ["bid", "Bid Committee"], ["done", "Completion"]];
const lastMeet = (p, k) => MEETS().filter(m => m.kind === k && mItems(m).some(it => it.projectId === p.id)).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))[0];
const meetHref = (m, k) => "#/projects/meetings/" + ((m && mYear(m)) || today().slice(0, 4)) + "/" + k;
// Project details a paper needs that can be typed in straight away (step 2 / Fill in).
const PNEED = { nameDv: ["Project name (Dhivehi)", "dv"], advertNo: ["Iulaan number", "text"], advertised: ["Iulaan date", "date"], estimate: ["Estimated cost (MVR)", "money"] };
const needF = (p, keys) => keys.filter(k => p[k] == null || String(p[k]).trim() === "").map(k => ({ p, key: k, label: PNEED[k][0] }));
const needL = (cond, label, href) => cond ? [{ label, href }] : [];
const stageNow = p => isDone(p) ? "done" : lastMeet(p, "bid") ? "bid" : "eval";

// Every paper of a project. M: { eval, bid } meetings to use (default: the project's latest of each).
function papersOf(p, M = {}) {
  const E = M.eval !== undefined ? M.eval : lastMeet(p, "eval"), B = M.bid !== undefined ? M.bid : lastMeet(p, "bid");
  const ev = "#/project/" + p.id + "/eval", cp = "#/project/" + p.id + "/completion", nb = (p.bidders || []).length, nm = (p.committees.eval || []).length;
  const bids = needL(!nb, "Bids", ev), L = [];
  L.push({ stage: "eval", key: "pr02", obj: p, ic: "✍", name: "PR-02 Declarations", note: nm ? nm + " members · one page each" : "one page per member", needs: needL(!nm, "Evaluation Committee members", ev), open: () => pr02Pdf(p), run: () => pr02Pdf(p, false) });
  L.push({ stage: "eval", key: "evform", obj: p, ic: "📋", name: "Bid Evaluation Form", note: nb ? nb + " bid" + (nb === 1 ? "" : "s") : "", needs: [...needL(!critsOf(p).length, "Evaluation criteria", ev), ...bids], open: () => evFormPdf(p), run: () => evFormPdf(p, false) });
  L.push({ stage: "eval", key: "evrpt", obj: p, ic: "📄", name: "Bid Evaluation Report", note: "findings & decision", needs: bids, open: () => evRptOpen(p), run: () => evRptPdf(p, false) });
  L.push({ stage: "eval", key: "pr03", obj: E, ic: "📑", name: "PR-03 Project summary", note: E ? E.ref || "" : "", needs: [...needL(!E, "Evaluation meeting", meetHref(null, "eval")), ...needF(p, ["nameDv", "estimate", "advertised"]), ...bids], open: () => pr03Pdf(E), run: () => pr03Pdf(E, false, true) });
  const its = B ? mItems(B) : [], award = !B || its.some(it => it.projectId === p.id && it.type === "award"), noB = needL(!B, "Bid Committee meeting", meetHref(null, "bid"));
  const memb = needL(B && !(B.members || []).length, "Members of meeting " + (B && B.ref || ""), meetHref(B, "bid")), w = winner(p);
  L.push({ stage: "bid", key: "inv", obj: B, ic: "✉", name: "Invitation to members", note: B ? "one letter, attendance table" : "", needs: [...noB, ...needF(p, ["nameDv", "advertNo"]), ...memb], open: () => bcInvOpen(B), run: () => bcInvPdf(B, false) });
  L.push({ stage: "bid", key: "yau", obj: B, ic: "📝", name: "Yaumiyya (PR-07)", note: its.length ? its.length + " agenda item" + (its.length === 1 ? "" : "s") : "", needs: [...noB, ...needF(p, ["nameDv", "advertNo"]), ...memb], open: () => yauPdf(B), run: () => yauPdf(B, false) });
  if (award) {
    const win = needL(!w, "Winning bid", ev);
    L.push({ stage: "bid", key: "pr05", obj: B, ic: "🏆", name: "PR-05 Award sheet", note: "one page per award item", needs: [...noB, ...needF(p, ["nameDv"]), ...win], open: () => pr05Pdf(B), run: () => pr05Pdf(B, false) });
    L.push({ stage: "bid", key: "pr12", obj: B, ic: "📊", name: "PR-12 Award Data Sheet", note: "landscape", needs: [...noB, ...needF(p, ["estimate", "advertNo"]), ...win], open: () => pr12Pdf(B), run: () => pr12Pdf(B, false) });
  }
  const later = !isDone(p);
  L.push({ stage: "done", key: "wcl", obj: p, ic: "✅", name: "Work Completion Letter", note: p.wclRef ? "Letter " + p.wclRef : "number from the Letters series", later, needs: wclMissing(p).map(x => ({ label: x.replace(/\s*\(.*\)$/, ""), href: cp })), open: () => wclPdf(p, true), run: () => wclPdf(p, false) });
  L.push({ stage: "done", key: "wcr", obj: p, ic: "📷", name: "Work Completion Report", note: "details, photos, signatures", later, needs: wcrMissing(p).map(x => ({ label: x.replace(/\s*\(.*\)$/, ""), href: cp })), open: () => wcrPdf(p, true), run: () => wcrPdf(p, false) });
  return L;
}
const paperMade = x => x.obj && x.obj.made && x.obj.made[x.key];
const paperStatus = x => x.later ? ["na", "after work is done"] : x.needs.length ? ["ms", "needs: " + x.needs.map(n => n.label.toLowerCase()).join(", ")] : paperMade(x) ? ["ok", "made " + fd(paperMade(x)).slice(0, 5)] : ["rd", "ready"];
// Note the day a paper was printed (shown as "made").
function paperMark(x) { if (!x.obj || !can("projects")) return; try { save(() => { x.obj.made = { ...(x.obj.made || {}), [x.key]: today() }; }); } catch (e) {} }
// Make one paper, noting it as made once it is printed.
async function paperOpen(x) {
  PDF_MARK = () => paperMark(x);
  try { await x.open(); } catch (e) { xt(e.message, "err"); } finally { PDF_MARK = null; }
}
async function paperSet(title, fname, L) {
  const jobs = L.map(x => ({ label: x.name, run: async () => { PDF_MARK = () => paperMark(x); try { await x.run(); } finally { PDF_MARK = null; } } }));
  return pdfBundle({ title, fname, jobs, view: true });
}

// Type in the details that can be typed (project fields); the others are links to where they are entered.
function needInputs(N) {
  const F = [], links = [], seen = new Set();
  N.forEach(n => { const k = n.p ? n.p.id + ":" + n.key : n.label + n.href; if (seen.has(k)) return; seen.add(k);
    if (n.p) { const t = PNEED[n.key][1], v = n.p[n.key] ?? ""; F.push({ n, el: t === "dv" ? DVI(v) : t === "date" ? D(v) : I(v, t === "money" ? { placeholder: "MVR", inputmode: "decimal" } : {}) }); } else links.push(n); });
  return { F, links };
}
function needSave(F) {
  const out = [];
  F.forEach(({ n, el }) => { const t = PNEED[n.key][1]; if (!String(el.value || "").trim()) return; out.push([n.p, n.key, t === "money" ? parseMoney(el, n.label) : el.value.trim()]); });
  if (!out.length) return 0;
  save(() => { need("projects"); out.forEach(([p, k, v]) => { p[k] = v; audit(p, "Filled in for the papers", PNEED[k][0]); }); }, "Saved");
  return out.length;
}
const needLinks = (links, done) => links.length ? o("div", { class: "pcc-pp-links" }, o("div", { class: "muted small" }, "Entered elsewhere:"), links.map(n => o("a", { href: n.href, onclick: () => done && done() }, n.label + " ›"))) : null;
const lastBack = () => [...document.querySelectorAll(".modal-back")].pop();
async function paperFill(x) {
  const { F, links } = needInputs(x.needs);
  let back = null;
  const pr = Mt(x.name + " — fill in", [o("p", { class: "muted small" }, "These details are missing. They are saved on the project and used by every paper."), F.length ? o("div", { class: "pcc-pp-form" }, F.map(({ n, el }) => o("label", {}, o("span", {}, n.label), el))) : null, needLinks(links, () => back && back.click())],
    F.length ? [{ label: "Cancel", value: false }, { label: "Save", primary: true, onClick: () => { try { needSave(F); return true; } catch (e) { xt(e.message, "err"); return false; } } }] : [{ label: "Close", value: false }]);
  back = lastBack();
  await pr;
}

// ----- A · header button
const PP_OPEN = new Set();
function papersMenu(p) {
  const L = papersOf(p), now = stageNow(p), si = PAPER_STAGES.findIndex(s2 => s2[0] === now);
  const pop = o("div", { class: "pcc-pp-pop", hidden: !PP_OPEN.has(p.id) });
  const close = () => { pop.hidden = true; PP_OPEN.delete(p.id); };
  const go = fn => e => { e.stopPropagation(); close(); fn(); };
  const firstReady = L.find(x => x.stage === now && !x.later && !x.needs.length && !paperMade(x));
  // The stage the project is at comes first, then the earlier ones, then the later ones.
  const ord = [si, ...PAPER_STAGES.map((_, i) => i).filter(i => i < si).reverse(), ...PAPER_STAGES.map((_, i) => i).filter(i => i > si)];
  ord.map(i => [PAPER_STAGES[i], i]).forEach(([[k, lab], i]) => {
    const X = L.filter(x => x.stage === k); if (!X.length) return;
    const m = k === "done" ? null : lastMeet(p, k);
    const cap = (i < si ? "DONE — " : i === si ? "NOW — " : "LATER — ") + lab.toUpperCase() + (m ? " · " + (m.ref || "") + (m.date ? " · " + fd(m.date) : "") : "");
    pop.append(o("div", { class: "pcc-pp-h" + (i === si ? " now" : "") }, cap));
    if (i === si) {
      X.forEach(x => { const [c, t] = paperStatus(x), hl = x === firstReady;
        pop.append(o("div", { class: "pcc-pp-it" + (hl ? " hl" : "") }, o("span", { class: "ic" }, x.ic), o("span", { class: "nm" }, hl ? o("b", {}, x.name) : x.name, x.note ? o("small", {}, x.note) : null),
          o("span", { class: "pcc-pp-st " + c, title: t }, t),
          x.later ? null : x.needs.length ? o("button", { type: "button", class: "pcc-pp-b", onclick: go(() => paperFill(x)) }, "Fill in") : o("button", { type: "button", class: "pcc-pp-b" + (hl ? " p" : ""), title: "View " + x.name, onclick: go(() => paperOpen(x)) }, "👁 View"))); });
      const R = X.filter(x => !x.later && !x.needs.length);
      if (R.length > 1) pop.append(o("button", { type: "button", class: "pcc-pp-all", onclick: go(() => paperSet(lab + " papers — " + p.ref, lab + " papers " + (p.ref || ""), R)) }, "📦 ", o("b", {}, `All ${R.length} in one PDF`)));
      if (m && can("pdocs")) pop.append(o("button", { type: "button", class: "pcc-pp-all", onclick: go(() => meetReview(m)) }, "🔍 Review papers for meeting " + (m.ref || "") + " ›"));
    } else {
      // Earlier / later stages: one line, each paper a small link.
      pop.append(o("div", { class: "pcc-pp-it dim" }, X.map(x => x.later || x.needs.length ? o("span", { class: "pcc-pp-ch off", title: paperStatus(x)[1] }, x.ic + " " + x.name.replace(/^Work Completion /, "")) : o("button", { type: "button", class: "pcc-pp-ch", title: "View " + x.name, onclick: go(() => paperOpen(x)) }, x.ic + " " + x.name.replace(/^Work Completion /, "").replace(/ \(PR-07\)| Declarations| Project summary| Award sheet| Award Data Sheet/, "")))));
    }
  });
  const b = o("button", { type: "button", class: "btn small primary pcc-pp-btn", onclick: e => { e.stopPropagation(); pop.hidden = !pop.hidden; pop.hidden ? PP_OPEN.delete(p.id) : PP_OPEN.add(p.id); } }, "📄 Documents ▾");
  const w = o("span", { class: "pcc-pp" }, b, pop);
  const out = e => { if (!document.contains(w)) return document.removeEventListener("click", out); if (!w.contains(e.target)) close(); };
  document.addEventListener("click", out);
  return w;
}

// ----- C · Review papers of a meeting
// The papers of a meeting, in signing order (the same paper for several projects is listed once per project).
function meetPapers(m) {
  const P = mItems(m).map(it => prj(it.projectId)).filter(Boolean).filter((p, i, a) => a.indexOf(p) === i);
  const all = P.flatMap(p => papersOf(p, m.kind === "eval" ? { eval: m } : { bid: m }).filter(x => x.stage === m.kind).map(x => ({ ...x, p })));
  const order = m.kind === "eval" ? ["pr02", "evform", "evrpt", "pr03"] : ["inv", "yau", "pr05", "pr12"];
  const out = [];
  order.forEach(k => { const X = all.filter(x => x.key === k);
    if (!X.length) return;
    if (X[0].obj === m) out.push({ ...X[0], needs: X.flatMap(x => x.needs), sub: "" }); // one paper for the whole meeting
    else X.forEach(x => out.push({ ...x, sub: P.length > 1 ? x.p.ref : "" })); });
  return { P, L: out };
}
// Each paper's own details, shown beside the page. read() saves them; reset() brings the standard wording back.
const rvId = (x, m) => x.key + (x.obj === m ? "" : ":" + x.p.id);
const rvChecked = m => mItems(m).length ? meetPapers(m).L.filter(x => m.checked && m.checked[rvId(x, m)]).length : 0;
function rvEditor(x, m) {
  const F = OFF(), fld = (label, el, hint) => o("div", { class: "pcc-rv-f" }, o("label", {}, label), el, hint ? o("small", { class: "muted" }, hint) : null);
  const ta = (v, r) => { const t = DVT(v); t.rows = r; return t; }, info = t => o("p", { class: "pcc-rv-info" }, t);
  const p = x.p;
  if (x.key === "inv") {
    const std = bcInvDefault(m), t = ta(m.invText || std, 6), dt = D(bcInvDate(m)), sg = DVI(m.invSigner || F.headName || ""), st = DVI(m.invSignerTitle || F.headTitleDv || "");
    return { note: "Changes are kept for this meeting only.", nodes: [fld("Invitation text", t), fld("Letter date", dt), fld("Signed by", sg), fld("Post", st)],
      read: () => { const v = t.value.trim(); m.invText = v && v !== std ? v : ""; m.invSigner = sg.value.trim() !== (F.headName || "") ? sg.value.trim() : ""; m.invSignerTitle = st.value.trim() !== (F.headTitleDv || "") ? st.value.trim() : ""; m.invDate = dt.value && dt.value !== bcInvDate({ ...m, invDate: "" }) ? dt.value : ""; },
      reset: () => { t.value = std; } };
  }
  if (x.key === "evrpt") {
    const std = evRptDefault(p), cur = Object.assign({}, std, p.evRpt || {}), a = ta(cur.intro, 3), b = ta(cur.finds, 7), c = ta(cur.dec, 4), e = ta(cur.extra, 2), dt = D((p.evRpt && p.evRpt.date) || p.evaluation || today());
    return { note: "Changes are kept for this project only.", nodes: [fld("Report date", dt), fld("ތަޢާރަފް — Introduction", a), fld("ފާހަގަކުރެވުނު ކަންތައްތައް — Findings", b, "One per line"), fld("ނިންމުން — Decision", c), fld("އިތުރު ތަފުސީލު — More details", e)],
      read: () => { const r = {}; [["intro", a], ["finds", b], ["dec", c], ["extra", e]].forEach(([k, el]) => { const v = el.value.trim(); v && v !== std[k] && (r[k] = v); }); dt.value && dt.value !== (p.evaluation || "") && (r.date = dt.value); p.evRpt = Object.keys(r).length ? r : undefined; },
      reset: () => { a.value = std.intro; b.value = std.finds; c.value = std.dec; e.value = std.extra; } };
  }
  if (x.key === "pr03") {
    const S0 = m.pr03 || {}, dt = D(S0.date || m.date || today()), a = DVI(S0.prep || secDefault("eval")), b = DVI(S0.chk || F.pr03Chk || ""), c = DVI(S0.apr || F.pr03Apr || "");
    return { note: "Kept for this meeting; Checked by and Approved by are remembered for the next one.", nodes: [fld("Date", dt), fld("Prepared by (ތައްޔާރުކުރީ)", a), fld("Checked by (ޗެކްކުރީ)", b), fld("Approved for the agenda by (ހުއްދަ ދެއްވި)", c)],
      read: () => { m.pr03 = { date: dt.value, prep: a.value.trim(), chk: b.value.trim(), apr: c.value.trim() }; F.pr03Chk = b.value.trim(); F.pr03Apr = c.value.trim(); } };
  }
  if (x.key === "pr02") {
    const L = (p.committees.eval || []).filter(y => !y.onLeave), rows = L.map(y => ({ y, des: DVI(y.designationDv || ""), id: I(y.idCard || "", { placeholder: "e.g. A123456", dir: "ltr" }) }));
    return { note: "One page per member. Saved on this project's Evaluation Committee.", nodes: rows.length ? rows.map(r => o("div", { class: "pcc-rv-mem" }, o("b", { dir: "auto" }, r.y.nameDv || r.y.name), fld("Post", r.des), fld("ID card number", r.id))) : [info("No Evaluation Committee members on this project.")],
      read: () => rows.forEach(r => { r.y.designationDv = r.des.value.trim(); r.y.idCard = r.id.value.trim(); }) };
  }
  if (x.key === "yau") {
    const sp = secPick(m.secretary ?? secDefault(m.kind));
    sp.el.querySelector("select").dataset.rv = "1";
    return { note: "The wording of each agenda item is changed in the meeting box (✎ Meeting).", nodes: [fld("Secretary (writes the Yaumiyya)", sp.el)], read: () => { m.secretary = sp.read(); } };
  }
  return { note: x.key === "evform" ? "Made from the bids and the evaluation criteria — change them on the project's Bid evaluation tab." : "Made from the bids, the winning bid and the meeting — nothing to type here.", nodes: [], read: null };
}
async function meetReview(m) {
  if (!mItems(m).length) return xt("Add the projects of this meeting first", "err");
  const ED = can("pdocs");
  // PR-03 needs its date and signers: start from the usual ones (changed on the right).
  if (!m.pr03 && m.kind === "eval" && ED) save(() => { m.pr03 = { date: m.date || today(), prep: secDefault("eval"), chk: OFF().pr03Chk || "", apr: OFF().pr03Apr || "" }; });
  let L = meetPapers(m).L, i = Math.max(0, L.findIndex(x => !(m.checked && m.checked[rvId(x, m)]))), tok = 0, tmr = null;
  if (i < 0) i = 0;
  const list = o("div", { class: "pcc-rv-list" }), frame = o("iframe", { class: "pcc-rv-frame", title: "Page preview" }), pv = o("div", { class: "pcc-rv-pv" }, frame), pages = o("span", { class: "pcc-rv-pages" });
  const side = o("div", { class: "pcc-rv-ed" }), foot = o("div", { class: "pcc-rv-ft" }), prog = o("span", { class: "pcc-rv-prog" });
  const isChk = x => !!(m.checked && m.checked[rvId(x, m)]);
  const setChk = (x, v) => save(() => { m.checked = { ...(m.checked || {}) }; v ? (m.checked[rvId(x, m)] = today()) : delete m.checked[rvId(x, m)]; });
  const drawProg = () => { const n = L.filter(isChk).length; prog.replaceChildren(`${n} of ${L.length} checked`, o("i", {}, o("b", { style: { width: (L.length ? n / L.length * 100 : 0) + "%" } }))); };
  const drawList = () => list.replaceChildren(o("h5", {}, "PAPERS · IN SIGNING ORDER"), ...L.map((x, j) => o("button", { type: "button", class: "pcc-rv-it" + (j === i ? " on" : ""), onclick: () => { i = j; show(); } },
    o("span", { class: "ic" }, x.ic), o("span", { class: "nm" }, x.name.replace(/ Declarations| Project summary| Award sheet| Award Data Sheet/, "").replace(/^Bid Evaluation /, "Evaluation "), x.sub ? o("small", {}, x.sub) : null),
    x.needs.length ? o("span", { class: "pcc-rv-st ms", title: "needs: " + x.needs.map(n => n.label).join(", ") }, "▲") : isChk(x) ? o("span", { class: "pcc-rv-st ok", title: "Checked " + fd(m.checked[rvId(x, m)]) }, "✓") : j === i ? o("span", { class: "pcc-rv-st now" }, "now") : null)), o("div", { class: "pcc-rv-pw" }, prog));
  // The page as it will print, made the same way as the PDF.
  const render = async () => {
    const x = L[i], t = ++tok;
    if (x.needs.length) { frame.style.display = "none"; pv.querySelector(".pcc-rv-miss")?.remove(); pv.append(o("div", { class: "pcc-rv-miss" }, o("b", {}, "▲ This paper needs:"), o("ul", {}, x.needs.map(n => o("li", {}, n.label))), o("p", { class: "muted small" }, "Fill it in on the right — the page appears here as soon as it is complete."))); pages.textContent = ""; return; }
    pv.querySelector(".pcc-rv-miss")?.remove(); frame.style.display = "";
    PDF_CAP = []; try { await x.run(); } catch (e) { xt(e.message, "err"); } const c = PDF_CAP; PDF_CAP = null;
    if (t !== tok || !c.length) return;
    let y = 0; try { y = frame.contentWindow.scrollY || 0; } catch (e) {}
    frame.srcdoc = pdfHtml({ ...c[0], view: true });
    const wait = () => { const w = frame.contentWindow; if (t !== tok) return; if (w && w.__ready) { const n = frame.contentDocument.querySelectorAll(".sheet").length; pages.textContent = n + " page" + (n === 1 ? "" : "s") + (c[0].land ? " · landscape" : ""); try { frame.contentWindow.scrollTo(0, y); } catch (e) {} } else setTimeout(wait, 120); };
    setTimeout(wait, 120);
  };
  let cur = null;
  const apply = () => { if (!cur || !cur.read || !ED) return; const x = L[i]; save(() => { need("pdocs"); cur.read(); }); isChk(x) && setChk(x, false); L = meetPapers(m).L; drawList(); drawProg(); render(); };
  const show = () => {
    const x = L[i]; cur = rvEditor(x, m);
    const { F: NF, links } = needInputs(x.needs);
    const fill = NF.length || links.length ? o("div", { class: "pcc-rv-need" }, o("b", {}, "▲ Missing"), NF.length ? o("div", { class: "pcc-pp-form" }, NF.map(({ n, el }) => o("label", {}, o("span", {}, n.label), el))) : null,
      NF.length && ED ? btn("Save", () => { try { needSave(NF); } catch (e) { return xt(e.message, "err"); } L = meetPapers(m).L; show(); }, "small primary") : null, needLinks(links, close)) : null;
    side.replaceChildren(o("h4", {}, x.ic + " " + x.name, x.sub ? o("small", {}, " · " + x.sub) : null), o("p", { class: "muted small" }, cur.note), fill, ...cur.nodes);
    side.querySelectorAll("input,textarea,select").forEach(el => { if (fill && fill.contains(el)) return; el.disabled = el.disabled || !ED; const ev = () => { clearTimeout(tmr); tmr = setTimeout(apply, 650); }; el.addEventListener("input", ev); el.addEventListener("change", ev); });
    const last = i === L.length - 1, ready = L.filter(y => !y.needs.length), allOk = ready.length > 0 && ready.every(isChk);
    foot.replaceChildren(btn("‹ Previous", () => { i = Math.max(0, i - 1); show(); }, i ? "" : "ghost"), o("span", { class: "grow" }),
      cur.reset && ED ? btn("↺ Standard wording", () => { cur.reset(); apply(); }) : null,
      !x.needs.length ? btn("🖨 Print this", () => { PDF_MARK = () => paperMark(x); Promise.resolve(x.run()).catch(e => xt(e.message, "err")).finally(() => { PDF_MARK = null; }); }) : null,
      allOk || (last && isChk(x)) ? btn(`🖨 Print all (${ready.length})`, () => paperSet((m.kind === "eval" ? "Evaluation" : "Bid Committee") + " papers — " + (m.ref || ""), (m.kind === "eval" ? "Evaluation papers " : "Bid Committee papers ") + (m.ref || ""), ready), "primary")
        : btn(last ? "✓ Looks good" : "✓ Looks good — next ›", () => { if (x.needs.length) return xt("Fill in what this paper needs first", "err"); setChk(x, true); const nx = L.findIndex((y, j) => j > i && !isChk(y)); i = nx >= 0 ? nx : last ? i : i + 1; show(); }, "primary"));
    drawList(); drawProg(); render();
  };
  const onKey = e => { if (e.key === "Escape" && !document.querySelector(".modal-back")) close(); };
  const close = () => { clearTimeout(tmr); tok++; back.remove(); document.removeEventListener("keydown", onKey); document.body.classList.remove("pcc-rv-open"); try { save(() => {}); } catch (e) {} };
  const back = o("div", { class: "pcc-rv-back" }, o("div", { class: "pcc-rv", role: "dialog", "aria-label": "Review papers" },
    o("div", { class: "pcc-rv-hd" }, o("div", {}, o("b", {}, "🔍 Review papers — " + (m.ref || "")), o("small", {}, (m.kind === "eval" ? "Evaluation Committee" : "Bid Committee") + (m.date ? " · " + fd(m.date) : "") + " · " + mItems(m).map(it => (prj(it.projectId) || {}).ref).join(", "))), o("span", { class: "grow" }), pages, btn("✕ Close", () => close(), "small")),
    o("div", { class: "pcc-rv-body" }, list, pv, side), foot));
  document.body.append(back); document.body.classList.add("pcc-rv-open"); document.addEventListener("keydown", onKey);
  show();
}
