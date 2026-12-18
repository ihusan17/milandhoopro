// Committee meetings that cover several projects: one Yaumiyya (minutes) for all of them and
// one invitation per member. Meeting templates repeat a block per project with {#projects} … {/projects};
// inside it every project field works ({project_name_dv}, {advertisement_no}, {#bidders}…).

// The secretary is not a member: a member whose role is Secretary is kept apart (it fills the Secretary line instead).
const isSecM = x => /secretary/i.test((x && x.role) || "");
const memOnly = L => (L || []).filter(x => !isSecM(x));
const secOfList = L => { const x = (L || []).find(isSecM); return x ? noTitle(x.nameDv || x.name || "") : ""; };
const MEETS = () => (Z().meetings = Array.isArray(Z().meetings) ? Z().meetings : []);
const KLAB = { bid: "Bid Committee", eval: "Evaluation Committee" };
const meetingTpl = async t => t.meeting || (await tplTags(t)).some(x => x.loop && ["projects", "awards", "variations", "extensions", "evaluations"].includes(x.name));
const scalars = d => Object.fromEntries(Object.entries(d).filter(([k, v]) => k !== "__num" && (v == null || typeof v !== "object")));

function meetingsCard(p, k) {
  const L2 = MEETS().filter(m => m.kind === k && (m.projectIds || []).includes(p.id)).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return card(KLAB[k] + " meetings",
    o("p", { class: "muted small" }, "Meetings that decided on this project (award, variation, evaluation…). A meeting can cover several projects: the program makes one Yaumiyya for all of them, and one invitation per member listing every project. ", o("a", { href: "#/projects/meetings/" + today().slice(0, 4) }, "All committee meetings →")),
    L2.length ? tbl(["Date", "Meeting no.", "Projects", "Members", "Documents", ""], L2.map(m => { const D2 = Z().pdocs.filter(d => d.meetingId === m.id && d.projectId === p.id); return o("tr", {}, o("td", { class: "nowrap" }, fd(m.date), m.time ? o("div", { class: "muted small" }, m.time) : null), o("td", { class: "nowrap" }, m.ref || "—"), o("td", {}, mItems(m).map(it => { const q = prj(it.projectId); return o("div", { class: "small" }, q.id === p.id ? o("b", {}, q.ref) : o("a", { href: `#/project/${q.id}` }, q.ref), " ", mChip(k, it.type), " ", o("span", { dir: "auto" }, q.nameDv || q.name)); })), o("td", { class: "small" }, m.members.map(x => x.name).join(", ")), o("td", { class: "small" }, D2.length ? D2.map(d => o("div", {}, o("a", { href: "#", onclick: e => { e.preventDefault(); fdownload(d.fileId, d.fileName).catch(er => xt(er.message, "err")); } }, d.code + " v" + d.version))) : "—"), o("td", { class: "pcc-acts wrap" }, can("pdocs") ? [btn("Generate documents", () => meetingGen(m), "small primary"), btn("Edit", () => meetingEdit(m, k, p), "small"), btn("Delete", async () => { (await jt("Delete this meeting? Documents already generated stay in each project's Files.", "Delete")) && save(() => { Z().meetings = MEETS().filter(x => x !== m); }, "Meeting deleted"); }, "small")] : null)); })) : null,
    can("pdocs") ? btn("New " + KLAB[k] + " meeting", () => meetingEdit(null, k, p)) : null);
}

// What each project is at the meeting for. Bid Committee: award, variation, time extension…;
// Evaluation Committee: evaluation or re-evaluation.
const MTYPES = {
  bid: [["award", "Award", "ހަވާލުކުރުން"], ["variation", "Variation", "ވޭރިއޭޝަން"], ["extension", "Time extension", "މުއްދަތު އިތުރުކުރުން"], ["termination", "Termination", "އެގްރީމެންޓް ބާތިލްކުރުން"], ["retender", "Re-tender", "އަލުން އިޢުލާނުކުރުން"], ["cancel", "Cancellation", "ބާތިލްކުރުން"], ["other", "Other", "އެހެނިހެން"]],
  eval: [["evaluation", "Bid evaluation", "ބިޑް ވަޒަންކުރުން"], ["reeval", "Re-evaluation", "އަލުން ވަޒަންކުރުން"], ["other", "Other", "އެހެނިހެން"]]
};
const mtype = (k, t) => (MTYPES[k] || []).find(x => x[0] === t) || [t || "other", t || "Other", t || ""];
// Agenda items (one per project). Meetings recorded before items existed count as award / evaluation.
const mItems = m => (Array.isArray(m.items) && m.items.length ? m.items : (m.projectIds || []).map(id => ({ projectId: id, type: m.kind === "eval" ? "evaluation" : "award" }))).filter(it => prj(it.projectId));
const mSummary = m => { const c = {}; mItems(m).forEach(it => { c[it.type] = (c[it.type] || 0) + 1; }); return Object.entries(c).map(([t, n]) => [t, n, mtype(m.kind, t)]); };
const mChip = (k, t) => o("span", { class: "pcc-mt t-" + t }, mtype(k, t)[1]);
const mYear = m => String(m.date || m.at || "").slice(0, 4);
// Variation amount: a minus sign (- or −) means an omission.
const signedMoney = (el, name) => { const v = String(el.value || "").trim(), neg = /^[-−]/.test(v), x = yn(v.replace(/^[-−+]\s*/, "")); if (x == null || Number.isNaN(x)) throw err(name + ": type an amount like 12500.00 (or -12500.00 for an omission)"); return neg ? -x : x; };
const mSeq = m => Number(((m.ref || "").match(/(\d+)\D*$/) || [])[1] || 0);

