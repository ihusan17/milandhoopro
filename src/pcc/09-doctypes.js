// Bid document types: for each kind of agenda item (award, variation, time extension, termination…) which papers
// it makes and which details the meeting box asks for. Set once under Setup › Bid document types; the papers and the
// meeting box read it, so a change is made in one place and is the same everywhere.
// Papers: "y" always · "o" optional (listed, left out until ticked) · "n" never.
const DOC_PAPERS = [["pr02", "PR-02 Consent forms"], ["evform", "Evaluation form"], ["evrpt", "Evaluation report"], ["pr03", "PR-03 Project summary"], ["inv", "Invitation"], ["yau", "Yaumiyya (PR-07)"], ["pr05", "PR-05"], ["pr12", "PR-12 Award data sheet"]];
// Details an agenda item can ask for. amount / days / reason of a variation, extension or re-tender keep their own boxes.
const DOC_FIELDS = [["reason", "Reason", "dv"], ["tdate", "Termination date", "date"], ["notice", "Notice letter no.", "text"], ["penalty", "Penalty / security forfeited (MVR)", "money"], ["work", "Work done (%)", "number"], ["amount", "Amount (+ / −)", "money"], ["days", "Days", "number"]];
const DOCT_STD = {
  award: { papers: { pr02: "y", evform: "y", evrpt: "y", pr03: "y", inv: "y", yau: "y", pr05: "y", pr12: "y" }, pr05: "Award sheet", asks: [] },
  variation: { papers: { pr03: "y", inv: "o", yau: "y", pr05: "y" }, pr05: "Decision sheet", asks: [{ k: "amount", req: true }, { k: "days" }] },
  extension: { papers: { pr03: "y", inv: "o", yau: "y", pr05: "y" }, pr05: "Decision sheet", asks: [{ k: "days", req: true }] },
  termination: { papers: { pr03: "y", inv: "o", yau: "y", pr05: "y" }, pr05: "Termination sheet", asks: [{ k: "reason", req: true }, { k: "tdate", req: true }, { k: "notice" }, { k: "penalty" }] },
  retender: { papers: { inv: "o", yau: "y" }, pr05: "", asks: [{ k: "reason" }] },
  cancel: { papers: { inv: "o", yau: "y" }, pr05: "", asks: [{ k: "reason" }] },
  other: { papers: { inv: "o", yau: "y" }, pr05: "", asks: [] }
};
const DOCT_LABEL = { award: "Award", variation: "Variation", extension: "Time extension", termination: "Termination", retender: "Re-tender", cancel: "Cancellation", other: "Other" };
const DOCT_HINT = { award: "Awarding a contract after the bid evaluation.", variation: "Adding or removing work on a running contract.", extension: "More days to finish the work.", termination: "Ending a contract: the reason, the date and any penalty.", retender: "Putting the work out to bid again.", cancel: "Cancelling the procurement.", other: "Any other matter for the Bid Committee." };
const docType = t => { const std = DOCT_STD[t] || DOCT_STD.other, own = (Z().docTypes || {})[t] || {}; return { ...std, ...own, papers: { ...std.papers, ...(own.papers || {}) }, asks: own.asks || std.asks }; };
const docHas = (t, k) => (docType(t).papers[k] || "n") !== "n";
// Fields the meeting box shows with its general boxes (the others already have their own).
const OWN_BOX = { variation: ["amount", "days"], extension: ["days"], retender: ["reason"] };
const genAsks = t => docType(t).asks.filter(a => !(OWN_BOX[t] || []).includes(a.k));
const fieldDef = k => DOC_FIELDS.find(f => f[0] === k) || [k, k, "text"];

