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
async function paperSet(title, fname, L, m) {
  const jobs = L.map(x => ({ label: x.name, run: async () => { PDF_MARK = () => paperMark(x); PDF_BOXES = m ? boxesOf(m, x) : null; try { await x.run(); } finally { PDF_MARK = null; PDF_BOXES = null; } } }));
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
// The papers of a meeting, in signing order. x.id is unique in the meeting; x.grp is the committee they belong to.
//  Evaluation Committee meeting: PR-02, Evaluation form, Evaluation report for each project, then PR-03.
//  Bid Committee meeting: for each award — PR-02, Evaluation form, Evaluation report; PR-03 for each award,
//  variation or time extension; then one Invitation and one Yaumiyya; PR-05 for each decision; PR-12 for each award.
const DEC_TYPES = ["award", "variation", "extension", "termination"];
function meetPapers(m) {
  const IT = mItems(m), uniq = a => a.filter((p, i, A) => p && A.indexOf(p) === i), P = uniq(IT.map(it => prj(it.projectId)));
  const one = P.length === 1, out = [];
  const pp = (p, key, M) => { const x = papersOf(p, M).find(y => y.key === key); return x ? { ...x, p } : null; };
  const add = (x, id, grp, extra = {}) => x && out.push({ ...x, id, grp, sub: one ? "" : (x.p && !extra.whole ? x.p.ref : ""), ...extra });
  if (m.kind === "eval") {
    P.forEach(p => ["pr02", "evform", "evrpt"].forEach(k => add(pp(p, k, { eval: m }), k + ":" + p.id, "eval")));
    const X = P.map(p => pp(p, "pr03", { eval: m })).filter(Boolean);
    X.length && add({ ...X[0], needs: X.flatMap(x => x.needs) }, "pr03", "eval", { whole: true, sub: "" });
    return { P, L: out };
  }
  // Which papers each project's items make comes from Setup › Bid document types: the strongest rule wins
  // ("y" always beats "o" optional beats "n" never) when a project has several items.
  const RANK = { n: 0, o: 1, y: 2 }, best = L2 => L2.reduce((a, v) => RANK[v || "n"] > RANK[a] ? (v || "n") : a, "n");
  const lvP = (p, k) => best(IT.filter(it => it.projectId === p.id).map(it => docType(it.type).papers[k]));
  const lvAll = k => best(IT.map(it => docType(it.type).papers[k]));
  const has = (p, t) => IT.some(it => it.projectId === p.id && it.type === t);
  P.forEach(p => { const aw = has(p, "award");
    ["pr02", "evform", "evrpt"].forEach(k => { const lv = lvP(p, k); lv !== "n" && add(pp(p, k, { eval: lastMeet(p, "eval") || null }), k + ":" + p.id, "eval", { def: lv === "y" }); });
    const l3 = lvP(p, "pr03");
    l3 !== "n" && add({ key: "pr03", obj: m, p, ic: "📑", name: "PR-03 Project summary", note: "", needs: [...needF(p, ["nameDv", ...(aw ? ["estimate", "advertised"] : [])]), ...needL(aw && !(p.bidders || []).length, "Bids", "#/project/" + p.id + "/eval")], open: () => pr03Pdf(m, true, true, p.id), run: () => pr03Pdf(m, false, true, p.id) }, "pr03:" + p.id, "eval", { def: l3 === "y" }); });
  const inv = P.length && pp(P[0], "inv", { bid: m }), yau = P.length && pp(P[0], "yau", { bid: m });
  const allNeeds = k => P.flatMap(p => (pp(p, k, { bid: m }) || { needs: [] }).needs);
  const li = lvAll("inv"), ly = lvAll("yau");
  inv && li !== "n" && add({ ...inv, needs: allNeeds("inv") }, "inv", "bid", { whole: true, sub: "", def: li === "y" });
  yau && ly !== "n" && add({ ...yau, needs: allNeeds("yau") }, "yau", "bid", { whole: true, sub: "", def: ly === "y" });
  P.forEach(p => { const aw = has(p, "award"), w = winner(p), l5 = lvP(p, "pr05"), l12 = lvP(p, "pr12");
    const t5 = IT.find(it => it.projectId === p.id && docHas(it.type, "pr05")), title = (t5 && docType(t5.type).pr05) || (aw ? "Award sheet" : "Decision sheet");
    l5 !== "n" && add({ key: "pr05", obj: m, p, ic: "🏆", name: "PR-05 " + title, note: "", needs: [...needF(p, ["nameDv"]), ...needL(aw && !w, "Winning bid", "#/project/" + p.id + "/eval")], open: () => pr05Pdf(m, true, p.id), run: () => pr05Pdf(m, false, p.id) }, "pr05:" + p.id, "bid", { def: l5 === "y" });
    l12 !== "n" && add({ key: "pr12", obj: m, p, ic: "📊", name: "PR-12 Award Data Sheet", note: "", needs: [...needF(p, ["estimate", "advertNo"]), ...needL(!winner(p), "Winning bid", "#/project/" + p.id + "/eval")], open: () => pr12Pdf(m, true, p.id), run: () => pr12Pdf(m, false, p.id) }, "pr12:" + p.id, "bid", { def: l12 === "y" }); });
  return { P, L: out };
}
// Which papers are in the set: the meeting's own choice, else the office default for that paper, else the rule.
const paperOn = (x, m) => { const c = m.papers || {}, d = Z().paperDefaults || {}; return x.id in c ? !!c[x.id] : x.key in d ? !!d[x.key] : x.def !== false; };
const rvId = x => x.id;
const rvChecked = m => { const L = meetPapers(m).L.filter(x => paperOn(x, m)); return [L.filter(x => m.checked && m.checked[x.id]).length, L.length]; };
function rvEditor(x, m) {
  const F = OFF(), fld = (label, el, hint) => o("div", { class: "pcc-rv-f" }, o("label", {}, label), el, hint ? o("small", { class: "muted" }, hint) : null);
  const p = x.p, T = s2 => "Type on the page: " + s2 + ".";
  if (x.key === "inv") {
    const dt = D(bcInvDate(m));
    return { note: T("the invitation text, who signs and the post"), nodes: [fld("Letter date", dt)],
      read: () => { m.invDate = dt.value && dt.value !== bcInvDate({ ...m, invDate: "" }) ? dt.value : ""; },
      reset: () => { m.invText = ""; m.invSigner = ""; m.invSignerTitle = ""; } };
  }
  if (x.key === "evrpt") {
    return { note: T("introduction, findings (one per line), decision and more details") + " The date is the evaluation date.", nodes: [], read: null,
      reset: () => { const r = { ...(p.evRpt || {}) }; ["intro", "finds", "dec", "extra"].forEach(k => delete r[k]); p.evRpt = Object.keys(r).length ? r : undefined; } };
  }
  if (x.key === "pr03") return { note: T("the extra details") + " The date is the evaluation date. Who signs it is set on the ✎ Meeting tab.", nodes: [], read: null };
  const myItems = () => (Array.isArray(m.items) ? m.items : []).filter(it => p && it.projectId === p.id);
  if (x.key === "pr05") return { note: T("the decision (the same text as in the Yaumiyya) and the extra details"), nodes: [], read: null,
    reset: () => myItems().forEach(it => { if (it.texts) { delete it.texts.decision; Object.keys(it.texts).length || delete it.texts; } delete it.note; }) };
  if (x.key === "pr02") return { note: T("each member's post and ID card number (one page per member)") + " Saved on the project's Evaluation Committee.", nodes: [], read: null };
  if (x.key === "yau") {
    const sp = secPick(m.secretary ?? secDefault(m.kind));
    return { note: T("each agenda item, the papers submitted, what was discussed and the decision"), nodes: [fld("Secretary (writes the Yaumiyya)", sp.el)], read: () => { m.secretary = sp.read(); },
      reset: () => (Array.isArray(m.items) ? m.items : []).forEach(it => { delete it.texts; }) };
  }
  return { note: x.key === "evform" ? "Made from the bids and the evaluation criteria — change them on the project's Bid evaluation tab." : "Made from the bids, the winning bid and the meeting — nothing to type here.", nodes: [], read: null };
}
// Text typed on the page itself: data-ed="…" marks where it is kept.
//  inv → the invitation text; it:<n>:<agenda|docs|discussion|decision> → agenda item n's wording (this meeting only);
//  note:<n> → agenda item n's extra details; rpt:<project>:<intro|finds|dec|extra> → the evaluation report.
function rvWrite(m, key, text) {
  const t = String(text || "").replace(/ /g, " ").replace(/[ \t]+\n/g, "\n").trim(), [a, b, c] = key.split(":");
  if (a === "box") { Object.values(m.boxes || {}).forEach(L => L.forEach(bx => { if (String(bx.id) === b) bx.html = t; })); return; }
  if (a === "inv") { const std = bcInvDefault(m); m.invText = t && t !== std ? t : ""; return; }
  if (a === "invsg" || a === "invst") { const F = OFF(), k2 = a === "invsg" ? "invSigner" : "invSignerTitle", d0 = a === "invsg" ? F.headName : F.headTitleDv; m[k2] = t && t !== (d0 || "") ? t : ""; return; }
  if (a === "mem") { const p = prj(Number(b)) || prj(b), y = p && (p.committees.eval || [])[Number(c)], f2 = key.split(":")[3]; if (y && f2) y[f2] = t; return; }
  if (a === "it" || a === "note") {
    if (!Array.isArray(m.items) || !m.items.length) m.items = mItems(m).map(x => ({ ...x }));
    const it = m.items[Number(b)]; if (!it) return;
    if (a === "note") { it.note = t; return; }
    const T = { ...(it.texts || {}) }; t ? (T[c] = t) : delete T[c]; it.texts = Object.keys(T).length ? T : undefined; return;
  }
  if (a === "rpt" && c === "fnd") { const p = prj(Number(b)) || prj(b); if (!p) return; const std = evRptDefault(p), r = { ...(p.evRpt || {}) }, n = Number(key.split(":")[3]);
    // One finding line typed on the page: the others stay as they are; an emptied line is removed.
    const L = plainOf(r.finds ?? std.finds).split("\n").filter(x => x.trim()); L[n] = t.replace(/\s*\n\s*/g, " "); const fs = L.filter(x => x && x.trim()).join("\n");
    fs && fs !== std.finds ? (r.finds = fs) : delete r.finds; p.evRpt = Object.keys(r).length ? r : undefined; return; }
  if (a === "rpt") { const p = prj(Number(b)) || prj(b); if (!p) return; const std = evRptDefault(p), r = { ...(p.evRpt || {}) }; t && t !== std[c] ? (r[c] = t) : delete r[c]; p.evRpt = Object.keys(r).length ? r : undefined; }
}
// Papers are collected one at a time (PDF_CAP is shared), so captures wait for each other.
let CAP_Q = Promise.resolve();
// Text boxes added by hand to one paper of a meeting.
const boxesOf = (m, x) => ((m.boxes || {})[x.id] || []).slice();
function paperCapture(x, m) {
  const job = CAP_Q.then(async () => { PDF_CAP = []; PDF_BOXES = m ? boxesOf(m, x) : null; try { await x.run(); } catch (e) { xt(e.message, "err"); } const c = PDF_CAP; PDF_CAP = null; return c[0] || null; });
  CAP_Q = job.catch(() => {}); return job;
}
// Facts a paper is made from (shown beside the page, read-only).
function rvFacts(x, m) {
  const mem = memOnly(m.members), pres = mem.filter(y => !y.onLeave), chair = mem.find(y => /chair/i.test(y.role || "")) || {}, p = x.p, w = p && winner(p);
  const F = [["Meeting", (m.ref || "") + (m.date ? " · " + fd(m.date) : "")]];
  if (p && !["inv", "yau"].includes(x.key) && x.sub !== "") F.push(["Project", p.ref]);
  if (["inv", "yau", "pr05"].includes(x.key)) F.push(["Chair", noTitle(chair.nameDv || chair.name || "—")], ["Members present", pres.length + " of " + mem.length]);
  if (["yau", "inv"].includes(x.key)) F.push(["Agenda items", String(mItems(m).length)]);
  if (["pr02", "evrpt", "evform"].includes(x.key) && p) F.push(["Evaluation members", String((p.committees.eval || []).filter(y => !y.onLeave).length)], ["Bids", String((p.bidders || []).length)]);
  if (["evrpt", "evform", "pr03", "pr05", "pr12"].includes(x.key) && p) { const it = mItems(m).find(y => y.projectId === p.id) || {};
    it.type === "termination" ? F.push(["Contractor", p.vendor || "—"], ["Termination date", (it.f || {}).tdate ? fd(it.f.tdate) : "—"], ["Penalty", (it.f || {}).penalty ? ht(yn(it.f.penalty)) : "—"]) :
    it.type && it.type !== "award" && m.kind === "bid" ? F.push(["Contractor", p.vendor || "—"], ["Change", (it.amount != null ? (it.amount < 0 ? "−" : "+") + ht(Math.abs(it.amount)) : "") + (it.days ? " · +" + it.days + " days" : "") || "—"])
      : F.push(["Highest points", w ? w.vendor || "—" : "—"], ["Bid amount", w && w.amount != null ? ht(w.amount) : "—"]);
    p.estimate != null && F.push(["Estimated cost", ht(p.estimate)]); }
  return F;
}
async function meetReview(m) {
  if (!mItems(m).length) return xt("Add the projects of this meeting first", "err");
  const ED = can("pdocs");
  let L = meetPapers(m).L, tok = 0, tmr = null, zoom = 1, cur = null, halt = false;
  if (!m.pr03 && ED && L.some(x => x.key === "pr03")) save(() => { m.pr03 = { prep: p3Default("prep"), chk: p3Default("chk"), apr: p3Default("apr") }; });
  const isOn = x => paperOn(x, m), isChk = x => !!(m.checked && m.checked[x.id]);
  let i = L.findIndex(x => isOn(x) && !isChk(x)); if (i < 0) i = 0;
  // Pages of each paper (count and orientation), worked out in the background for the thumbnails.
  const PC = {}, LAND = { evform: true, pr12: true };
  const thumbs = o("div", { class: "pcc-st-th" }), frame = o("iframe", { class: "pcc-rv-frame", title: "Page" }), canvas = o("div", { class: "pcc-st-cv" }, frame);
  const zl = o("span", { class: "pcc-st-zl" }, "100%"), zbar = o("div", { class: "pcc-st-zoom" }, o("button", { type: "button", title: "Smaller", onclick: () => setZoom(zoom - 0.1) }, "−"), zl, o("button", { type: "button", title: "Bigger", onclick: () => setZoom(zoom + 0.1) }, "+"));
  // Word-style toolbar for the dashed (editable) text. Buttons keep the typing place (mousedown is not let through).
  let edEl = null;
  const tbBtn = (label, title, fn, cls = "") => o("button", { type: "button", class: "pcc-st-tb-b " + cls, title, onmousedown: e => e.preventDefault(), onclick: () => fn() }, label);
  const exec = (cmd, arg) => { const d = frame.contentDocument; if (!d || !edEl || !d.contains(edEl)) return showLock("Click the dashed text on the page first, then use the buttons.");
    edEl.focus(); try { d.execCommand("styleWithCSS", false, cmd === "fontSize"); d.execCommand(cmd, false, arg); } catch (e) {} };
  const size = k => { const d = frame.contentDocument; let v = 3; try { v = Number(d.queryCommandValue("fontSize")) || 3; } catch (e) {} exec("fontSize", String(Math.max(1, Math.min(6, v + k)))); };
  const sep = () => o("span", { class: "pcc-st-tb-s" });
  const lockNote = o("span", { class: "pcc-st-lock" });
  let lockT = null; const showLock = t => { lockNote.textContent = t; lockNote.classList.add("on"); clearTimeout(lockT); lockT = setTimeout(() => lockNote.classList.remove("on"), 2600); };
  // ＋ Text box: click it, then click where the box should go (a blue line shows the place).
  let placing = false, focusBox = null;
  const addBoxB = o("button", { type: "button", class: "pcc-st-tb-b pcc-st-addbox", title: "Add your own text box: click here, then click the place on the page", onmousedown: e => e.preventDefault(), onclick: () => setPlacing(!placing) }, "＋ Text box");
  const setPlacing = v => { placing = v; addBoxB.classList.toggle("on", v); try { frame.contentDocument.body.classList.toggle("placing", v); frame.contentDocument.querySelector(".ubx-mark")?.remove(); } catch (e) {} v && showLock("Click the place on the page where the new text box should go (Esc to stop)."); };
  const tbar = o("div", { class: "pcc-st-tb" },
    tbBtn("↶", "Undo (Ctrl+Z)", () => exec("undo")), tbBtn("↷", "Redo (Ctrl+Y)", () => exec("redo")), sep(),
    tbBtn(o("b", {}, "B"), "Bold (Ctrl+B)", () => exec("bold")), tbBtn(o("i", {}, "I"), "Italic (Ctrl+I)", () => exec("italic")), tbBtn(o("u", {}, "U"), "Underline (Ctrl+U)", () => exec("underline")), sep(),
    tbBtn("A−", "Smaller text", () => size(-1)), tbBtn("A+", "Bigger text", () => size(1)), sep(),
    tbBtn("• ≡", "Bullet list", () => exec("insertUnorderedList")), tbBtn("1. ≡", "Numbered list", () => exec("insertOrderedList")), tbBtn("⇥", "Indent", () => exec("indent")), tbBtn("⇤", "Outdent", () => exec("outdent")), sep(),
    tbBtn("⫷", "Align right", () => exec("justifyRight")), tbBtn("≡", "Centre", () => exec("justifyCenter")), tbBtn("⫸", "Align left", () => exec("justifyLeft")), tbBtn("☰", "Justify", () => exec("justifyFull")), sep(),
    tbBtn("⌫ Format", "Clear formatting of the selected text", () => exec("removeFormat")), sep(),
    addBoxB,
    o("span", { class: "grow" }), lockNote, o("span", { class: "pcc-st-tb-k" }, o("i", { class: "e" }), "editable ", o("i", { class: "l" }, "🔒"), "filled in automatically"), zbar);
  canvas.prepend(tbar);
  const insp = o("div", { class: "pcc-st-in" }), hdT = o("h3", {}), hdS = o("small", {}), hdBtns = o("div", { class: "pcc-st-hb" });
  const setChk = (x, v) => save(() => { m.checked = { ...(m.checked || {}) }; v ? (m.checked[x.id] = today()) : delete m.checked[x.id]; });
  const setOn = (x, v) => save(() => { need("pdocs"); m.papers = { ...(m.papers || {}), [x.id]: v }; });
  const short = x => ({ pr02: "PR-02 Consent forms", evform: "Evaluation form", evrpt: "Evaluation report", pr03: "PR-03 Summary", inv: "Invitation", yau: "Yaumiyya PR-07", pr05: x.name.replace(/ sheet$/i, ""), pr12: "PR-12 Data sheet" })[x.key] || x.name;
  const GRP = { eval: "EVALUATION COMMITTEE", bid: "BID COMMITTEE" };
  const pagesOf = x => PC[x.id] ? PC[x.id].n : null;
  const drawHead = () => { const I = L.filter(isOn), n = I.reduce((a, x) => a + (pagesOf(x) || 0), 0), known = I.every(x => pagesOf(x) != null || x.needs.length), c = I.filter(isChk).length;
    hdT.textContent = (m.ref || "") + " · " + I.length + " paper" + (I.length === 1 ? "" : "s") + (known && n ? " · " + n + " pages" : "");
    hdS.textContent = (ED ? "Click the dashed text on the page to change it · " : "") + c + " of " + I.length + " checked"; };
  const drawThumbs = () => { let g0 = null, s0 = null; const rows = [o("h5", {}, "PAGES")];
    L.forEach((x, j) => { if (x.grp !== g0) { g0 = x.grp; s0 = null; rows.push(o("div", { class: "pcc-st-g" }, GRP[x.grp] || "")); }
      if (x.sub && x.sub !== s0) { s0 = x.sub; rows.push(o("div", { class: "pcc-st-sub" }, x.sub)); }
      const n = pagesOf(x), land = PC[x.id] ? PC[x.id].land : !!LAND[x.key], on = isOn(x);
      const pg = o("span", { class: "pg" + (land ? " l" : "") + (n > 1 ? " stack" : "") }, isChk(x) && on ? o("i", { class: "ok" }, "✓") : x.needs.length && on ? o("i", { class: "ms" }, "!") : null);
      const stop = e => e.stopPropagation();
      const swI = o("input", { type: "checkbox", class: "pcc-sw", checked: on, disabled: !ED, title: on ? "In the set — switch off to leave it out" : "Left out — switch on to put it in the set", onclick: stop, onchange: e => { setOn(x, e.target.checked); show(); } });
      rows.push(o("div", { class: "pcc-st-t" + (j === i ? " on" : "") + (on ? "" : " off"), role: "button", tabindex: "0", onclick: () => { i = j; show(); } }, pg,
        o("span", { class: "nm" }, short(x), o("small", {}, !on ? "left out" : x.needs.length ? "needs details" : n ? (n === 1 ? "1 page" : "pages 1–" + n) : "…")),
        o("label", { class: "pcc-st-c1", title: swI.title, onclick: stop }, swI))); });
    thumbs.replaceChildren(...rows); };
  const setZoom = z => { zoom = Math.max(0.5, Math.min(1.8, Math.round(z * 10) / 10)); zl.textContent = Math.round(zoom * 100) + "%"; try { const w = frame.contentWindow, d = frame.contentDocument, sh = d.querySelector(".sheet"); if (sh) d.body.style.setProperty("--z", Math.min(1, (w.innerWidth - 36) / sh.offsetWidth) * zoom); } catch (e) {} };
  const ED_CSS = `.ubox{position:relative;min-height:44px;outline:1.5px dashed rgba(245,158,11,.9)!important;background:#fffdf3}.ubox:empty{display:block}.ubox:empty:before{content:"Type your text here…";color:#b45309;opacity:.6}
  .ubx-x{position:absolute;top:-10px;left:-10px;width:22px;height:22px;border-radius:50%;border:1px solid #fecaca;background:#fff;color:#b91c1c;font:700 11px Arial;cursor:pointer;display:block;padding:0;line-height:20px;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.15);z-index:5}
  body.placing .sheet,body.placing .sheet *{cursor:copy!important}.ubx-mark{position:absolute;height:4px;background:#2563eb;border-radius:2px;pointer-events:none;z-index:20;box-shadow:0 0 0 3px rgba(37,99,235,.2)}.ubx-mark:after{content:attr(data-l);}
  .ubx-mark{font:600 11px Arial;color:#fff}.ubx-mark{line-height:0}.ubx-mark::before{content:"＋ new text box here";position:absolute;left:50%;top:-22px;transform:translateX(-50%);background:#2563eb;color:#fff;padding:3px 9px;border-radius:6px;white-space:nowrap;font:600 11px Arial}
  .sheet{cursor:default}[data-ed] ul,[data-ed] ol{margin:4px 0;padding-inline-start:22px}[data-ed] blockquote{margin:0 24px 0 0}[data-ed]:not(td):not(th):empty{display:inline-block;min-width:90px;min-height:1.2em;vertical-align:middle}[data-ed]{outline:1px dashed rgba(245,158,11,.6);outline-offset:2px;cursor:text;border-radius:2px}[data-ed]:hover{background:#fffbeb}[data-ed]:focus{outline:2px solid #0f766e;background:#f0fdfa}`;
  const render = async () => {
    const x = L[i], t = ++tok;
    canvas.querySelector(".pcc-rv-miss")?.remove();
    if (!isOn(x) || x.needs.length) { frame.style.display = "none"; tbar.style.display = "none";
      canvas.append(!isOn(x) ? o("div", { class: "pcc-rv-miss out" }, o("b", {}, "This paper is left out of the set."), o("p", { class: "muted small" }, "Switch “In the set” on, on the right, to put it back.")) : o("div", { class: "pcc-rv-miss" }, o("b", {}, "▲ This paper needs:"), o("ul", {}, x.needs.map(n => o("li", {}, n.label))), o("p", { class: "muted small" }, "Fill it in on the right — the page appears here as soon as it is complete."))); return; }
    frame.style.display = ""; tbar.style.display = ED ? "" : "none"; zbar.style.display = "";
    const c = await paperCapture(x, m); if (t !== tok || !c) return;
    let y = 0; try { y = frame.contentWindow.scrollY || 0; } catch (e) {}
    frame.srcdoc = pdfHtml({ ...c, view: true, slots: ED, css: (c.css || "") + (ED ? ED_CSS : "") });
    const wait = () => { const w = frame.contentWindow; if (t !== tok) return; if (!(w && w.__ready)) return setTimeout(wait, 120);
      const d = frame.contentDocument, n = d.querySelectorAll(".sheet").length; PC[x.id] = { n, land: !!c.land }; drawThumbs(); drawHead(); setZoom(zoom);
      const pl = insp.querySelector(".pcc-st-pg"), upd = () => { const S = [...d.querySelectorAll(".sheet")], yy = w.scrollY + w.innerHeight / 3, k = Math.max(1, S.filter(sh => sh.getBoundingClientRect().top + w.scrollY <= yy).length); pl && (pl.textContent = `Page ${Math.min(k, n)} of ${n}` + (c.land ? " · landscape" : "")); };
      w.addEventListener("scroll", upd); upd();
      try { w.scrollTo(0, y); } catch (e) {}
      if (ED) {
        // Short fields (signer, post, ID card) stay plain text; the rest keeps bold, lists, alignment and size.
        const plainKey = k => /^(invsg|invst|mem)\b|:fnd:/.test(k), valOf = el => { if (plainKey(el.getAttribute("data-ed"))) return el.innerText; if (!el.querySelector(".ubx-x")) return richFrom(el); const c = el.cloneNode(true); c.querySelectorAll(".ubx-x").forEach(z => z.remove()); return richFrom(c); };
        const EDS = [...d.querySelectorAll("[data-ed]")], was = new Map(EDS.map(el => [el, valOf(el)]));
        // Save every area that changed (text dragged from one area to another changes two); redraw once typing is done.
        const flush = redraw => { const ch = EDS.filter(el => String(valOf(el)).trim() !== String(was.get(el)).trim()); if (!ch.length) return;
          save(() => { need("pdocs"); ch.forEach(el => rvWrite(m, el.getAttribute("data-ed"), valOf(el))); }); ch.forEach(el => was.set(el, valOf(el)));
          isChk(x) && setChk(x, false); L = meetPapers(m).L; redraw && show(); };
        EDS.forEach(el => { el.contentEditable = "true"; el.spellcheck = false;
          el.addEventListener("focusin", () => { edEl = el; });
          el.addEventListener("focusout", () => setTimeout(() => { if (t !== tok) return; const a = d.activeElement, inEd = a && a.closest && a.closest("[data-ed]"); flush(!inEd); if (!inEd) edEl = null; }, 60)); });
        d.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && /^[biu]$/i.test(e.key) && !(e.target.closest && e.target.closest("[data-ed]"))) e.preventDefault(); });
        // Text boxes added by hand: a ✕ to remove each; a new one gets the typing place.
        d.querySelectorAll(".ubox[data-ed]").forEach(bx => { const id = bx.getAttribute("data-ed").slice(4), del = d.createElement("button"); del.type = "button"; del.className = "ubx-x"; del.contentEditable = "false"; del.title = "Remove this text box"; del.textContent = "✕";
          del.addEventListener("mousedown", e => e.preventDefault()); del.addEventListener("click", e => { e.stopPropagation(); flush(false); save(() => { need("pdocs"); const B = { ...(m.boxes || {}) }; B[x.id] = (B[x.id] || []).filter(y => String(y.id) !== id); B[x.id].length || delete B[x.id]; m.boxes = B; }, "Text box removed"); show(); });
          // The ✕ sits just outside the box's corner (inside, it would get in the way of typing).
          del.style.top = (bx.offsetTop - 10) + "px"; del.style.left = (bx.offsetLeft - 10) + "px"; bx.after(del);
          if (focusBox === id) { focusBox = null; setTimeout(() => { try { frame.focus(); w.focus(); } catch (e) {} bx.focus(); const r = d.createRange(); r.selectNodeContents(bx); r.collapse(true); const sl = d.getSelection(); sl.removeAllRanges(); sl.addRange(r); edEl = bx; }, 60); } });
        const mark = () => { let mk = d.querySelector(".ubx-mark"); if (!mk) { mk = d.createElement("div"); mk.className = "ubx-mark"; d.body.append(mk); } return mk; };
        const spot = e => { const el = e.target.closest && e.target.closest("[data-slot]"); if (!el) return null; const r = el.getBoundingClientRect(), after = !el.hasAttribute("data-at") && e.clientY > r.top + r.height / 2, [si, ci] = el.getAttribute("data-slot").split(":").map(Number); return { el, r, si, at: after ? ci + 1 : ci, after }; };
        d.body.classList.toggle("placing", placing);
        d.addEventListener("mousemove", e => { if (!placing) return; const sp = spot(e), mk = mark(); if (!sp) return mk.style.display = "none"; mk.style.display = ""; mk.style.left = (sp.r.left + w.scrollX) + "px"; mk.style.width = sp.r.width + "px"; mk.style.top = ((sp.after ? sp.r.bottom : sp.r.top) + w.scrollY - 2) + "px"; });
        d.addEventListener("click", e => { if (!placing) return; e.preventDefault(); e.stopPropagation(); const sp = spot(e); if (!sp) return; const id = String(uid()); flush(false);
          save(() => { need("pdocs"); const B = { ...(m.boxes || {}) }; B[x.id] = [...(B[x.id] || []), { id, src: sp.si, at: sp.at, html: "" }]; m.boxes = B; }, "Text box added — type in it");
          isChk(x) && setChk(x, false); focusBox = id; setPlacing(false); show(); }, true);
        d.addEventListener("keydown", e => { if (e.key === "Escape" && placing) setPlacing(false); });
        // Text outside the dashed areas is filled in from the project and meeting: say so when it is clicked.
        d.addEventListener("click", e => { const tg = e.target; if (tg.closest && !tg.closest("[data-ed]") && tg.closest(".sheet") && (tg.textContent || "").trim()) showLock("🔒 This text is filled in automatically from the project and the meeting — it updates by itself."); });
      } };
    setTimeout(wait, 120);
  };
  // Count the pages of the other papers, one by one, for the thumbnails and the total.
  const countAll = async () => { for (const x of L) { if (!document.contains(back) || halt) return; if (PC[x.id] || !isOn(x) || x.needs.length) continue; const c = await paperCapture(x, m); if (!c) continue; const r = await pdfRender(c); PC[x.id] = { n: (r.body.match(/class="sheet"/g) || []).length || 1, land: !!c.land }; drawThumbs(); drawHead(); } };
  const apply = () => { if (!cur || !cur.read || !ED) return; const x = L[i]; save(() => { need("pdocs"); cur.read(); }); isChk(x) && setChk(x, false); L = meetPapers(m).L; drawThumbs(); drawHead(); render(); };
  const nextOf = j => L.findIndex((y, k) => k > j && isOn(y) && !isChk(y));
  const kind = m.kind === "eval" ? "Evaluation" : "Bid Committee";
  const printAll = async () => { const I = L.filter(isOn), ready = I.filter(y => !y.needs.length), nc = ready.filter(y => !isChk(y)).length;
    if (!ready.length) return xt("No paper is ready to print yet", "err");
    if (nc && !(await jt(`${nc} paper${nc === 1 ? " is" : "s are"} not checked yet. Print all ${ready.length} anyway?`, "Print all"))) return;
    I.length > ready.length && xt(`${I.length - ready.length} paper${I.length - ready.length === 1 ? "" : "s"} still need details and are left out`);
    halt = true; await CAP_Q; paperSet(kind + " papers — " + (m.ref || ""), kind + " papers " + (m.ref || ""), ready, m).finally(() => { halt = false; }); };
  const show = () => {
    const x = L[i], on = isOn(x); cur = rvEditor(x, m);
    const { F: NF, links } = needInputs(x.needs);
    const fill = on && (NF.length || links.length) ? o("div", { class: "pcc-rv-need" }, o("b", {}, "▲ Missing"), NF.length ? o("div", { class: "pcc-pp-form" }, NF.map(({ n, el }) => o("label", {}, o("span", {}, n.label), el))) : null,
      NF.length && ED ? btn("Save", () => { try { needSave(NF); } catch (e) { return xt(e.message, "err"); } L = meetPapers(m).L; show(); }, "small primary") : null, needLinks(links, close)) : null;
    const chkB = on && !x.needs.length ? (isChk(x) ? btn("✓ Checked " + fd(m.checked[x.id]).slice(0, 5), () => { setChk(x, false); show(); }, "small pcc-st-ok") : btn("✓ Checked", () => { setChk(x, true); const n2 = nextOf(i); i = n2 >= 0 ? n2 : i; show(); }, "small primary")) : null;
    insp.replaceChildren(o("h4", {}, x.ic + " " + short(x)), o("p", { class: "pcc-st-pg muted small" }, x.sub ? x.sub : x.obj === m ? "Whole meeting" : ""),
      o("div", { class: "pcc-st-kv" }, rvFacts(x, m).map(([k, v]) => o("div", {}, o("span", {}, k), o("b", /[\u0780-\u07BF]/.test(v) ? { dir: "rtl", lang: "dv" } : {}, v)))),
      fill, on ? o("div", { class: "pcc-st-note" + (/^Type on the page/.test(cur.note) ? " ed" : "") }, cur.note) : null, on && cur.nodes.length ? o("div", { class: "pcc-st-fl" }, o("div", { class: "pcc-st-cap" }, "DETAILS"), ...cur.nodes) : null,
      o("div", { class: "pcc-st-acts" }, cur.reset && ED && on ? btn("↺ Standard wording", async () => { if (!(await jt("Put back the standard wording of this paper? Text typed on it is replaced.", "Put back"))) return; save(() => { need("pdocs"); cur.reset(); }); isChk(x) && setChk(x, false); L = meetPapers(m).L; show(); }, "small") : null, on && !x.needs.length ? btn("🖨 Print this", async () => { halt = true; await CAP_Q; halt = false; PDF_MARK = () => paperMark(x); PDF_BOXES = boxesOf(m, x); Promise.resolve(x.run()).catch(e => xt(e.message, "err")).finally(() => { PDF_MARK = null; }); }, "small") : null, chkB));
    insp.querySelectorAll(".pcc-st-fl input,.pcc-st-fl textarea,.pcc-st-fl select").forEach(el => { el.disabled = el.disabled || !ED; const ev = () => { clearTimeout(tmr); tmr = setTimeout(apply, 650); }; el.addEventListener("input", ev); el.addEventListener("change", ev); });
    hdBtns.replaceChildren(btn("‹ Prev", () => { i = Math.max(0, i - 1); show(); }, "small"), btn("Next ›", () => { i = Math.min(L.length - 1, i + 1); show(); }, "small"), btn("🖨 Print all", printAll, "small primary"), btn("✕", () => close(), "small ghost pcc-st-x"));
    drawThumbs(); drawHead(); render();
    const on2 = thumbs.querySelector(".pcc-st-t.on"); on2 && on2.scrollIntoView({ block: "nearest" });
  };
  const onKey = e => { if (e.key === "Escape" && !document.querySelector(".modal-back")) close(); };
  const close = keep => { clearTimeout(tmr); tok++; back.remove(); document.removeEventListener("keydown", onKey); keep === true || document.body.classList.remove("pcc-rv-open"); keep === true || (() => { try { save(() => {}); } catch (e) {} })(); };
  const back = o("div", { class: "pcc-rv-back" }, o("div", { class: "pcc-rv pcc-st", role: "dialog", "aria-label": "Document studio" },
    o("div", { class: "pcc-st-hd" }, o("div", {}, hdT, hdS), o("span", { class: "grow" }), ED ? mTabs("papers", () => { meetingEdit(m, m.kind); close(true); }) : null, hdBtns),
    o("div", { class: "pcc-st-body" }, thumbs, canvas, insp)));
  document.body.append(back); document.body.classList.add("pcc-rv-open"); document.addEventListener("keydown", onKey);
  show(); setTimeout(countAll, 600);
}