// Project details a Bid Committee decision needs. Award / variation / time extension need all of them;
// other decisions (re-tender, cancellation…) need none.
// Project details a Bid Committee award / variation / extension needs. Shown read-only on the agenda;
// they are filled in the project's Edit box.
const MREQ = [["contract", "Contract value (MVR)", "money"], ["vendor", "Contractor / supplier", "vendor"], ["advertNo", "Iulaan number", "text"], ["advertised", "Iulaan date", "date"]];
const mMissing = x => MREQ.filter(([key]) => x[key] == null || !String(x[key]).trim()).map(r => r[1]);
const mNeeds = (k, t) => k === "bid" && ["award", "variation", "extension", "termination"].includes(t);
async function meetingEdit(m, k, p, pre) {
  const v = m || {}, date = D(v.date || today()), time = TM(v.start || v.time || (m ? "" : k === "eval" ? "09:00" : "10:00")), end = TM(v.end), place = I(v.place || OFF().placeDv, { dir: "auto" }), notes = o("textarea", { rows: 2, dir: "auto" });
  const kind = k === "eval" ? "evalmeeting" : "meeting", ref = I(v.ref || "", { placeholder: refPeek(kind), title: "Leave empty: the next number is given automatically" });
  notes.value = v.notes || "";
  // Agenda items, in order. A project can have several (e.g. a time extension and two variations).
  const items = mItems(v).map(it => ({ ...it, texts: it.texts ? { ...it.texts } : undefined }));
  const hasP = id => items.some(it => it.projectId === id), dropP = id => { for (let i = items.length - 1; i >= 0; i--) items[i].projectId === id && items.splice(i, 1); };
  if (!m && p) items.push({ projectId: p.id, type: k === "eval" ? "evaluation" : "award" });
  (pre || []).forEach(it => { dropP(it.projectId); items.push({ ...it }); });
  const secretary = secPick(v.secretary ?? (secDefault(k) || secOfList(STAND()[k])));
  // PR-03 signers (prepared / checked / approved); Checked and Approved are remembered for the next meeting.
  const P3 = v.pr03 || {}, p3L = p3List(), [p3prep, p3chk, p3apr] = P3_ROLES.map(([r]) => secPick(m && P3[r] != null ? P3[r] : p3Default(r), p3L));
  const p3Box = o("div", { class: "pcc-evsec pcc-p3sec" }, o("div", { class: "pcc-evsec-h" }, o("b", {}, "PR-03 Project summary"), o("span", { class: "muted small" }, " — who signs it")),
    o("div", { class: "grid3" }, ...[p3prep, p3chk, p3apr].map((pk, i) => L(`${P3_ROLES[i][2]} (${P3_ROLES[i][3]})`, pk.el))), o("div", { class: "muted small", style: { marginTop: "6px" } }, "Names and defaults: Setup › PR-03 signers."));
  // End time follows the start (+30 min) until it is changed by hand.
  const plus30 = t => { if (!t) return ""; const [h, mi] = t.split(":").map(Number), x = Math.min(h * 60 + mi + 30, 23 * 60 + 59); return String(Math.floor(x / 60)).padStart(2, "0") + ":" + String(x % 60).padStart(2, "0"); };
  let endAuto = !end.value || end.value === plus30(time.value);
  if (!end.value) end.value = plus30(time.value);
  time.addEventListener("input", () => { if (endAuto) end.value = plus30(time.value); });
  end.addEventListener("input", () => { endAuto = end.value === plus30(time.value) || !end.value; });
  const q = o("input", { type: "search", placeholder: "Search projects by number or name" }), qt = S([["", "All types"], ...PCATS.map(c => [c[0], c[0]])], ""), list = o("div", { class: "pcc-mpick" }), agenda = o("div", { class: "pcc-agenda" });
  const drawList = () => { const s = q.value.trim().toLowerCase(); list.replaceChildren(...PRJ().filter(x => (hasP(x.id) || (x.advertNo && !["Completed", "In retention", "Closed", "Cancelled"].includes(x.status))) && (!qt.value || x.type === qt.value || hasP(x.id)) && (!s || `${x.ref} ${x.name} ${x.nameDv || ""} ${x.prNumber || ""}`.toLowerCase().includes(s) || hasP(x.id))).sort((a, b) => (hasP(b.id) - hasP(a.id)) || String(a.ref).localeCompare(String(b.ref), undefined, { numeric: true })).slice(0, 60).map(x => o("label", { class: "pcc-chk pcc-mrow" }, o("input", { type: "checkbox", checked: hasP(x.id), onchange: e => { e.target.checked ? items.push({ projectId: x.id, type: k === "eval" ? "evaluation" : x.contract != null && x.status !== "Not started" && x.status !== "Planned" ? "variation" : "award" }) : dropP(x.id); drawAgenda(); drawSrc(); } }), o("span", { class: "nowrap" }, x.ref), o("span", { dir: "auto", class: "small" }, x.nameDv || x.name), stChip(x.status)))); };
  q.addEventListener("input", drawList); qt.addEventListener("change", drawList);
  // One line per chosen project: what it is for, and the variation amount / days when it is a variation.
  let evShow = () => {};
  const drawAgenda = () => { setTimeout(() => evShow(), 0);
    const L2 = items;
    agenda.replaceChildren(...(L2.length ? L2.map((it, i) => {
      const x = prj(it.projectId), ty = S(MTYPES[k].map(t => [t[0], t[1]]), it.type), note = I(plainOf(it.note || ""), { dir: "auto", placeholder: "Decision / subject (optional)" });
      const amt = MI(it.amount == null ? "" : it.amount < 0 ? -it.amount : it.amount), days = I(it.daysText ?? it.days ?? "", { inputmode: "numeric", placeholder: "days", style: { width: "80px" } });
      amt.placeholder = "+ / − amount"; amt.title = "Variation amount (− for an omission)";
      const va = o("span", { class: "pcc-ag-f" }, o("label", {}, "MVR"), amt), vd = o("span", { class: "pcc-ag-f" }, o("label", {}, "days"), days), vbox = o("div", { class: "pcc-ag-var" }, va, vd);
      const rsel = S([["", "Reason…"], ...RT_REASONS.map(r => [r[0], r[1]])], it.reason || ""); rsel.classList.add("pcc-ag-rs");
      rsel.onchange = () => { it.reason = rsel.value; const cur = note.value.trim(); if (!cur || RT_REASONS.some(r => r[2] === cur)) { note.value = (rtReason(rsel.value) || [])[2] || ""; it.note = note.value; } };
      const sync = () => { rsel.style.display = ty.value === "retender" ? "" : "none"; vbox.style.display = ty.value === "variation" || ty.value === "extension" ? "" : "none"; va.style.display = ty.value === "variation" ? "" : "none"; };
      ty.onchange = () => { it.type = ty.value; sync(); }; note.oninput = () => { it.note = note.value; };
      amt.oninput = () => { it._amt = amt.value; }; days.oninput = () => { it.days = days.value.trim() === "" ? null : Number(days.value) || 0; it.daysText = days.value.trim() || undefined; refreshW(); };
      it.amount < 0 && (amt.value = "-" + amt.value); it._amtEl = amt;
      // Required project details, filled in right here (saved to the project with the meeting).
      const reqBox = o("div", { class: "pcc-ag-req" }), drawReq = () => {
        reqBox.replaceChildren(); reqBox.style.display = mNeeds(k, ty.value) ? "" : "none"; if (!mNeeds(k, ty.value)) return;
        const miss = mMissing(x), fmt = (v, kind2) => kind2 === "money" ? mvr(v) : kind2 === "date" ? fd(v) : v;
        reqBox.append(...MREQ.map(([key, lab, kind2]) => { const has = !(x[key] == null || !String(x[key]).trim());
          return o("div", { class: "pcc-ag-rf" + (has ? "" : " miss") }, o("span", {}, lab, o("b", { class: "pcc-req" }, " **")), o("div", { class: "pcc-ag-rv", dir: "auto" }, has ? fmt(x[key], kind2) : "Not filled")); }),
          miss.length ? o("div", { class: "pcc-ag-rfix miss" }, "⚠ Fill " + miss.join(", ") + " in the project before saving — click the project number above.") : null);
      };
      // One compact line: number · project · what it is for · details · ⋯ · ✕. Subject, wording and "another item" sit under ⋯.
      // Details this type asks for (Setup › Bid document types), besides the amount / days / reason boxes above.
      const genBox = () => { const A = k === "bid" ? genAsks(ty.value) : []; if (!A.length) return null; it.f = it.f || {};
        return o("div", { class: "pcc-ag-gen" }, A.map(a => { const [fk, fl, ft] = fieldDef(a.k), v = it.f[fk] ?? "", el = ft === "dv" ? DVI(v) : ft === "date" ? D(v) : I(v, ft === "money" || ft === "number" ? { inputmode: "decimal" } : {});
          const on = () => { it.f[fk] = el.value.trim(); el.classList.toggle("pcc-ag-req0", a.req && !el.value.trim()); }; el.addEventListener("input", on); el.addEventListener("change", on); a.req && !String(v).trim() && el.classList.add("pcc-ag-req0");
          return o("label", { class: "pcc-ag-gf" }, o("span", {}, fl.replace(/ \(MVR\)/, ""), a.req ? o("b", { class: "pcc-req" }, " *") : null), el); })); };
      const det = o("div", { class: "pcc-ag-det" }), drawDet = () => { det.replaceChildren(vbox, rsel);
        if (mNeeds(k, ty.value)) { const miss = mMissing(x); det.append(miss.length ? o("a", { href: "#", class: "pcc-ag-miss", title: "Open the project to fill it in", onclick: async e => { e.preventDefault(); await PEDIT2(x); drawDet(); } }, "▲ needs " + miss.join(", ").toLowerCase())
          : ty.value === "award" ? o("span", { class: "pcc-ag-fx", dir: "auto" }, [x.contract != null ? ht(x.contract) : "", x.vendor || ""].filter(Boolean).join(" · ")) : null); } };
      const panel = o("div", { class: "pcc-ag-panel", hidden: true });
      const moreB = o("button", { type: "button", class: "pcc-ag-mb", title: "Subject, Yaumiyya wording, another item", onclick: () => { panel.hidden = !panel.hidden; moreB.classList.toggle("on", !panel.hidden); } }, "⋯");
      const del = o("button", { type: "button", class: "pcc-ag-x", title: "Remove this item", onclick: () => { items.splice(i, 1); drawAgenda(); drawList(); drawSrc(); } }, "✕");
      const gen = o("div", { class: "pcc-ag-genw" }), drawGen = () => { const g = genBox(); gen.replaceChildren(...(g ? [g] : [])); gen.hidden = !g; };
      const row = o("div", { class: "pcc-ag-row" }, o("b", { class: "pcc-ag-n" }, i + 1), o("div", { class: "pcc-ag-p" }, o("a", { href: "#", class: "pcc-ag-link", title: "Open this project's Edit box", onclick: async e => { e.preventDefault(); await PEDIT2(x); drawDet(); } }, o("b", {}, x.ref), o("div", { dir: "auto", class: "small" }, x.nameDv || x.name))), ty, det, moreB, del, gen, panel);
      // Yaumiyya wording of this item: the standard text filled in; a change is kept for this meeting only.
      const wbox = o("div", { class: "pcc-ag-wd" }), wd = o("details", { class: "pcc-ag-wdd" }, o("summary", {}, "Wording in the Yaumiyya", it.texts && Object.keys(it.texts).length ? o("span", { class: "pcc-tag pcc-settag" }, "changed") : null), wbox);
      const refreshW = () => { const row2 = itemRow({ id: v.id || "new", kind: k, date: date.value, ref: v.ref }, it, x, i, items), std = itemTexts({ ...it, texts: {} }, row2), cur = itemTexts(it, row2);
        wbox.replaceChildren(...WORD_KEYS.map(([f, l]) => { const ta = thaanaInput(o("textarea", { rows: f === "decision" ? 4 : 2, dir: "rtl", lang: "dv", class: "dv" })); ta.value = plainOf(cur[f]);
          ta.oninput = () => { it.texts = it.texts || {}; ta.value.trim() === std[f].trim() ? delete it.texts[f] : (it.texts[f] = ta.value); };
          return o("label", { class: "pcc-ag-wf" }, o("span", {}, l), ta); }), btn("Use the standard wording", () => { delete it.texts; refreshW(); }, "small")); };
      wd.addEventListener("toggle", () => wd.open && refreshW());
      const more = k === "bid" ? btn("+ Another item for this project", () => { items.splice(i + 1, 0, { projectId: it.projectId, type: "variation" }); drawAgenda(); }, "small") : null;
      panel.append(o("label", { class: "pcc-ag-wf" }, o("span", {}, "Decision / subject (optional)"), note), wd, more);
      const ty0 = ty.onchange; ty.onchange = () => { ty0(); drawDet(); drawGen(); wd.open && refreshW(); }; drawDet(); drawGen();
      sync(); return row;
    }) : [o("div", { class: "pcc-ag-empty" }, "No project yet — use ＋ Add project.")]));
  };
  const src = o("select", {}), mprev = o("div", { class: "pcc-mmem" }), mcount = o("div", { class: "muted small pcc-mcount" }); let mrows = [];
  const stand = () => (STAND()[k] || []);
  const drawSrc = () => { const opts = [...new Set(items.map(it => it.projectId))].map(id => prj(id)).filter(x => x && (x.committees[k] || []).length), cur = src.value; src.replaceChildren(...(m ? [bt("@keep", "Keep this meeting's members (" + (v.members || []).length + ")", true)] : []), ...(stand().length ? [bt("@stand", "Standing " + KLAB[k] + " (" + stand().length + ")", !m)] : []), ...opts.map(x => bt(x.id, `Committee of ${x.ref} (${x.committees[k].length})`, false))); cur && [...src.options].some(op => op.value === cur) && (src.value = cur); showPrev(); };
  // Members: tick the ones at this meeting. The standing committee starts with its default members ticked
  // (all of them when none is marked as default); this meeting's own list also offers the other standing members.
  const sameM = (a, b) => (a.nameDv && a.nameDv === b.nameDv) || (!a.nameDv && a.name && a.name === b.name);
  const MAXM = k === "eval" ? 3 : 0;
  const cnt = () => { const n = mrows.filter(r => r.cb.checked).length; mcount.textContent = mrows.length ? `${n} of ${mrows.length} ticked${MAXM ? ` (${MAXM} at most)` : ""} — only ticked members are on the papers` : "";
    // At the limit, the unticked boxes are greyed out until one is unticked.
    MAXM && mrows.forEach(r => { r.cb.disabled = !r.cb.checked && n >= MAXM; }); };
  const showPrev = () => { let L2, on;
    if (src.value === "@keep") { const cur = v.members || []; L2 = [...cur, ...stand().filter(x => !cur.some(c => sameM(c, x)))]; on = x => cur.includes(x); }
    else if (src.value === "@stand") { L2 = stand(); const any = L2.some(x => x.def); on = x => !any || !!x.def; }
    else { L2 = ((prj(src.value) || {}).committees || {})[k] || []; on = () => true; }
    L2 = memOnly(L2);
    // An Evaluation Committee meeting has at most MAXM members: only the first MAXM are ticked to start with.
    let n0 = 0; const on0 = x => on(x) && (src.value === "@keep" || !MAXM || ++n0 <= MAXM);
    mrows = L2.map(x => { const t = on0(x), cb = o("input", { type: "checkbox", checked: t }), lf = leaveFields(x), row = o("div", { class: "pcc-mrow2" + (t ? "" : " off") }, o("label", { class: "pcc-mtick" }, cb, o("span", { dir: "auto" }, (x.nameDv || x.name) + " · " + (x.role || "Member"))), lf.el);
      cb.addEventListener("change", () => { if (cb.checked && MAXM && mrows.filter(r => r.cb.checked).length > MAXM) { cb.checked = false; return xt(`An Evaluation Committee meeting has ${MAXM} members at most — untick one first`, "err"); } row.classList.toggle("off", !cb.checked); cnt(); }); return { x, lf, cb, row }; });
    mprev.replaceChildren(...(L2.length ? mrows.map(r => r.row) : [o("p", { class: "muted small" }, `No ${KLAB[k]} members yet — add the standing committee under Setup › Standing committees, or on a project.`)]), mcount); cnt(); };
  src.addEventListener("change", showPrev);
  // Evaluation (Bid Committee meeting with an award): the evaluation date and the 3 evaluators. Saved on each
  // award project, so its PR-02, evaluation form and report use them — no separate Evaluation meeting needed.
  const awardPs = () => [...new Set(items.filter(it => it.type === "award").map(it => it.projectId))].map(id => prj(id)).filter(Boolean);
  const A0 = awardPs()[0], EV0 = v.ev || (A0 ? { ref: A0.evalMeetingNo || "", date: A0.evaluation || "", start: A0.evalMeetingStart || A0.evaluationTime || "", end: A0.evalMeetingEnd || "" } : {}), evDate = D(EV0.date || ""), evStart = TM(EV0.start || "09:00"), evEnd = TM(EV0.end || ""), evRef = I(EV0.ref || "", { placeholder: refPeek("evalmeeting"), title: "Evaluation meeting number — leave empty: the next number in the Evaluation Committee series is given" }), evList = o("div", { class: "pcc-mmem" }), evCnt = o("div", { class: "muted small pcc-mcount" });
  const evSt = (STAND().eval || []), evCur = (A0 && A0.committees.eval) || [], evAll = [...evCur, ...evSt.filter(x => !evCur.some(c => sameM(c, x)))];
  const evAny = evSt.some(x => x.def); let evN = 0;
  const evOn0 = x => evCur.length ? evCur.includes(x) : (!evAny || !!x.def) && ++evN <= 3;
  const evRows = evAll.map(x => { const cb = o("input", { type: "checkbox", checked: evOn0(x) }), row = o("div", { class: "pcc-mrow2" + (cb.checked ? "" : " off") }, o("label", { class: "pcc-mtick" }, cb, o("span", { dir: "auto" }, (x.nameDv || x.name) + (x.designationDv ? " · " + x.designationDv : ""))));
    cb.addEventListener("change", () => { if (cb.checked && evRows.filter(r => r.cb.checked).length > 3) { cb.checked = false; return xt("The Evaluation Committee has 3 members at most — untick one first", "err"); } row.classList.toggle("off", !cb.checked); evC(); }); return { x, cb, row }; });
  const evC = () => { const n = evRows.filter(r => r.cb.checked).length; evCnt.textContent = `${n} of 3 evaluators ticked`; evRows.forEach(r => { r.cb.disabled = !r.cb.checked && n >= 3; }); };
  evList.replaceChildren(...(evRows.length ? evRows.map(r => r.row) : [o("p", { class: "muted small" }, "No Evaluation Committee members yet — add them under Setup › Standing committees.")]), evCnt); evC();
  const evBox = o("div", { class: "pcc-evsec" }, o("div", { class: "pcc-evsec-h" }, o("b", {}, "Evaluation"), o("span", { class: "muted small" }, " — for the award items: used on PR-02, the evaluation form and the evaluation report")), L("Evaluation date", evDate), o("label", { style: { marginTop: "8px" } }, "Evaluation Committee (3 members)"), evList);
  evShow = () => { evBox.style.display = k === "bid" && awardPs().length ? "" : "none"; };
  agenda.addEventListener("change", () => setTimeout(evShow, 0));
  drawList(); drawAgenda(); drawSrc(); evShow();
  let goPapers = false, saved = null;
  // Design C: when / where in one strip; agenda on the left; everyone involved on the right.
  const chip = (ic, ...els) => o("label", { class: "pcc-ms-chip" }, o("span", { class: "ic" }, ic), ...els);
  const strip = o("div", { class: "pcc-ms-strip" }, chip("📅", date), chip("🕙", time, o("span", { class: "pcc-ms-dash" }, "–"), end), chip("#", ref, o("small", {}, "auto if empty")), o("label", { class: "pcc-ms-chip wide" }, o("span", { class: "ic" }, "📍"), place));
  const pick = o("div", { class: "pcc-ms-pick", hidden: items.length > 0 }, o("div", { class: "pcc-mq" }, q, qt), list, o("p", { class: "muted small", style: { margin: "4px 0 0" } }, "Only projects with an Iulaan number that are not completed are listed."));
  const addB = btn(items.length ? "＋ Add project" : "Close list", () => { pick.hidden = !pick.hidden; addB.textContent = pick.hidden ? "＋ Add project" : "Close list"; pick.hidden || q.focus(); }, "small");
  const hd = (t, ...r) => o("div", { class: "pcc-ms-h" }, o("h4", {}, t), ...r);
  const row = (label, el) => o("div", { class: "pcc-ms-row" }, o("span", {}, label), el);
  if (!evEnd.value) evEnd.value = plus30(evStart.value);
  let evAuto = evEnd.value === plus30(evStart.value); evStart.addEventListener("input", () => { if (evAuto) evEnd.value = plus30(evStart.value); }); evEnd.addEventListener("input", () => { evAuto = evEnd.value === plus30(evStart.value) || !evEnd.value; });
  const when = (...els) => o("div", { class: "pcc-ms-when" }, ...els);
  evBox.className = "pcc-ms-ev"; evBox.replaceChildren(hd("Evaluation"), when(chip("📅", evDate), chip("🕙", evStart, o("span", { class: "pcc-ms-dash" }, "–"), evEnd), chip("#", evRef, o("small", {}, "auto if empty"))), evList);
  const left = o("div", { class: "pcc-ms-l" }, hd("Agenda", addB), pick, agenda, hd("Notes"), notes);
  const right = o("div", { class: "pcc-ms-r" }, hd(KLAB[k], src), when(chip("📅", date), chip("🕙", time, o("span", { class: "pcc-ms-dash" }, "–"), end), chip("#", ref, o("small", {}, "auto if empty")), o("label", { class: "pcc-ms-chip wide" }, o("span", { class: "ic" }, "📍"), place)), mprev, evBox, o("div", { class: "pcc-ms-sig" }, row("Secretary", secretary.el), ...[p3prep, p3chk, p3apr].map((pk, n) => row("PR-03 " + ["prepared", "checked", "approved"][n], pk.el))));
  notes.placeholder = "Optional";
  const fp = form(m ? "Meeting" : "New meeting", [o("div", { class: "pcc-ms", style: { gridColumn: "1/-1" } }, o("div", { class: "pcc-ms-cols" }, left, right))], {
    check: () => { if (!date.value) throw err("Choose the meeting date"); if (time.value && end.value && end.value <= time.value) throw err("The end time must be after the start time"); if (items.length < 1) throw err("Tick at least one project"); if (!mrows.length) throw err(`Add ${KLAB[k]} members first`); if (!mrows.some(r => r.cb.checked)) throw err("Tick the members at this meeting"); if (k === "bid" && awardPs().length && evRows.length && !evRows.some(r => r.cb.checked)) throw err("Tick the evaluators (Evaluation Committee)"); if (MAXM && mrows.filter(r => r.cb.checked).length > MAXM) throw err(`An Evaluation Committee meeting has ${MAXM} members at most — untick one`);
      items.forEach(it => { if (it.type === "variation" && it._amtEl && it._amtEl.value.trim()) signedMoney(it._amtEl, "Variation amount"); });
      // Required details of each item's document type.
      if (k === "bid") items.forEach(it => { const x = prj(it.projectId); if (!x) return; const miss = genAsks(it.type).filter(a => a.req && !String((it.f || {})[a.k] ?? "").trim()).map(a => fieldDef(a.k)[1].replace(/ \(MVR\)/, ""));
        if (it.type === "variation" && docType("variation").asks.some(a => a.k === "amount" && a.req) && !(it._amtEl && it._amtEl.value.trim()) && it.amount == null) miss.push("Amount");
        if (["variation", "extension"].includes(it.type) && docType(it.type).asks.some(a => a.k === "days" && a.req) && (it.days == null || it.days === "")) miss.push("Days");
        if (miss.length) throw err(`${x.ref} (${mtype(k, it.type)[1]}): fill in ${miss.join(", ")}`); });
      const miss = []; items.forEach(it => { if (!mNeeds(k, it.type)) return; const x = prj(it.projectId), mm = mMissing(x); mm.length && miss.push(x.ref + ": " + mm.join(", ")); });
      if (miss.length) throw err("Fill these in the project (click its project number) — " + miss.slice(0, 3).join("; ") + (miss.length > 3 ? ` and ${miss.length - 3} more` : "")); },
  });
  // Same size as the papers studio, with Meeting / Papers tabs: Papers saves the meeting and opens its papers.
  const mbk = lastBack(), md = mbk && mbk.querySelector(".modal");
  if (md) { md.classList.add("pcc-mbig"); document.body.classList.add("pcc-rv-open");
    md.querySelector("h3")?.after(mTabs("meet", () => { goPapers = true; md.querySelector(".modal-actions .btn.primary")?.click(); setTimeout(() => { goPapers = false; }, 400); })); }
  const ok = await fp;
  const toPapers = goPapers;
  toPapers || document.body.classList.remove("pcc-rv-open");
  if (!ok) return;
  save(() => {
    need("pdocs");
    const members = mrows.filter(r => r.cb.checked).map(({ x, lf }) => { const y = { ...JSON.parse(JSON.stringify(x)), ...lf.read() }; delete y.def; return y; });
    const its = items.filter(it => prj(it.projectId)).map(it => { const r = { projectId: it.projectId, type: it.type }; const gf = it.f && Object.fromEntries(Object.entries(it.f).filter(([, v]) => String(v ?? "").trim())); gf && Object.keys(gf).length && (r.f = gf); it.texts && Object.keys(it.texts).length && (r.texts = { ...it.texts }); it.daysText && (r.daysText = it.daysText); it.note && it.note.trim() && (r.note = it.note.trim()); it.type === "retender" && it.reason && (r.reason = it.reason); if (it.type === "variation" && it._amtEl && it._amtEl.value.trim()) r.amount = signedMoney(it._amtEl, "Variation amount"); else if (it.type === "variation" && it.amount != null && !it._amtEl) r.amount = it.amount; if ((it.type === "variation" || it.type === "extension") && it.days != null) r.days = it.days; return r; });
    const o2 = { kind: k, date: date.value, time: time.value.trim(), start: time.value.trim(), end: end.value.trim(), place: place.value.trim(), notes: notes.value.trim(), items: its, projectIds: [...new Set(its.map(it => it.projectId))], members, secretary: secretary.read(), pr03: { ...(v.pr03 || {}), prep: p3prep.read(), chk: p3chk.read(), apr: p3apr.read() } };
    let mm = m;
    if (m) Object.assign(m, o2, ref.value.trim() ? { ref: ref.value.trim() } : {}); else { mm = { id: uid(), ref: ref.value.trim() || refNext(kind, null, date.value.slice(0, 4)), ...o2, by: me(), at: Vt() }; MEETS().push(mm); }
    meetingSync(mm);
    // The evaluation date and evaluators go on each award project (an ID card number already typed is kept).
    if (k === "bid" && evRows.length) { const sel = evRows.filter(r => r.cb.checked).map(r => r.x);
      const AP = awardPs();
      if (AP.length) { const yr = (evDate.value || date.value || today()).slice(0, 4), old = (mm.ev || {}).ref;
        mm.ev = { ref: evRef.value.trim() || old || refNext("evalmeeting", null, yr), date: evDate.value, start: evStart.value, end: evEnd.value };
        AP.forEach(p => Object.assign(p, { evalMeetingNo: mm.ev.ref, evalMeetingDate: mm.ev.date, evalMeetingStart: mm.ev.start, evalMeetingEnd: mm.ev.end, evaluationTime: mm.ev.start })); } else delete mm.ev;
      AP.forEach(p => { evDate.value && (p.evaluation = evDate.value);
        if (sel.length) p.committees.eval = sel.map(x => { const old = (p.committees.eval || []).find(y => sameM(y, x)), y = { ...JSON.parse(JSON.stringify(x)) }; old && ["idCard", "designationDv", "designation", "officeDv"].forEach(f2 => { old[f2] && (y[f2] = old[f2]); }); delete y.def; delete y.onLeave; return y; }); }); }
    o2.projectIds.forEach(id => audit(prj(id), `${KLAB[k]} meeting ${m ? "changed" : "recorded"}`, `${mm.ref} · ${fd(o2.date)} · ${its.filter(it => it.projectId === id).map(it => mtype(k, it.type)[1]).join(", ")}`));
    saved = mm;
  }, m ? "Meeting saved" : "Meeting recorded");
  if (toPapers && saved && mItems(saved).length) meetReview(saved); else document.body.classList.remove("pcc-rv-open");
}
// The project's own meeting fields (used by single-project documents) follow the meeting
// that awarded / evaluated it, unless staff typed different ones.
function meetingSync(m) {
  // A Re-tender decision flags the project so the next round can be started from it.
  if (m.kind === "bid") mItems(m).forEach(it => { const p = prj(it.projectId); if (!p) return;
    if (it.type === "retender") p.retender = { meetingId: m.id, ref: m.ref, date: m.date, note: it.note || "", code: it.reason || "" };
    else if (p.retender && p.retender.meetingId === m.id) delete p.retender; });
  const pre = m.kind === "eval" ? "evalMeeting" : "bidMeeting", main = m.kind === "eval" ? ["evaluation", "reeval"] : ["award"];
  mItems(m).filter(it => main.includes(it.type)).forEach(it => { const p = prj(it.projectId); if (!p || (p[pre + "No"] && p[pre + "Id"] !== m.id)) return;
    Object.assign(p, { [pre + "Id"]: m.id, [pre + "No"]: m.ref, [pre + "Date"]: m.date, [pre + "Time"]: m.time || "", [pre + "Start"]: m.start || m.time || "", [pre + "End"]: m.end || "" }, m.kind === "eval" ? { evaluation: m.date, evaluationTime: m.start || m.time || "" } : { award: m.date }); });
}
async function meetingDelete(m) {
  const n = Z().pdocs.filter(d => d.meetingId === m.id).length;
  if (!(await Mt("Delete meeting " + m.ref + "?", [o("p", {}, "The meeting is removed from the register. Its number is not reused." + (n ? ` The ${n} document(s) already generated stay in the projects' Files.` : ""))], [{ label: "Cancel", value: !1 }, { label: "Delete", primary: !0, value: !0 }]))) return;
  save(() => { need("pdocs"); const i = MEETS().indexOf(m); i >= 0 && MEETS().splice(i, 1); const pre = m.kind === "eval" ? "evalMeeting" : "bidMeeting"; PRJ().forEach(p => { if (p[pre + "Id"] === m.id) delete p[pre + "Id"]; }); }, "Meeting deleted");
}