// Setup › Bid document types: one card per type; a card opens its settings.
function docTypesPane(head) {
  const types = Object.keys(DOCT_STD);
  const lastMeet = t => MEETS().filter(m => m.kind === "bid" && mItems(m).some(it => it.type === t)).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))[0];
  const card = t => { const d = docType(t), P = DOC_PAPERS.filter(([k]) => d.papers[k] && d.papers[k] !== "n"), own = !!(Z().docTypes || {})[t];
    return o("div", { class: "pcc-dt-card", role: "button", tabindex: "0", onclick: () => docTypeEdit(t) },
      o("div", { class: "pcc-dt-h" }, o("span", { class: "pcc-mt t-" + t }, DOCT_LABEL[t]), own ? o("span", { class: "pcc-dt-own", title: "Changed by the office" }, "changed") : null, o("span", { class: "grow" }),
        o("button", { type: "button", class: "pcc-dt-eye", title: "Preview: open the papers of the latest meeting with this type", onclick: e => { e.stopPropagation(); const m = lastMeet(t); m ? meetReview(m) : xt("No meeting has a " + DOCT_LABEL[t].toLowerCase() + " item yet", "err"); } }, "👁")),
      o("div", { class: "pcc-dt-pp" }, P.length ? P.map(([k, l]) => o("span", { class: "pcc-dt-p" + (d.papers[k] === "o" ? " opt" : ""), title: d.papers[k] === "o" ? "Optional — left out until ticked" : "" }, k === "pr05" && d.pr05 ? "PR-05 " + d.pr05.replace(/ sheet$/i, "") : l.replace(/ \(PR-07\)| Consent forms| Project summary| Award data sheet/, ""))) : o("span", { class: "muted small" }, "No papers")),
      o("small", {}, d.asks.length ? "Asks: " + d.asks.map(a => fieldDef(a.k)[1].replace(/ \(.*\)/, "").toLowerCase() + (a.req ? " *" : "")).join(", ") : "Asks nothing extra"), o("p", {}, DOCT_HINT[t])); };
  return [head("Bid document types", "What each kind of agenda item makes, and what it asks for in the meeting box. Click a card to change it; 👁 opens the papers of the latest meeting with that type.", btn("📝 Wording", () => wordingEdit(), "small")),
    o("div", { class: "pcc-dt-grid" }, types.map(card))];
}
async function docTypeEdit(t) {
  const d = docType(t), sel = {};
  const pRows = DOC_PAPERS.map(([k, l]) => { const s = S([["y", "Always"], ["o", "Optional"], ["n", "No"]], d.papers[k] || "n"); sel[k] = s; return o("div", { class: "pcc-dt-row" }, o("span", {}, l), s); });
  const p5 = I(d.pr05 || "", { placeholder: "e.g. Decision sheet" });
  const aRows = DOC_FIELDS.map(([k, l]) => { const a = d.asks.find(x => x.k === k), on = o("input", { type: "checkbox", checked: !!a }), rq = o("input", { type: "checkbox", checked: !!(a && a.req) });
    return { k, on, rq, el: o("div", { class: "pcc-dt-row" }, o("label", { class: "pcc-chk" }, on, " " + l), o("label", { class: "pcc-chk muted small" }, rq, " required")) }; });
  const ok = await Mt("Bid document type — " + DOCT_LABEL[t], [o("p", { class: "muted small" }, DOCT_HINT[t] + " The standard wording of its Yaumiyya texts is under Setup › Agenda wording."),
    o("div", { class: "pcc-dt-ed" }, o("div", {}, o("h4", {}, "Papers"), ...pRows, o("div", { class: "pcc-dt-row" }, o("span", {}, "PR-05 title"), p5)), o("div", {}, o("h4", {}, "Details asked in the meeting box"), ...aRows.map(r => r.el)))],
    [{ label: "Standard settings", value: "reset" }, { label: "Cancel", value: false }, { label: "Save", value: true, primary: true }]);
  if (!ok) return;
  save(() => { need("templates"); const z = Z(); z.docTypes = { ...(z.docTypes || {}) };
    if (ok === "reset") { delete z.docTypes[t]; return; }
    z.docTypes[t] = { papers: Object.fromEntries(DOC_PAPERS.map(([k]) => [k, sel[k].value])), pr05: p5.value.trim(), asks: aRows.filter(r => r.on.checked).map(r => ({ k: r.k, req: r.rq.checked })) }; }, ok === "reset" ? "Standard settings back" : "Saved");
}
