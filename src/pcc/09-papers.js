// Papers made by the portal, in one place.
// A · "📄 Documents ▾" in the project header: the papers of the stage the project is at now (the next one to
//     make highlighted), what each still needs, and all of them in one PDF. Earlier stages are listed under it.
// C · "📦 Prepare papers" on a meeting row: projects → fill only the missing details → choose papers →
//     one PDF with every paper of the meeting, in signing order.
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
      if (m && can("pdocs")) pop.append(o("button", { type: "button", class: "pcc-pp-all", onclick: go(() => meetPrepare(m)) }, "🗂 Prepare papers for meeting " + (m.ref || "") + " ›"));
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

// ----- C · Prepare papers for a meeting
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
async function meetPrepare(m) {
  let step = 1, back = null;
  const pick = new Map(), pane = o("div", { class: "pcc-wz-pane" }), side = o("div", { class: "pcc-wz-steps" });
  const STEPS = ["Projects", "Fill missing details", "Choose papers", "View & print"];
  let fillF = [];
  const draw = () => {
    const { P, L } = meetPapers(m);
    side.replaceChildren(...STEPS.map((t, i) => o("div", { class: i + 1 === step ? "on" : i + 1 < step ? "dn" : "" }, (i + 1 < step ? "✓ " : "") + (i + 1) + ". " + t + (i === 0 ? " (" + P.length + ")" : ""))));
    const nav2 = (prev, next, nextLabel = "Next ›") => o("div", { class: "pcc-wz-nav" }, prev ? btn("Back", prev) : null, next ? btn(nextLabel, next, "primary") : null);
    if (step === 1) {
      pane.replaceChildren(o("h4", {}, (m.kind === "eval" ? "Evaluation Committee" : "Bid Committee") + " · " + (m.ref || "") + (m.date ? " · " + fd(m.date) : "")),
        P.length ? o("div", { class: "pcc-wz-list" }, mItems(m).map((it, i) => { const p = prj(it.projectId); return o("div", { class: "pcc-wz-row" }, o("span", { class: "muted" }, (i + 1) + "."), o("b", {}, p.ref), mChip(m.kind, it.type), o("span", { dir: "auto", class: "muted small grow" }, p.nameDv || p.name)); }))
          : o("p", { class: "muted" }, "This meeting has no projects yet. Add them with Edit meeting."),
        o("p", { class: "muted small" }, (m.members || []).filter(x => !x.onLeave).length + " members present · " + L.length + " papers for this meeting"),
        nav2(null, P.length ? () => { step = 2; draw(); } : null));
    } else if (step === 2) {
      const { F, links } = needInputs(L.flatMap(x => x.needs)); fillF = F;
      pane.replaceChildren(F.length || links.length ? o("div", { class: "pcc-wz-fix" }, o("h4", {}, "▲ " + (F.length + links.length) + " detail" + (F.length + links.length === 1 ? " is" : "s are") + " missing before the papers can be made"),
          F.length ? o("div", { class: "pcc-pp-form" }, F.map(({ n, el }) => o("label", {}, o("span", {}, n.p.ref + " · " + n.label), el))) : null, needLinks(links, () => back && back.click()))
        : o("div", { class: "pcc-wz-ok" }, "✓ Nothing is missing. Every paper can be made."),
        o("p", { class: "muted small" }, "Everything else is taken from the projects and the committee. What you type here is saved, so you won't be asked again."),
        nav2(() => { step = 1; draw(); }, () => { try { needSave(fillF); } catch (e) { return xt(e.message, "err"); } step = 3; draw(); }));
    } else if (step === 3) {
      const ok = L.filter(x => !x.needs.length);
      L.forEach(x => { const id = x.key + (x.sub || ""); if (!pick.has(id)) pick.set(id, !x.needs.length); if (x.needs.length) pick.set(id, false); });
      pane.replaceChildren(o("h4", {}, "Papers for the set"), o("p", { class: "muted small", style: { marginTop: 0 } }, "In signing order. Untick what you don't need."),
        o("div", { class: "pcc-wz-list" }, L.map(x => { const id = x.key + (x.sub || ""), [c, t] = paperStatus(x);
          return o("label", { class: "pcc-wz-chk" + (x.needs.length ? " off" : "") }, o("input", { type: "checkbox", checked: pick.get(id), disabled: !!x.needs.length, onchange: e => pick.set(id, e.target.checked) }), o("span", {}, x.ic + " " + x.name, x.sub ? o("small", {}, " · " + x.sub) : null), o("span", { class: "grow" }), o("span", { class: "pcc-pp-st " + c, title: t }, t)); })),
        ok.length < L.length ? o("p", { class: "muted small" }, "Papers that still need something are left out — go Back to fill them in.") : null,
        nav2(() => { step = 2; draw(); }, () => { if (!L.some(x => pick.get(x.key + (x.sub || "")))) return xt("Tick at least one paper", "err"); step = 4; draw(); }));
    } else {
      const S = L.filter(x => pick.get(x.key + (x.sub || "")));
      const fname = (m.kind === "eval" ? "Evaluation papers " : "Bid Committee papers ") + (m.ref || "");
      pane.replaceChildren(o("h4", {}, S.length + " paper" + (S.length === 1 ? "" : "s") + " in one PDF"), o("ol", { class: "pcc-wz-ol" }, S.map(x => o("li", {}, x.ic + " " + x.name, x.sub ? o("span", { class: "muted small" }, " · " + x.sub) : null))),
        o("p", { class: "muted small" }, "Each paper keeps its own layout and page numbers. Saved as “" + fname + "”."),
        nav2(() => { step = 3; draw(); }, () => paperSet((m.kind === "eval" ? "Evaluation" : "Bid Committee") + " papers — " + (m.ref || ""), fname, S), "👁 View set"));
    }
  };
  draw();
  const box = o("div", { class: "pcc-wz" }, side, pane);
  const pr = Mt("📦 Prepare papers — " + (m.ref || ""), [box], [{ label: "Close", value: true }]);
  back = lastBack();
  await pr;
}