// ---------- Committee meetings register (all meetings of the year in one table) ----------
function MEETPAGE(n, [y, kf]) {
  const yr = /^\d{4}$/.test(y || "") ? y : today().slice(0, 4), K2 = kf === "bid" || kf === "eval" ? kf : "", ed = can("pdocs");
  const all = MEETS().filter(m => mYear(m) === yr), L2 = all.filter(m => !K2 || m.kind === K2).sort((a, b) => String(a.date).localeCompare(String(b.date)) || a.kind.localeCompare(b.kind) || mSeq(a) - mSeq(b));
  const ys = S([...new Set([today().slice(0, 4), yr, ...MEETS().map(mYear).filter(Boolean)])].sort().map(x => [x, x]), yr, { style: { width: "auto", minWidth: "110px" } });
  ys.addEventListener("change", () => nav("#/projects/meetings/" + ys.value + (K2 ? "/" + K2 : "")));
  const cnt = t => all.reduce((a, m) => a + mItems(m).filter(it => it.type === t).length, 0);
  // Meetings typed only on a project (Edit › Committee meetings) that are not in the register yet.
  const loose = [];
  ["bid", "eval"].forEach(k => { const pre = k === "eval" ? "evalMeeting" : "bidMeeting", g = {};
    PRJ().filter(p => p[pre + "No"] && !p[pre + "Id"] && String(p[pre + "Date"] || "").slice(0, 4) === yr && !MEETS().some(m => m.kind === k && m.ref === p[pre + "No"])).forEach(p => { const key = p[pre + "No"] + "|" + (p[pre + "Date"] || ""); (g[key] = g[key] || { k, no: p[pre + "No"], date: p[pre + "Date"], time: p[pre + "Time"] || "", P: [] }).P.push(p); });
    loose.push(...Object.values(g)); });
  const waiting = PRJ().filter(p => p.status !== "Cancelled" && MEETS().some(m => m.kind === "eval" && mItems(m).some(it => it.projectId === p.id)) && !MEETS().some(m => m.kind === "bid" && mItems(m).some(it => it.projectId === p.id && it.type === "award")) && !p.bidMeetingNo);
  n.append(o("div", { class: "row" }, o("h1", { style: { margin: 0 } }, "Committee meetings " + yr), o("div", { class: "grow right pcc-acts" }, ed ? btn("+ New meeting", () => meetingEdit(null, "bid"), "primary") : null)),
    PCNAV("meet"),
    o("div", { class: "card toolbar" }, o("div", { class: "row", style: { alignItems: "center" } }, o("div", {}, o("label", {}, "Year"), ys), o("div", { class: "grow muted" }, `${all.length} meeting${all.length === 1 ? "" : "s"} · numbered automatically in order (Bid Committee ${refPeek("meeting").replace(/\d+$/, "…")}, Evaluation ${refPeek("evalmeeting").replace(/\d+$/, "…")})`)),
      o("div", { class: "pills", style: { marginTop: "12px" } }, [["", "All meetings", all.length], ["bid", "Bid Committee", all.filter(m => m.kind === "bid").length], ["eval", "Evaluation Committee", all.filter(m => m.kind === "eval").length]].map(([k, l, c]) => o("a", { href: `#/projects/meetings/${yr}${k ? "/" + k : ""}`, class: "pill" + (k === K2 ? " on" : ""), style: { textDecoration: "none" } }, l, o("span", {}, String(c)))))),
    o("div", { class: "stats pcc-kpis" }, [["Bid Committee meetings", all.filter(m => m.kind === "bid").length], ["Evaluation meetings", all.filter(m => m.kind === "eval").length], ["Awards decided", cnt("award")], ["Variations decided", cnt("variation")]].map(([l, v]) => o("div", { class: "stat" }, o("div", { class: "k" }, l), o("div", { class: "v" }, String(v))))),
    waiting.length ? o("div", { class: "card pcc-planstate" }, o("b", {}, "Evaluated, waiting for the Bid Committee (" + waiting.length + ")"), o("div", { class: "pcc-mwait" }, waiting.map(p => o("a", { href: "#/project/" + p.id, class: "pcc-tag" }, p.ref))), ed ? btn("New Bid Committee meeting for these", () => meetingEdit(null, "bid", null, waiting.map(p => ({ projectId: p.id, type: "award" }))), "small") : null) : null,
    o("div", { class: "card flush" }, L2.length ? tbl(["#", "Meeting no.", "Date", "Committee", "Agenda", "Projects", ""], L2.map((m, i) => {
      const its = mItems(m), docs = Z().pdocs.filter(d => d.meetingId === m.id), uniq = new Set(docs.map(d => d.templateCode || d.title)).size, pres = memOnly(m.members).filter(x => !x.onLeave).length;
      return o("tr", { class: ed ? "click" : "", onclick: e => { ed && !e.target.closest("a,button") && meetingEdit(m, m.kind); } },
        o("td", {}, i + 1), o("td", { class: "nowrap" }, o("b", {}, m.ref || "—")), o("td", { class: "nowrap" }, fd(m.date), m.time ? o("div", { class: "muted small" }, m.time + (m.end ? "–" + m.end : "")) : null),
        o("td", {}, o("span", { class: "pcc-mk k-" + m.kind }, m.kind === "eval" ? "Evaluation" : "Bid Committee"), o("div", { class: "muted small", title: "Members present / total" }, pres + " / " + memOnly(m.members).length + " present"), m.ev && m.ev.ref ? o("div", { class: "small pcc-mev", title: "Evaluation meeting" }, "Evaluation " + m.ev.ref + (m.ev.date ? " · " + fd(m.ev.date) : "")) : null),
        o("td", { class: "small" }, mSummary(m).map(([t, c, ty]) => o("div", {}, c + " × ", mChip(m.kind, t)))),
        o("td", { style: { minWidth: "220px" } }, its.map((it, j) => { const p = prj(it.projectId); return o("div", { class: "pcc-mproj" }, o("span", { class: "muted small" }, (j + 1) + "."), o("a", { href: `#/project/${p.id}` }, p.ref), mChip(m.kind, it.type), it.amount != null ? o("span", { class: "small money" }, (it.amount < 0 ? "−" : "+") + ht(Math.abs(it.amount))) : null, it.days ? o("span", { class: "small muted" }, "+" + it.days + "d") : null, o("div", { dir: "auto", class: "small muted pcc-mpn" }, p.nameDv || p.name)); })),
        o("td", { class: "pcc-macts" }, mItems(m).length ? (() => { const [c, n] = rvChecked(m); return btn(`🔍 Review papers · ${c}/${n}`, () => meetReview(m), "small primary" + (c && c === n ? " pcc-rv-done" : "")); })() : null, ed ? btn("Delete", () => meetingDelete(m), "small danger") : null));
    })) : o("div", { class: "empty", style: { padding: "26px" } }, o("p", {}, "No " + (K2 ? KLAB[K2] + " " : "committee ") + "meetings recorded for " + yr + "."), ed ? o("p", { class: "muted small" }, "Use + New meeting. Each meeting gets the next number and lists the projects it decided — one award, several awards, variations, or a mix. For an award, the evaluation date and the 3 evaluators are chosen in the same box.") : null)),
    loose.length ? o("details", { class: "card" }, o("summary", { style: { cursor: "pointer", fontWeight: 700 } }, `Meetings typed on projects only (${loose.length}) — not in the register yet`),
      o("p", { class: "muted small" }, "These meeting numbers were typed in a project's Edit form. Add them to the register to keep every meeting in one list."),
      tbl(["Committee", "Meeting no.", "Date", "Projects", ""], loose.sort((a, b) => String(a.date).localeCompare(String(b.date))).map(g => o("tr", {}, o("td", {}, KLAB[g.k]), o("td", {}, g.no), o("td", {}, fd(g.date)), o("td", {}, g.P.map(p => o("div", { class: "small" }, p.ref, " ", o("span", { dir: "auto" }, p.nameDv || p.name)))),
        o("td", {}, ed ? btn("Add to register", () => save(() => { need("pdocs"); const pre = g.k === "eval" ? "evalMeeting" : "bidMeeting", src = g.P.find(p => (p.committees[g.k] || []).length); const mm = { id: uid(), ref: g.no, kind: g.k, date: g.date || "", time: g.time, start: g.time, end: g.P[0][pre + "End"] || "", place: OFF().placeDv, notes: "", items: g.P.map(p => ({ projectId: p.id, type: g.k === "eval" ? "evaluation" : "award" })), projectIds: g.P.map(p => p.id), members: JSON.parse(JSON.stringify(src ? src.committees[g.k] : STAND()[g.k] || [])), by: me(), at: Vt() }; MEETS().push(mm); g.P.forEach(p => { p[pre + "Id"] = mm.id; }); }, "Added to the register"), "small") : null))))) : null);
}
function meetingData(m, focus) {
  const P = mItems(m).map(it => prj(it.projectId)).filter(Boolean), first = focus || P[0];
  const mem = memOnly(m.members).map(memberData);
  const d = dataFor(first, { meeting_ref: m.ref || "", meeting_date: Xt(m.date), meeting_date_dv: dvDate(m.date), meeting_date_en: enDate(m.date), meeting_date_hijri: hijri(m.date), meeting_time: m.time || "", meeting_place: m.place || "", meeting_notes: m.notes || "", project_count: P.length, letter_date: Xt(m.date), letter_date_dv: dvDate(m.date), letter_date_hijri: hijri(m.date) });
  d[m.kind + "_members"] = mem; numberedMembers(d, m.kind, mem);
  // Invitation date: today when the documents are made before the meeting, else the day before it.
  const inv = isISO(m.date) && today() < m.date ? today() : dAdd(m.date, -1);
  d.invite_date = Xt(inv); d.invite_date_dv = dvDate(inv); d.invite_date_hijri = hijri(inv);
  d[m.kind + "_meeting_no"] = m.ref || ""; d[m.kind + "_meeting_date"] = Xt(m.date); d[m.kind + "_meeting_date_dv"] = dvDate(m.date); d[m.kind + "_meeting_date_en"] = enDate(m.date); d[m.kind + "_meeting_date_hijri"] = hijri(m.date);
  d[m.kind + "_meeting_time"] = m.time || ""; d[m.kind + "_meeting_start_time"] = m.start || m.time || ""; d[m.kind + "_meeting_end_time"] = m.end || ""; d[m.kind + "_meeting_year"] = isISO(m.date) ? m.date.slice(0, 4) : d[m.kind + "_meeting_year"]; d[m.kind + "_meeting_seq"] = (n => n ? String(n).padStart(2, "0") : "")(Number(((m.ref || "").match(/(\d+)\D*$/) || [])[1] || "")); // "02", as in the council's Yaumiyya
  const IT = mItems(m);
  // One row per agenda item (a project can have several items at one meeting).
  d.projects = IT.map((it, i) => itemRow(m, it, prj(it.projectId), i, IT));
  d.agenda_items = d.projects; d.item_count = IT.length;
  d.meeting_secretary_dv = m.secretary || secOfList(m.members) || secDefault(m.kind); d[m.kind + "_secretary_dv"] = d.meeting_secretary_dv;
  d.projects.forEach((r, i, A) => { r.is_first = i === 0; r.is_last = i === A.length - 1; r.is_middle = !r.is_first && !r.is_last; });
  ["award", "variation", "extension", "evaluation"].forEach(t => { const L3 = d.projects.filter(r => r.item_code === t || (t === "evaluation" && r.item_code === "reeval")).map((r, i) => ({ ...r, no: i + 1 })); d[t === "evaluation" ? "evaluations" : t + "s"] = L3; d[t + "_count"] = L3.length; });
  const mine = d.projects.find(r => r.ref_no === first.ref) || d.projects[P.indexOf(first)] || {};
  ["item_type", "item_type_dv", "item_code", "item_note", "is_award", "is_variation", "is_extension", "variation_amount", "variation_kind_dv", "variation_amount_words_dv", "variation_days", "contract_after_variation"].forEach(k => { k in mine && (d[k] = mine[k]); });
  d.agenda_dv = mSummary(m).map(([t, c, ty]) => c + " " + ty[2]).join("، "); d.agenda = mSummary(m).map(([t, c, ty]) => c + " " + ty[1]).join(", "); d.meeting_seq = mSeq(m) ? String(mSeq(m)).padStart(2, "0") : ""; d.meeting_year = mYear(m);
  d.meeting_date_dv_ymd = dvYMD(m.date); d[m.kind + "_meeting_date_dv_ymd"] = dvYMD(m.date); d.meeting_date_dv_dmy = dvDMY(m.date); d[m.kind + "_meeting_date_dv_dmy"] = dvDMY(m.date); d[m.kind + "_meeting_date_dv_both"] = dvBoth(m.date);
  return addYMD(d);
}

// Document sets: a meeting of a given shape uses its own set of templates (tagged on the Templates page).
const DOCSETS = [["01", "Type 01 — one project, award", m => m.kind === "bid" && mItems(m).length === 1 && mItems(m)[0].type === "award"]];
const mSet = m => DOCSETS.find(s => s[2](m)) || null;
const setLabel = c => (DOCSETS.find(s => s[0] === c) || [c, "Type " + c])[1];
async function meetingGen(m) {
  try {
    need("pdocs");
    const P = mItems(m).map(it => prj(it.projectId)).filter(Boolean);
    if (!P.length) throw err("The meeting has no projects");
    const group = KLAB[m.kind], cands = [];
    // Every template of the committee's group. A template that repeats a block per project
    // ({#projects}…{/projects}) makes one document for the whole meeting; any other template
    // (your own one-project formats) makes one document per project, filled with this meeting's
    // number, date, time and members.
    // A matching document set brings its templates from any group (e.g. the evaluation form), in their order.
    const ds = mSet(m), inSet = t => ds && (t.sets || []).includes(ds[0]);
    for (const t of TPL().filter(x => x.active !== false && (x.group === group || inSet(x))).sort((a, b) => (a.order || 0) - (b.order || 0))) cands.push({ t, multi: await meetingTpl(t), own: !String((curVer(t) || {}).fileId || "").startsWith("demo:"), set: inSet(t) });
    if (!cands.length) throw err(`No templates in the ${group} group yet — upload them under Templates.`);
    const hasOwn = cands.some(c => c.own), hasSet = cands.some(c => c.set);
    // With a document set, exactly its templates are ticked; templates tagged for other sets are left out.
    const cbs = cands.map(c => o("input", { type: "checkbox", checked: hasSet ? c.set : (c.t.sets || []).length ? false : hasOwn ? c.own : c.multi }));
    // Members with their leave status: leave marked on any of the meeting's projects is picked up here too.
    const same = (a, b) => (a.nameDv && a.nameDv === b.nameDv) || (a.name && a.name === b.name);
    const mrows = m.members.map(x => { const src = P.map(p => (p.committees[m.kind] || []).find(y => same(x, y))).find(y => y && y.onLeave); return { x, lf: leaveFields(src && !x.onLeave ? { onLeave: true, leaveText: src.leaveText } : x) }; });
    const how = c => c.multi ? "one for the whole meeting" : P.length > 1 ? `one per project (${P.length})` : "for this project";
    if (!(await Mt(`Documents for ${m.ref || "the meeting"} · ${fd(m.date)}`, [o("p", {}, `${P.length} project${P.length === 1 ? "" : "s"}: ${P.map(p => p.ref).join(", ")}`), o("h4", {}, "Members at this meeting"), o("div", { class: "pcc-mmem" }, mrows.map(({ x, lf }) => o("div", { class: "pcc-mrow2" }, o("span", { dir: "auto", lang: x.nameDv ? "dv" : null }, (x.nameDv || x.name) + " · " + (x.role || "Member")), lf.el))),
      o("h4", {}, "Documents"), hasSet ? o("div", { class: "pcc-set-note" }, "Document set: ", o("b", {}, ds[1]), " — its templates are ticked.") : null, o("p", { class: "muted small" }, "Your uploaded templates are ticked. Each is filled with this meeting's number, date, time and members. A template with {#projects}…{/projects} makes one document listing every project; other templates make one document per project."),
      ...cands.map((c, i) => o("label", { class: "pcc-chk", style: { display: "flex", margin: "6px 0", gap: "8px", alignItems: "center" } }, cbs[i], o("span", { class: "pcc-fmt f-" + c.t.type }, c.t.type === "xlsx" ? "XLSX" : "DOCX"), o("span", {}, o("b", {}, c.t.code), " ", c.t.nameEn, o("span", { class: "muted small" }, " · " + how(c) + (c.t.perMember ? " · one per member present" : "") + (c.own ? "" : " · built-in sample format")))))], [{ label: "Cancel", value: !1 }, { label: "Generate", primary: !0, value: !0 }]))) return;
    m.members = mrows.map(({ x, lf }) => Object.assign(x, lf.read()));
    const all = [];
    for (const [i, c] of cands.entries()) {
      if (!cbs[i].checked) continue;
      const t = c.t;
      if (c.multi) {
        const data = meetingData(m);
        const out = await generateDocs(P[0], t, applyMap(t, data, t.custom || {}), { key: "meet" + m.id, ref: m.ref });
        out.forEach(f => {
          f.doc.meetingId = m.id; f.doc.title = `${f.doc.title} — meeting ${fd(m.date)} (${P.length} projects)`;
          P.slice(1).forEach(p => { Z().pdocs.push({ ...f.doc, id: uid(), projectId: p.id, snapshot: {} }); audit(p, "Generated " + t.code + " for the meeting of " + fd(m.date)); });
        });
        all.push(...out);
      } else {
        for (const p of P) {
          const data = meetingData(m, p);
          const out = await generateDocs(p, t, applyMap(t, data, t.custom || {}), { key: "meet" + m.id, ref: m.ref });
          out.forEach(f => { f.doc.meetingId = m.id; f.doc.title = `${f.doc.title} — meeting ${fd(m.date)}`; });
          all.push(...out);
        }
      }
    }
    if (!all.length) return;
    K.Qt();
    all.length === 1 ? ii(new Blob([all[0].data], { type: MIME[extOf(all[0].name)] }), all[0].name) : ii(new Blob([await zipFiles(all)], { type: MIME.zip }), `${safeName(m.ref || "meeting")}_${m.date}.zip`);
    xt(`${all.length} document${all.length === 1 ? "" : "s"} saved to each project's Files`);
    K.le();
  } catch (e) { xt(e.message, "err"); }
}

// Tabs at the top of the meeting box and the papers studio: "on" is the one open, go() opens the other.
function mTabs(on, go) {
  const t = (k, label) => o("button", { type: "button", class: "pcc-mtab" + (k === on ? " on" : ""), onclick: k === on ? null : go }, label);
  return o("div", { class: "pcc-mtabs pcc-mt-c" }, t("meet", "✎ Meeting"), t("papers", "🔍 Papers"));
}
