// Project form and the project detail page (banner, sub-tab bar, Summary, Plan, Bid, Evaluation).

const SUBTABS = [["summary", "Summary"], ["eval", "Bid evaluation"], ["logs", "Work Logs"], ["progress", "Progress Reports"], ["checklist", "Checklist"], ["completion", "Completion"], ["retention", "Retention"], ["letters", "Letters & Memos"], ["payments", "Payments"], ["files", "Files"], ["activity", "Activity"]];
const extDays = p => (p.eots || []).reduce((a, e) => a + (Number(e.days) || 0), 0);
function recalcDue(p) {
  if (p.handover && p.duration && !p.dueManual) p.dueOriginal = dAdd(p.handover, Number(p.duration));
  p.due = p.dueOriginal ? dAdd(p.dueOriginal, extDays(p)) : p.due || "";
  if (p.done) { p.retentionEnd = mAdd(p.done, RET_MONTHS); p.retentionDays = dDiff(p.done, p.retentionEnd); }
}

async function PEDIT2(p, type, pre, ref) {
  const v = p || pre || {}, staff = (K.STF() || []).filter(s => s.status !== "Disabled");
  const f = {
    nameEn: I(v.nameEn || (v.nameDv ? "" : v.name) || ""), nameDv: DVI(v.nameDv), type: S(PTYPES.map(x => x[1]), v.type || type || "Works"), category: I(v.category, { placeholder: "e.g. Construction, IT" }), status: S(PST, v.status || "Planned"), location: I(v.location || "", { placeholder: "e.g. Sh. Milandhoo harbour" }),
    unit: I(v.unit, { list: "pcc-units" }), officer: I(v.officer, { list: "pcc-staff" }), vendor: I(v.vendor, { list: "pcc-vendors", placeholder: "Pick from Vendors or type" }),
    budget: S([["", "— none —"], ...Z().budgets.map(b => [b.id, `${b.code} - ${b.description}`])], v.budgetId ?? ""), fund: I(v.fund, { placeholder: "Council budget, grant…" }), estimate: MI(v.estimate), contract: MI(v.contract),
    bidMeetingNo: I(v.bidMeetingNo, { placeholder: "e.g. (IUL)351-PRO/2026/BM004" }), bidMeetingDate: D(v.bidMeetingDate || v.award), bidMeetingTime: o("input", { type: "time", value: v.bidMeetingTime || "" }), evalMeetingTime: o("input", { type: "time", value: v.evalMeetingTime || "" }), bidMeetingStart: o("input", { type: "time", value: v.bidMeetingStart || v.bidMeetingTime || "" }), bidMeetingEnd: o("input", { type: "time", value: v.bidMeetingEnd || "" }), evalMeetingStart: o("input", { type: "time", value: v.evalMeetingStart || v.evalMeetingTime || v.evaluationTime || "" }), evalMeetingEnd: o("input", { type: "time", value: v.evalMeetingEnd || "" }), evaluationTime: o("input", { type: "time", value: v.evaluationTime || "" }), evalMeetingNo: I(v.evalMeetingNo, { placeholder: "e.g. (IUL)351-PRO/2026/EM002" }), evalMeetingDate: D(v.evalMeetingDate || v.evaluation),
    prNumber: I(v.prNumber), advertNo: I(v.advertNo), advertised: D(v.advertised), bidOpening: D(v.bidOpening), evaluation: D(v.evaluation), award: D(v.award), agreement: D(v.agreement), agreementNo: I(v.agreementNo || "", { placeholder: "e.g. (AGR)284-A/PRIV/2026/22" }), handover: D(v.handover),
    duration: N(v.duration, { min: 0, placeholder: "days" }), penalty: MI(v.penaltyPerDay), due: D(v.dueOriginal || v.due), done: D(v.done), progress: N(v.progress ?? 0, { min: 0, max: 100, step: 1 }),
    retentionPct: N(v.retentionPct ?? "", { min: 0, max: 100, step: .5, placeholder: "e.g. 5" }), retentionDays: o("input", { readonly: true, tabindex: -1, class: "pcc-auto", value: v.done ? `${dDiff(v.done, mAdd(v.done, RET_MONTHS))} days · ${fd(v.done)} → ${fd(mAdd(v.done, RET_MONTHS))}` : `${RET_MONTHS} months from the completion date (automatic)` }),
    plan: S([["", "— not linked —"], ...(Z().plan || []).filter(x => (!x.projectId || x.projectId === v.id) && (x.status !== "Cancelled" || x.id === v.planId)).map(x => [x.id, `${x.procNo || x.pid} · ${planName(x)}`])], v.planId ?? ""),
    unplanned: DVI(v.unplannedReason || ""), replaces: S([["", "— none —"], ...(Z().plan || []).filter(x => x.status === "Cancelled").map(x => [x.id, `${x.procNo || x.pid} · ${planName(x)}`])], v.replacesPlanId ?? ""),
    descDv: DVT(v.descDv), desc: o("textarea", { rows: 3, dir: "auto" }), notes: o("textarea", { rows: 2, dir: "auto" }),
  };
  // Placeholders in your templates that the program has no field for: typed here once per project.
  const xtags = extraTags(), xf = {};
  Object.keys(xtags).sort().forEach(k => { const val = (v.fields || {})[k] ?? "", kd = (ownOf(k) || {}).kind || (/_date$/.test(k) ? "date" : /_time$/.test(k) ? "time" : /_dv$/.test(k) ? "dv" : "text"); xf[k] = kd === "date" ? D(val) : kd === "time" ? TM(val) : kd === "dv" ? DVI(val) : kd === "number" ? N(val) : I(val); });
  f.desc.value = v.desc || ""; f.notes.value = v.notes || "";
  let manual = !!v.dueManual;
  const hint = o("div", { class: "muted small" });
  const auto = () => { if (!manual && f.handover.value && Number(f.duration.value) > 0) f.due.value = dAdd(f.handover.value, Number(f.duration.value)); hint.textContent = manual ? "Set by hand. Clear it to calculate from handover + duration." : f.handover.value && f.duration.value ? "Handover + duration" + (extDays(v) ? ` (+${extDays(v)} extension days are added on top)` : "") : "Fills in from handover date + duration"; };
  f.handover.addEventListener("change", auto); f.duration.addEventListener("input", auto); f.due.addEventListener("change", () => { manual = !!f.due.value && !(f.handover.value && f.duration.value && f.due.value === dAdd(f.handover.value, Number(f.duration.value))); auto(); }); auto();
  const lists = [o("datalist", { id: "pcc-units" }, Z().lists.units.map(u => o("option", { value: u.label }))), o("datalist", { id: "pcc-staff" }, staff.map(s => o("option", { value: s.name }, s.designation || ""))), o("datalist", { id: "pcc-vendors" }, K.sa().map(x => o("option", { value: x })))];
  const sec = t => o("h4", { class: "pcc-sec" }, t);
  let out = null;
  // Sections with field widths on a 12-column grid (3 = quarter, 4 = third, 6 = half, 12 = full).
  const F = (label, el, w = 4, hint) => ({ label, el, w, hint });
  const nextBtn = (k, kind) => btn("Take next number", () => { if (f[k + "MeetingNo"].value.trim() && !confirm("Replace the number already typed?")) return; f[k + "MeetingNo"].value = refNext(kind, v); K.Qt(); }, "small");
  const withBtn = (el, b) => o("div", { class: "pcc-pe-inbtn" }, el, b);
  const meet = (k, l, kind) => [{ sub: l }, F("Meeting number", withBtn(f[k + "MeetingNo"], nextBtn(k, kind)), 12, "Empty: the latest meeting recorded for this project"), F(k === "bid" ? "Date (award decision)" : "Date (evaluation)", f[k + "MeetingDate"], 4), F("Started at", f[k + "MeetingStart"], 4), F("Ended at", f[k + "MeetingEnd"], 4)];
  const prSync = () => { const x = (Z().plan || []).find(k => String(k.id) === f.plan.value); if (x && (x.procNo || x.pid)) { f.prNumber.value = x.procNo || x.pid; f.prNumber.readOnly = true; f.prNumber.classList.add("pcc-ro"); } else { f.prNumber.readOnly = false; f.prNumber.classList.remove("pcc-ro"); } };
  f.plan.addEventListener("change", prSync); prSync();
  const secs = [
    { id: "project", t: "Project", ic: "M3 7l9-4 9 4-9 4-9-4zm0 5l9 4 9-4M3 17l9 4 9-4", fields: [F("Name in English", f.nameEn, 6), F("Name in Dhivehi", f.nameDv, 6), F("Type", f.type), F("Category", f.category), F("Status", f.status), F("Location / island", f.location), F("Linked plan item", f.plan, 12)] },
    { id: "money", t: "Money", ic: "M12 3v18M17 7.5C17 5.6 14.8 5 12 5s-5 1-5 3 2 3 5 3.5 5 1.5 5 3.5-2.2 3-5 3-5-.6-5-2.5", fields: [F("Estimated cost (MVR)", f.estimate), F("Contract value (MVR)", f.contract), F("Contractor / supplier", f.vendor)] },
    { id: "proc", t: "Procurement", ic: "M9 4h6l1 3H8l1-3zM6 7h12v13H6zM9 12h6M9 16h4", hint: "The evaluation and award dates are taken from the Evaluation and Bid Committee meetings (section 4).", fields: [F("PR number", f.prNumber, 4, "Taken from the linked procurement plan item"), F("Iulaan number", f.advertNo), F("Iulaan date", f.advertised), F("Bid opening", f.bidOpening), F("Agreement signed", f.agreement), F("Agreement number", f.agreementNo)] },
    { id: "meet", t: "Committee meetings", sh: "Meetings", ic: "M8 11a3 3 0 100-6 3 3 0 000 6zm8 0a3 3 0 100-6 3 3 0 000 6zM2 20c0-3 3-5 6-5s6 2 6 5m0-5c1-.6 2-1 2-1 3 0 6 2 6 5", hint: "Filled from the Committee meetings register. To change them, open the meeting.", fields: [meetView(p, "bid"), meetView(p, "eval")] },
    { id: "period", t: "Contract period", sh: "Period", ic: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", fields: [F("Site handover", f.handover), F("Duration (days)", f.duration), F("Due date", f.due, 4, hint), F("Actual completion", f.done), F("Physical progress (%)", f.progress), F("Delay penalty per day (MVR)", f.penalty)] },
    { id: "ret", t: "Retention", ic: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z", fields: [F("Retention (%)", f.retentionPct, 6, "Held only when the contract value is above 500,000 MVR"), F("Retention period (days)", f.retentionDays, 6)] },
    Object.keys(xf).length ? { id: "own", t: "Other template fields", sh: "Other fields", ic: "M8 4H6v16h2M16 4h2v16h-2", hint: "Placeholders in your templates that the program has no field for. Type the value for this project; it fills every template that uses it.", fields: Object.keys(xf).map(k => F([(ownOf(k) || {}).label || "", o("code", {}, "{" + k + "}")], xf[k], 4, xtags[k].length ? "In " + xtags[k].join(", ") : "Not in a template yet")) } : null,
    { id: "scope", t: "Scope and notes", sh: "Scope", ic: "M5 4h10l4 4v12H5zM14 4v5h5M8 13h8M8 17h6", fields: [F("Scope in Dhivehi", f.descDv, 12), F("Scope in English", f.desc, 12), F("Notes", f.notes, 12)] }
  ].filter(Boolean);
  const ok = await Mt(p ? "Edit project " + (p.ref || "") : "New project", [...lists, peditLayout(secs)],
  [{ label: "Cancel", value: !1 }, { label: p ? "Save" : "Create project", primary: !0, value: !0, onClick: () => {
    try {
      if (!f.nameEn.value.trim() && !f.nameDv.value.trim()) throw err("Type the project name in English or Dhivehi");
      const pr = Number(f.progress.value || 0); if (!(pr >= 0 && pr <= 100)) throw err("Progress must be between 0 and 100");
      if (f.handover.value && f.due.value && f.due.value < f.handover.value) throw err("The due date is before the handover date");
      const nn = el => (el.value === "" ? null : Number(el.value));
      out = { nameEn: f.nameEn.value.trim(), nameDv: f.nameDv.value.trim(), name: f.nameEn.value.trim() || f.nameDv.value.trim(), type: f.type.value, category: f.category.value.trim(), status: f.status.value, location: f.location.value.trim(), unit: f.unit.value.trim(), officer: f.officer.value.trim(), vendor: f.vendor.value.trim(), budgetId: f.budget.value ? Number(f.budget.value) : null, fund: f.fund.value.trim(), estimate: parseMoney(f.estimate, "Estimated cost"), contract: parseMoney(f.contract, "Contract value"), bidMeetingNo: f.bidMeetingNo.value.trim(), bidMeetingDate: f.bidMeetingDate.value, bidMeetingTime: f.bidMeetingStart.value, evalMeetingTime: f.evalMeetingStart.value, bidMeetingStart: f.bidMeetingStart.value, bidMeetingEnd: f.bidMeetingEnd.value, evalMeetingStart: f.evalMeetingStart.value, evalMeetingEnd: f.evalMeetingEnd.value, evaluationTime: f.evalMeetingStart.value, evalMeetingNo: f.evalMeetingNo.value.trim(), evalMeetingDate: f.evalMeetingDate.value, prNumber: f.prNumber.value.trim(), advertNo: f.advertNo.value.trim(), advertised: f.advertised.value, bidOpening: f.bidOpening.value, evaluation: f.evalMeetingDate.value, award: f.bidMeetingDate.value, agreement: f.agreement.value, agreementNo: f.agreementNo.value.trim(), handover: f.handover.value, duration: nn(f.duration), penaltyPerDay: parseMoney(f.penalty, "Delay penalty per day") || null, dueOriginal: f.due.value, dueManual: manual, done: f.done.value, progress: pr, retentionPct: nn(f.retentionPct),  planId: f.plan.value ? Number(f.plan.value) : null, unplannedReason: f.unplanned.value.trim(), replacesPlanId: f.replaces.value ? Number(f.replaces.value) : null, descDv: f.descDv.value.trim(), desc: f.desc.value.trim(), notes: f.notes.value.trim() };
      if (Object.keys(xf).length) { out.fields = Object.assign({}, v.fields || {}); Object.entries(xf).forEach(([k, el]) => { const x = el.value.trim(); x ? (out.fields[k] = x) : delete out.fields[k]; }); }
      if (out.status === "Completed" || out.status === "In retention") { out.progress = 100; out.done = out.done || today(); }
      if (p) ["bidMeetingNo", "bidMeetingDate", "bidMeetingTime", "bidMeetingStart", "bidMeetingEnd", "evalMeetingNo", "evalMeetingDate", "evalMeetingTime", "evalMeetingStart", "evalMeetingEnd", "evaluation", "evaluationTime", "award"].forEach(k => delete out[k]);
    } catch (e) { xt(e.message, "err"); return !1; }
  } }]);
  if (!ok || !out) return;
  save(() => {
    need("projects");
    let q = p;
    if (q) { const ch = Object.keys(out).filter(k => String(q[k] ?? "") !== String(out[k] ?? "")); Object.assign(q, out); recalcDue(q); audit(q, "Project details changed", ch.join(", ")); }
    else { const id = Math.max(Z().nextProjectId || 1, ...PRJ().map(x => x.id + 1)); Z().nextProjectId = id + 1; q = { id, ...out, logs: [], cases: [], bidders: [], committees: { bid: copyMembers(STAND().bid), eval: copyMembers(STAND().eval) }, reports: [], checklist: defaultChecklist(out.type), letters: [], payments: [], eots: [], activity: [], retReports: [], createdAt: Vt() }; q.ref = ref && !PRJ().some(x => x.ref === ref) ? ref : refNext("project", q); recalcDue(q); audit(q, "Project created", q.ref); PRJ().push(q); setTimeout(() => nav("#/project/" + id), 0); }
    (Z().plan || []).forEach(x => { if (x.projectId === q.id && x.id !== q.planId) x.projectId = null; if (x.id === q.planId) { x.projectId = q.id; x.status === "Planned" && (x.status = "In progress"); } });
  }, p ? "Project saved" : "Project created");
}

function PDETAIL(n, [id, tab = "summary"]) {
  const p = prj(id);
  if (!p) { n.append(o("h1", {}, "Projects"), PCNAV(""), o("div", { class: "alert err" }, "Project not found.")); return; }
  const d = daysLeft(p), w = (Z().vendors || []).find(v => v.name === p.vendor);
  n.append(o("div", { class: "pcc-banner" },
    o("div", { class: "pcc-b-main" }, o("div", { class: "pcc-b-ref" }, p.ref, " · ", p.type, " ", stChip(p.status), " ", planChip(p), planState(p).code === "unplanned" && can("projects") ? o("button", { type: "button", class: "pcc-addplan", title: "Add this project to the procurement plan as Added during the year", onclick: () => planAddProject(p, String(p.advertised || p.createdAt || today()).slice(0, 4)) }, "+ Add to plan") : null, roundChip(p)), p.nameDv ? o("h1", { dir: "rtl", lang: "dv" }, p.nameDv) : null, (() => { const en = p.nameEn || (p.name !== p.nameDv ? p.name : ""); return en ? o(p.nameDv ? "div" : "h1", { class: p.nameDv ? "pcc-b-en" : "" }, en) : null; })(),
      o("div", { class: "pcc-b-kv" }, o("span", {}, SV(ICO.users), " ", p.vendor || "No contractor yet"), o("span", {}, "Contract ", o("b", {}, mvr(p.contract))), p.handover ? o("span", {}, "Handover ", o("b", {}, fd(p.handover))) : null, p.due ? o("span", {}, "Due ", o("b", {}, fd(p.due))) : null)),
    o("div", { class: "pcc-b-side" }, o("div", { class: "pcc-badge t-" + cdTone(d, isDone(p)) }, o("b", { "data-due": null }, d == null ? (isDone(p) ? "✓" : "—") : d < 0 ? String(-d) : String(d)), o("span", {}, d == null ? (isDone(p) ? p.status : "No due date") : d < 0 ? "days overdue" : d === 0 ? "due today" : d === 1 ? "day left" : "days left")),
      p.status === "In retention" ? retChip(p) : null,
      o("div", { class: "pcc-b-acts" }, can("projects") ? btn("Edit", () => PEDIT2(p), "small") : null, btn("Print summary", () => printSummary(p), "small"), K.LV5() ? btn("Delete", async () => { if (await jt(`Delete ${p.ref} and everything recorded under it? Generated files stay in storage but are no longer listed.`, "Delete")) save(() => { need("projects"); Z().projects = PRJ().filter(x => x !== p); (Z().plan || []).forEach(x => { x.projectId === p.id && (x.projectId = null); }); Z().pdocs = Z().pdocs.filter(x => x.projectId !== p.id); Z().pfiles = Z().pfiles.filter(x => x.projectId !== p.id); nav("#/projects"); }, "Project deleted"); }, "small danger") : null))),
    (() => { const it = ([k, l]) => { const a = o("a", { href: `#/project/${p.id}/${k}`, class: "pnv-i" + (k === tab ? " on" : ""), role: "tab", "aria-selected": String(k === tab) }); a.append(nvIco(k), o("span", { class: "pnv-l" }, l)); const c = tabCount(p, k); c && (c.className = "pnv-n", a.append(c)); return a; };
      const G = [["Project work", ["summary", "eval", "logs", "progress", "checklist", "completion", "retention"]], ["Records", ["letters", "payments", "files", "activity"]]];
      return o("nav", { class: "pnv pnv-a pcc-subnav", role: "tablist" }, G.map(([cap, ks]) => o("div", { class: "pnv-grp" }, o("span", { class: "pnv-cap" }, cap), o("div", { class: "pnv-seg" }, SUBTABS.filter(t => ks.includes(t[0])).map(it))))); })());
  const body = o("div", { class: "pcc-tab" }); n.append(body);
  const fn = { summary: tSummary, eval: tEval, logs: tLogs, progress: tProgress, checklist: tChecklist, completion: tCompletion, retention: tRetention, letters: tLetters, payments: tPayments, files: tFiles, activity: tActivity }[tab] || tSummary;
  fn(body, p);
  requestAnimationFrame(() => { const on = n.querySelector(".pcc-subnav .on"); on && on.scrollIntoView({ block: "nearest", inline: "center" }); });
  void w;
}
function tabCount(p, k) {
  const c = { bid: Z().pdocs.filter(d => d.projectId === p.id && d.group === "Bid Committee").length, eval: (p.bidders || []).length, logs: (p.logs || []).length, progress: (p.reports || []).length, checklist: (p.checklist || []).length ? Math.round((p.checklist.filter(x => x.done).length / p.checklist.length) * 100) + "%" : 0, letters: Z().pdocs.filter(d => d.projectId === p.id && ["Letters", "Memos"].includes(d.group)).length, payments: (p.payments || []).length, files: Z().pdocs.filter(d => d.projectId === p.id).length + Z().pfiles.filter(d => d.projectId === p.id).length }[k];
  return c ? o("span", {}, String(c)) : null;
}

// ----- Summary -----
// Summary detail cards: money boxes and labelled tiles.
const has = v => !(v == null || v === "" || v === "—");
function psumData(p) {
  const b = p.budgetId ? K.Kt(Z(), p.budgetId) : null, pt = payTotals(p), plan = (Z().plan || []).find(x => x.id === p.planId || x.projectId === p.id);
  return {
    id: [["Reference", p.ref, "ref"], ["Type", p.type + (p.category ? " · " + p.category : "")], ["Status", stChip(p.status)], ["Plan", planChip(p)], ["Location", p.location], ["Unit / section", p.unit, "opt"], ["Project officer", p.officer, "opt"], ["Budget line", b && `${b.code} - ${b.description}`, "opt"], ["Funding source", p.fund || (plan && plan.funding)]],
    proc: [["PR number", p.prNumber], ["Iulaan no.", p.advertNo], ["Iulaan date", fd(p.advertised)], ["Bid opening", fd(p.bidOpening)], ["Method", plan && plan.method]],
    money: [["Estimated cost", p.estimate], ["Contract value", p.contract], ["Paid (net)", pt.totalPaid], ["Balance", pt.balance]],
    period: [["Site handover", fd(p.handover)], ["Duration", p.duration ? p.duration + " days" : ""], ["Due date (as signed)", fd(p.dueOriginal)], ["Extensions", extDays(p) ? extDays(p) + " days" : "None"], ["Due date now", fd(p.due)], ["Actual completion", fd(p.done)]]
  };
}
const psMoney = v => (v == null ? o("span", { class: "muted" }, "—") : o("span", {}, ht(v), o("small", {}, " MVR")));
function psumProject(p, V) {
  const D = psumData(p), names = o("div", { class: "ps-names" }, p.nameDv ? o("div", { class: "ps-dv", dir: "rtl", lang: "dv" }, p.nameDv) : null, (p.nameEn || (!p.nameDv && p.name)) ? o("div", { class: "ps-en" }, p.nameEn || p.name) : null);
  const rows = L => L.filter(([, v, f]) => f !== "opt" || has(v));
  const desc = [p.descDv ? o("p", { dir: "rtl", lang: "dv", class: "pcc-para" }, p.descDv) : null, p.desc ? o("p", { dir: "auto", class: "pcc-para" }, p.desc) : null, p.notes ? o("p", { class: "muted small pcc-para" }, p.notes) : null];
  {
    const tile = ([l, v, f]) => o("div", { class: "ps-tile" + (f === "ref" ? " ref" : "") }, o("span", {}, l), o("b", { dir: "auto" }, has(v) ? v : o("i", { class: "muted" }, "Not set")));
    return o("div", { class: "card ps-a" },
      o("div", { class: "ps-money" }, D.money.map(([l, v], i) => o("div", { class: "ps-m m" + i }, o("span", {}, l), o("b", {}, psMoney(v))))),
      o("h4", {}, "Details"), o("div", { class: "ps-tiles" }, rows(D.id).map(tile)), o("h4", {}, "Procurement"), o("div", { class: "ps-tiles" }, rows(D.proc).map(tile)), ...desc);
  }
}
function psumPeriod(p, V) {
  const D = psumData(p);
  const eot = [o("h4", {}, "Extensions of time"), (p.eots || []).length ? tbl(["Approved", "Days", "Reason", "Letter ref", ""], p.eots.map(e => o("tr", {}, o("td", {}, fd(e.approved)), o("td", {}, String(e.days)), o("td", { dir: "auto" }, e.reason || ""), o("td", {}, e.letterRef || ""), o("td", {}, can("projects") ? btn("Remove", async () => { (await jt("Remove this extension? The due date moves back.", "Remove")) && save(() => { p.eots = p.eots.filter(x => x !== e); recalcDue(p); audit(p, "Extension removed", e.days + " days"); }, "Extension removed"); }, "small") : null)))) : o("p", { class: "muted" }, "No extensions granted."), can("projects") ? btn("Grant extension of time…", () => eotAdd(p)) : null];
  const cls = "ps-a";
  const L = [...D.period, ["Time left", cdChip(p)]];
  const body = o("div", { class: "ps-tiles" }, L.map(([l, v]) => o("div", { class: "ps-tile" }, o("span", {}, l), o("b", {}, has(v) ? v : "—"))));
  return o("div", { class: "card " + cls }, o("h3", {}, "Contract period"), body, dualBar(p), ...eot);
}
function psumBox(V, title, ic, L, extra) {
  return o("div", { class: "card ps-a" }, o("h3", {}, title), o("div", { class: "ps-tiles" + (ic === "meet" ? " wide" : "") }, L.map(([l, v]) => o("div", { class: "ps-tile" }, o("span", {}, l), o("b", { dir: "auto" }, has(v) ? v : o("i", { class: "muted" }, "Not set"))))), ...(extra || []));
}
// Committees card: numbered member lists (names aligned to the right, Chair / On leave tags to the left)
// and the project's meeting from the Committee meetings register.
function commView(p) {
  const K2 = [["bid", "Bid Committee", "#0f766e"], ["eval", "Evaluation Committee", "#7c3aed"]];
  const meetOf = k => MEETS().filter(m => m.kind === k && mItems(m).some(it => it.projectId === p.id)).sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
  const meetLine = (k, m) => m ? o("div", { class: "pcm-meet" }, nvIco("meet"), o("b", { dir: "ltr" }, m.ref), mChip(k, (mItems(m).find(it => it.projectId === p.id) || {}).type), o("span", {}, fd(m.date) + ((m.start || m.time) ? " · " + (m.start || m.time) : ""))) : o("div", { class: "pcm-meet none" }, nvIco("meet"), o("span", {}, "No meeting recorded yet"));
  const role = m => /chair/i.test(m.role || "") ? o("span", { class: "pcm-role" }, "Chair") : null;
  const leave = m => m.onLeave ? o("span", { class: "pcm-leave" }, "On leave") : null;
  const ed = can("pdocs");
  const col = ([k, t, c]) => {
    const L = (p.committees[k] || []).slice().sort((a, b) => (/chair/i.test(b.role || "") - /chair/i.test(a.role || ""))), mt = meetOf(k);
    const head = o("div", { class: "pcm-h" }, o("span", { class: "pcm-dot" }), o("b", {}, t), o("span", { class: "pcm-n" }, L.length + " members"), ed ? btn("✎ Edit", () => commEdit(p, k, t), "small pcm-edit") : null);
    const body = o("div", { class: "pcm-list" }, L.map((m, i) => o("div", { class: "pcm-row" }, o("span", { class: "pcm-no" }, i + 1), o("div", { class: "pcm-who" }, o("b", { dir: "rtl", lang: "dv" }, noTitle(m.nameDv || m.name || "")), o("span", { dir: "rtl", lang: "dv" }, m.designationDv || m.designation || "")), o("span", { class: "pcm-tags" }, role(m), leave(m)))));
    const el = o("div", { class: "pcm-col" }, head, L.length ? body : o("p", { class: "muted small" }, "No members set."), meetLine(k, mt)); el.style.setProperty("--c", c); return el;
  };
  return o("div", { class: "card pcm" }, o("h3", {}, "Committees"), o("div", { class: "pcm-cols" }, K2.map(col)));
}
function tSummary(n, p) {
  const b = p.budgetId ? K.Kt(Z(), p.budgetId) : null, v = (Z().vendors || []).find(x => x.name === p.vendor) || {};
  const steps = [["PR raised", p.prDate || (p.prNumber ? null : null), p.prNumber], ["Iulaan", p.advertised], ["Bid opening", p.bidOpening], ["Evaluation", p.evaluation], ["Award", p.award], ["Agreement", p.agreement], ["Handover", p.handover], ["Due date", p.due], ["Completion", p.done], ["Retention end", p.retentionEnd]];
  const t = today();
  n.append(o("div", { class: "card pcc-steps-card" }, o("h3", {}, "Key dates"), o("div", { class: "pcc-steps" }, steps.map(([l, dt, extra]) => o("div", { class: "pcc-step" + (dt && dt <= t ? " done" : dt ? " next" : extra ? " done" : "") }, o("i", {}), o("b", {}, l), o("span", {}, dt ? fd(dt) : extra || "—"))))));
  const cs = (p.cases || []).map(i => Z().cases.find(c => c.id === i)).filter(Boolean);
  n.append(o("div", { class: "split stack" },
    o("div", {}, psumProject(p, "A"), psumPeriod(p, "A")),
    (() => { const V = "A", pt = payTotals(p), mn = k => (p.committees[k] || []).map(m => m.nameDv || m.name).filter(Boolean).join("، ");
      return o("div", {}, psumBox(V, "Contractor", "cons", [["Name", p.vendor], ["Contact person", v.contact], ["Phone", v.phone], ["E-mail", v.email], ["Address", v.address], ["Registration no.", v.reg]], p.vendor && v.name ? [o("a", { href: "#/vendor/" + encodeURIComponent(v.name), class: "small" }, "Open vendor →")] : []),
        psumBox(V, "Payments", "payments", [["Contract value", psMoney(p.contract)], ["Paid (net)", psMoney(pt.totalPaid)], ["Balance", psMoney(pt.balance)], ["Retention held", psMoney(pt.retentionHeld)]]),
        commView(p),
        cs.length ? card("Purchase cases", tbl(["Request", "Status"], cs.map(c => o("tr", {}, o("td", {}, o("a", { href: "#/case/" + c.id }, K.Gt(c) || "Draft #" + c.id)), o("td", {}, K.sn(c.status)))))) : null); })()));
}
function linkCase(p) {
  if (!can("projects")) return null;
  const first = c => ((c.req.items.find(x => x.particulars) || {}).particulars || ""), sel = S([["", "Choose a purchase case…"], ...Z().cases.filter(c => !(p.cases || []).includes(c.id)).map(c => [c.id, `${K.Gt(c) || "Draft #" + c.id} — ${first(c).slice(0, 50)}`])], "");
  return o("div", { class: "row", style: { marginTop: "10px", alignItems: "center" } }, o("div", { class: "grow" }, sel), btn("Link", () => save(() => { if (!sel.value) throw err("Choose a purchase case"); p.cases.push(Number(sel.value)); audit(p, "Purchase case linked"); }, "Case linked")));
}
async function eotAdd(p, fromLetter) {
  const days = N("", { min: 1 }), reason = o("textarea", { rows: 2, dir: "auto" }), ap = D(today()), ref = I(fromLetter || "", { placeholder: "Letter reference, if any" });
  const res = { ok: await form("Extension of time — " + p.ref, [["Extra days", days], ["Approved on", ap], ["Reason", reason], ["Letter ref", ref], o("p", { class: "muted small", style: { gridColumn: "1/-1" } }, `Due date now ${fd(p.due)}. The new due date is calculated from the signed due date plus all extensions.`)], { check: () => { if (!(Number(days.value) > 0)) throw err("Type the number of days"); } }) };
  if (!res.ok) return null;
  const e = { id: uid(), days: Number(days.value), reason: reason.value.trim(), approved: ap.value, letterRef: ref.value.trim() };
  save(() => { need("projects"); p.eots.push(e); recalcDue(p); audit(p, "Extension of time granted", `${e.days} days → due ${fd(p.due)}`); }, "Extension recorded — due date is now " + fd(dAdd(p.due, e.days)));
  return e;
}

// ----- Procurement plan link -----
function tPlan(n, p) {
  const L2 = (Z().plan || []).filter(x => x.projectId === p.id || x.id === p.planId);
  n.append(card("Plan line(s) for this project", L2.length ? tbl(["Plan ID", "Item", "Type", "Qty", "Quarter", "Method", "Funding", "Estimate (MVR)", "Status", ""], L2.map(x => o("tr", {}, o("td", { class: "nowrap" }, x.pid), o("td", { dir: "auto" }, o("b", {}, x.item), x.itemDv ? o("div", { dir: "rtl", lang: "dv", class: "muted small" }, x.itemDv) : null), o("td", {}, x.type), o("td", {}, [x.qty, x.uom].filter(Boolean).join(" ")), o("td", {}, x.q ? `Q${x.q} ${x.year}` : x.year), o("td", {}, x.method || ""), o("td", {}, x.funding || ""), o("td", { class: "money" }, money(x.estimate)), o("td", {}, stChip(x.status)), o("td", {}, can("projects") ? btn("Unlink", () => save(() => { x.projectId = null; p.planId === x.id && (p.planId = null); audit(p, "Plan item unlinked", x.pid); }, "Unlinked"), "small") : null)))) : o("p", { class: "muted" }, "Not linked to the procurement plan."),
    can("projects") ? (() => { const sel = S([["", "Link a plan item…"], ...(Z().plan || []).filter(x => !x.projectId).map(x => [x.id, `${x.pid} · ${x.item}`])], ""); return o("div", { class: "row", style: { marginTop: "10px", alignItems: "center" } }, o("div", { class: "grow" }, sel), btn("Link", () => save(() => { const x = (Z().plan || []).find(k => k.id === Number(sel.value)); if (!x) throw err("Choose a plan item"); x.projectId = p.id; p.planId = p.planId || x.id; x.status === "Planned" && (x.status = "In progress"); audit(p, "Plan item linked", x.pid); }, "Linked")), o("a", { class: "btn", href: "#/plan/" + ((L2[0] || {}).year || today().slice(0, 4)), style: { textDecoration: "none" } }, "Open plan")); })() : null));
}

// ----- committees, bidders -----
// One box to change a project's committee: edit / reorder / remove members, add, or reset to the standing committee.
async function commEdit(p, k, t) {
  const box = o("div", { class: "pcm-ed" });
  const run = async fn => { await fn(); draw(); };
  const draw = () => {
    const L = p.committees[k] || [];
    box.replaceChildren(
      L.length ? o("div", { class: "pcm-list" }, L.map((m, i) => o("div", { class: "pcm-row" }, o("span", { class: "pcm-no" }, i + 1), o("div", { class: "pcm-who" }, o("b", { dir: "rtl", lang: "dv" }, noTitle(m.nameDv || m.name || "")), o("span", { dir: "rtl", lang: "dv" }, m.designationDv || m.designation || "")), o("span", { class: "pcm-tags" }, /chair/i.test(m.role || "") ? o("span", { class: "pcm-role" }, "Chair") : null, m.onLeave ? o("span", { class: "pcm-leave" }, "On leave") : null),
        o("span", { class: "pcm-act" }, btn("✎", () => run(() => memberEdit(p, k, m)), "small"), i ? btn("↑", () => run(() => save(() => { L.splice(i - 1, 0, L.splice(i, 1)[0]); })), "small") : null, btn("✕", () => run(async () => { if (!(await jt("Remove " + noTitle(m.nameDv || m.name || "") + " from this project's " + t + "?", "Remove"))) return; save(() => { p.committees[k] = L.filter(x => x !== m); audit(p, t + " member removed", m.nameDv || m.name); }, "Removed"); }), "small"))))) : o("p", { class: "muted small" }, "No members yet."),
      o("div", { class: "pcm-foot" }, btn("+ Add member", () => run(() => memberEdit(p, k, null)), "small"), (STAND()[k] || []).length ? btn(L.length ? "↻ Reset to standing committee" : "Use the standing committee", () => run(async () => { if (L.length && !(await jt("Replace this project's " + t + " with the standing committee (Templates › Standing committees)?", "Replace"))) return; save(() => { p.committees[k] = copyMembers(STAND()[k]); audit(p, t + " set from the standing committee"); }, "Members set"); }), "small") : null, k === "eval" && (p.committees.bid || []).length && !L.length ? btn("Copy from Bid Committee", () => run(() => save(() => { p.committees.eval = p.committees.bid.map(m => ({ ...m, id: uid() })); }, "Copied")), "small") : null));
  };
  draw();
  await Mt("Edit " + t + " — " + (p.advertNo || p.ref || p.name || ""), box, [{ label: "Done", value: true, primary: true }]);
}
function committeeCard(p, k) {
  const L2 = p.committees[k] || [], title = k === "bid" ? "Bid Committee" : "Evaluation Committee";
  return card(title + " members", L2.length ? tbl(["#", "Name", "Designation", "Role", ""], L2.map((m, i) => o("tr", {}, o("td", {}, i + 1), o("td", {}, o("div", { dir: "auto", lang: m.nameDv ? "dv" : null }, m.nameDv || m.name), m.name && m.nameDv && m.name !== m.nameDv ? o("div", { class: "muted small" }, m.name) : null), o("td", {}, o("div", { dir: "auto", lang: m.designationDv ? "dv" : null }, m.designationDv || m.designation || ""), m.designation && m.designationDv && m.designation !== m.designationDv ? o("div", { class: "muted small" }, m.designation) : null), o("td", {}, m.role || "Member", m.onLeave ? o("span", { class: "pcc-tag leave", dir: "rtl" }, m.leaveText || "ޗުއްޓީ") : null), o("td", { class: "pcc-acts" }, can("pdocs") ? [btn("Edit", () => memberEdit(p, k, m), "small"), btn("↑", () => save(() => { if (i) { L2.splice(i - 1, 0, L2.splice(i, 1)[0]); } }), "small"), btn("Remove", () => save(() => { p.committees[k] = L2.filter(x => x !== m); audit(p, title + " member removed", m.name); }, "Removed"), "small")] : null)))) : o("p", { class: "muted" }, "No members yet. Each committee usually has 3 members; the program makes one declaration / invitation per member."),
    can("pdocs") ? o("div", { class: "row", style: { marginTop: "10px", gap: "8px" } }, btn("Add member", () => memberEdit(p, k, null)), (STAND()[k] || []).length ? btn(L2.length ? "Replace with the standing committee" : "Use the standing committee", async () => { if (L2.length && !(await jt("Replace this project's members with the standing " + title + "?", "Replace"))) return; save(() => { p.committees[k] = copyMembers(STAND()[k]); audit(p, title + " set from the standing committee"); }, "Members set"); }) : null, k === "eval" && (p.committees.bid || []).length && !L2.length ? btn("Copy from Bid Committee", () => save(() => { p.committees.eval = p.committees.bid.map(m => ({ ...m, id: uid() })); }, "Copied")) : null) : null);
}
async function memberEdit(p, k, m) {
  const x = m || {}, staff = (K.STF() || []).filter(s => s.status !== "Disabled"), pick = S([["", "Pick from Staff…"], ...staff.map(s => [s.email, s.name + (s.designation ? " — " + s.designation : "")])], ""), name = I(x.name), nameDv = DVI(x.nameDv), des = I(x.designation), desDv = DVI(x.designationDv), idc = I(x.idCard || "", { placeholder: "e.g. A123456" }), off = DVI(x.officeDv || ""), lf = leaveFields(x), role = S(["Chair", "Member", "Secretary"], x.role || ((p.committees[k] || []).length ? "Member" : "Chair"));
  pick.addEventListener("change", () => { const s = staff.find(y => y.email === pick.value); if (s) { name.value = s.name; des.value = s.designation || ""; s.nameDv && (nameDv.value = s.nameDv); } });
  if (!(await form((m ? "Edit " : "Add ") + (k === "bid" ? "Bid" : "Evaluation") + " Committee member", [m ? null : ["From staff list", pick], ["Name", name], ["Name (Dhivehi)", nameDv], ["Designation", des], ["Designation (Dhivehi)", desDv], ["ID card number", idc], ["Office (Dhivehi)", off], ["Role", role], o("div", { style: { gridColumn: "1/-1" } }, lf.el)], { top: kbToggle(), check: () => { if (!name.value.trim() && !nameDv.value.trim()) throw err("Type the name"); } }))) return;
  save(() => { need("pdocs"); const v = { name: name.value.trim() || nameDv.value.trim(), nameDv: nameDv.value.trim(), designation: des.value.trim(), designationDv: desDv.value.trim(), idCard: idc.value.trim(), officeDv: off.value.trim(), role: role.value, ...lf.read() }; if (m) Object.assign(m, v); else (p.committees[k] = p.committees[k] || []).push({ id: uid(), ...v }); audit(p, "Committee member " + (m ? "changed" : "added"), v.name); }, "Saved");
}
// Standard checklist (Jadhuvalu 1 — documents a bidder must submit). req = compulsory: missing it disqualifies the bid.
// Items that apply only in some cases (GST if registered, 6.1 document if asked, someone else submitting) are optional,
// as are the marks item (11) and the presentation items (12–15). The tax clearance report is checked before the agreement.
const BIDDOCS_STD = [
  ["ބީލަން ހުށަހަޅާ ފޯމް (ޖަދުވަލު 2)", 1, 1],
  ["ކުންފުނި/ޕާޓްނަރޝިޕް/ ކޯޕަރޭޓިވް ސޮސައިޓީ/ އަމިއްލަ ފަރުދުންގެ ވިޔަފާރީގެ ރެޖިސްޓްރީގެ ކޮޕީ", 1, 1],
  ["އަގު ހުށަހަޅާ ފޯމް / ކޯޓޭޝަން (ޖަދުވަލު 7 ގައިވާ ބައިތަކަށް ވަކިވަކިން އަގު އެނގޭގޮތަށް)", 1, 1],
  ["ހުށަހަޅާ ފަރާތުގެ ޕްރޮފައިލް (ޖަދުވަލު 3)", 1, 1],
  ["ޖީއެސްޓީ ރެޖިސްޓްރޭޝަން ސެޓްފިކެޓް ކޮޕީ (ޖީ.އެސް.ޓީއަށް ރެޖިސްޓްރީކޮށްފައިވާނަމަ)", 0, 1],
  ["ބީލަމުގައި ސޮއިކުރުމުގެ ހުއްދަ ލިޔުން (ޕަވަރ އޮފް އެޓާރނީ)", 1, 1],
  ["6.1 ވަނަ މާއްދާގައިވާ ބަޔާންކުރާ ލިޔުން ހުށަހަޅަންޖެހޭނަމަ އެލިޔުން", 0, 1],
  ["ސްޕެސިފިކޭޝަން", 1, 1],
  ["\"ބީލަން ހުށަހަޅާ ފޯމު\" ގައި ސޮއިކުރާ ފަރާތުގެ ދިވެހި ރައްޔިތެއްކަން އަންގައިދޭ ކާޑުގެ ކޮޕީ", 1, 1],
  ["ބީލަން ހުށަހަޅަން ވިޔަފާރި ވެރިފަރާތުގެ ބަދަލުގައި އެހެން ފަރާތެއް އަންނަ ނަމަ އެލިޔުން", 0, 1],
  ["މަސައްކަތާގުޅުންހުރި ތަޖްރިބާގެ ލިޔުންތައް އަދި ޖަދުވަލު 4 ފުރިހަމަކޮށް", 0, 2],
  ["ލިޔުންތައް ހުރީ މިލިސްޓުގައި ވާ ތަރުތީބުން ތަރުތީބުކުރެވިފައި", 0, 3],
  ["ޞަފްހާ ނަންބަރު ޖަހާފައި (ކިތައް ޞަފްޙާގެ ތެރެއިން ކިތައްވަނަ ޞަފްޙާކަން އެނގޭގޮތަށް)", 0, 3],
  ["ޞަފްހާތަކުގައި ހުރީ ސޮއިކޮށްފައި", 0, 3],
  ["ބީލަމުގެ ގަނޑުތައް ހުރީ ވަކިނުވާނެހެން ބައިންޑްކޮށް / ހީރަސްޖަހާފައި", 0, 3],
  ["މޯލްޑިވްސް އިންލަންޑް ރެވެނިއު އޮތޯރިޓީން ދޫކުރާ ޓެކްސް ކްލިއަރެންސް ރިޕޯޓްގެ ކޮޕީ (ދޫކުރިފަހުން 3 މަސް ހަމަނުވާ)", 0, 4]
];
const BIDDOCS = BIDDOCS_STD.map(x => x[0]), BIDDOCS_REQ = BIDDOCS_STD.filter(x => x[1]).map(x => x[0]);
// The four headings of the checklist (as in Jadhuvalu 1), each with its own colour.
const DOC_GROUPS = [[1, "ހުށަނާޅައިފިނަމަ ޑިސްކޮލިފައި ކުރެވޭނެ ލިޔުންތައް", "Missing → disqualified"], [2, "ހުށަނާޅައިފިނަމަ މާރކްސް ނުލިބޭނެ ލިޔުންތައް", "Missing → no marks"], [3, "އިރުޝާދާ އެއްގޮތަށް ހުށަހަޅަންޖެހޭ ގޮތް", "Not as instructed → bid may be cancelled"], [4, "އެއްބަސްވުމުގައި ސޮއިކުރުމުގެ ކުރިން ހުށަހަޅަންޖެހޭ ލިޔުންތައް", "Before signing the agreement"]];
const stdGroup = n => { const x = BIDDOCS_STD.find(z => docKey(z[0]) === docKey(n)); return x ? x[2] : null; };
const docGroupOf = (p, n) => (p.bidDocsGrp && p.bidDocsGrp[n]) || stdGroup(n) || 1;
// The earlier short English list, still offered under Load a checklist.
const BIDDOCS_EN = ["Bid form", "Business registration", "GST / TIN certificate", "Bid security", "Work plan / schedule", "Staff CVs", "Experience letters", "Bank statement"];
// A small Excel file built in the browser: a title, a coloured heading row, data rows, column widths
// and optional Yes/No drop-downs. Used for the bids template.
async function xlsxSimple({ sheet = "Sheet1", title = [], head = [], rows = [], widths = [], yesNo = [], rtl = false, font = "Calibri", colStyle = null, foot = [], footSpread = 1 }) {
  const Z2 = new (LIB().PizZip)(), X = s2 => String(s2 ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const col = n => { let s2 = ""; n++; while (n) { const m = (n - 1) % 26; s2 = String.fromCharCode(65 + m) + s2; n = Math.floor((n - 1) / 26); } return s2; };
  const cell = (r, c, v, st) => v === "" || v == null ? `<c r="${col(c)}${r}" s="${st}"/>` : typeof v === "number" ? `<c r="${col(c)}${r}" s="${st}"><v>${v}</v></c>` : `<c r="${col(c)}${r}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`;
  let r = 0, xml = "";
  title.forEach((t, i) => { r++; xml += `<row r="${r}">${cell(r, 0, t, i ? 2 : 1)}</row>`; });
  r++; const hr = ++r; xml += `<row r="${hr}" ht="${head.some(h => /\n/.test(h)) ? 46 : 30}" customHeight="1">${head.map((h, c) => cell(hr, c, h, 3)).join("")}</row>`;
  rows.forEach(R => { r++; xml += `<row r="${r}">${head.map((_, c) => cell(r, c, R[c], colStyle ? colStyle[c] || 4 : c === 1 ? 5 : 4)).join("")}</row>`; });
  foot.forEach(F => { r++; xml += `<row r="${r}">${(F || []).map((v, k) => cell(r, 1 + k * footSpread, v, 0)).join("")}</row>`; });
  const last = Math.max(hr + rows.length, hr + 30);
  const dv = yesNo.length ? `<dataValidations count="${yesNo.length}">${yesNo.map(c => `<dataValidation type="list" allowBlank="1" sqref="${col(c)}${hr + 1}:${col(c)}${last}"><formula1>"Yes,No"</formula1></dataValidation>`).join("")}</dataValidations>` : "";
  Z2.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`);
  Z2.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  Z2.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${X(sheet)}" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  Z2.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
  Z2.file("xl/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="4"><font><sz val="11"/><name val="${font}"/></font><font><b/><sz val="14"/><color rgb="FF0F766E"/><name val="${font}"/></font><font><sz val="10"/><color rgb="FF64748B"/><name val="${font}"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="${font}"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F766E"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right><top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="center" horizontal="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf numFmtId="2" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf></cellXfs></styleSheet>`);
  Z2.file("xl/worksheets/sheet1.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"${rtl ? ' rightToLeft="1"' : ""}><pane ySplit="${hr}" topLeftCell="A${hr + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${xml}</sheetData>${dv}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`);
  return Z2.generate({ type: "uint8array", compression: "DEFLATE" });
}
// Bids are scored with the project's evaluation criteria, so the criteria come first.
const critHas = (p, t) => critsOf(p).some(c => c.type === t);
function needCrit(p) {
  if (critsOf(p).length) return false;
  xt("Set the evaluation criteria first (e.g. Price 75%, Duration 15%, Experience 10%), then add the bids", "err");
  can("pdocs") && critEdit(p);
  return true;
}
// Bid columns for this project: always bidder and amount; the others only when a criterion uses them.
function bidFields(p) {
  const L = [["vendor", "Bidder name", 34], ["amount", "Bid amount (MVR)", 18]];
  critHas(p, "duration") && L.push(["duration", "Duration (days)", 14]);
  critHas(p, "experience") && L.push(["experience", "Experience (similar works)", 16]);
  critHas(p, "technical") && L.push(["tech", "Technical score", 14]);
  critHas(p, "financial") && L.push(["fin", "Financial score", 14]);
  critsOf(p).filter(c => c.type === "other").forEach(c => L.push(["sc:" + c.key, `${c.label} (points, out of ${c.weight})`, 16]));
  return L;
}
const bidGet = (b, k) => (k.startsWith("sc:") ? (b.scores || {})[k.slice(3)] : k === "amount" ? (b.amount == null ? null : b.amount / 100) : b[k]);
async function bidsTemplate(p, docNames) {
  if (needCrit(p)) return;
  const B = (p.bidders || []).slice().sort((a, b) => (a.rank || 99) - (b.rank || 99)), FL = bidFields(p), DN = docNames || docsOf(p);
  const RQ = reqDocsOf(p), head = [...FL.map(f => f[1]), "Responsive (Yes/No)", ...DN.map(d => RQ.includes(d) ? d + " *" : d), "Remarks"];
  const rows = B.length ? B.map(b => [...FL.map(([k]) => bidGet(b, k) ?? ""), b.responsive === false ? "No" : "Yes", ...DN.map(d => (b.docs || {})[d] ? "Yes" : "No"), b.remarks || ""]) : Array.from({ length: 10 }, () => [...FL.map(() => ""), "Yes", ...DN.map(() => "No"), ""]);
  const u8 = await xlsxSimple({ sheet: "Bids", title: [`Bids received — ${p.ref}`, (p.nameDv || p.name || "") + (p.advertNo ? "  ·  Iulaan " + p.advertNo : "") + "  ·  " + critLine(p)], head, rows, widths: [...FL.map(f => f[2]), 16, ...DN.map(() => 14), 30], yesNo: [FL.length, ...DN.map((_, i) => FL.length + 1 + i)] });
  ii(new Blob([u8], { type: MIME.xlsx }), `Bids_${safeName(p.ref)}.xlsx`);
}
// The documents checked for each bid. Each project keeps its own list (renamed, added or removed in
// the bids table); the default is the standard list.
const docsOf = p => { if (Array.isArray(p.bidDocs) && p.bidDocs.length) return p.bidDocs.slice(); const old = [...new Set((p.bidders || []).flatMap(b => Object.keys(b.docs || {})))]; return (old.length ? old : BIDDOCS).slice(); };
// Compulsory documents: a bid missing any of them is not responsive.
// A project (or round) on the standard list without its own compulsory setting uses the standard compulsory items.
const reqDocsOf = p => { const own = Array.isArray(p.bidDocs) && p.bidDocs.length; return (Array.isArray(p.bidDocsReq) && (own || p.bidDocsReq.length) ? p.bidDocsReq : own ? [] : BIDDOCS_REQ).filter(d => docsOf(p).includes(d)); };
const docsComplete = (p, docs) => reqDocsOf(p).every(d => (docs || {})[d]);
// Amounts in accounting format: 966,600.00
const fmtAcc = v => { const t = String(v ?? "").replace(/[,\s]/g, "").replace(/^(MVR|Rf\.?|ރ\.)/i, ""); if (t === "") return ""; const n = Number(t); return Number.isNaN(n) ? String(v) : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
const docKey = s2 => String(s2 || "").toLowerCase().replace(/\s+/g, " ").trim();

// Bids received for a project, as one table: existing bids are shown and can be changed, new rows
// added, typed, pasted or imported from Excel (a bidder already in the table is updated, not added
// twice). One tick-box column per document, with editable headings and tick / untick all.
// Checklist editor (saved checklists + this project's list under the four headings). Returns the new list or null.
const LISTS = () => (Z().docLists = Z().docLists || []);
const BUILTIN = () => [["Standard — Jadhuvalu 1", BIDDOCS_STD.map(([n, r, g]) => ({ name: n, req: !!r, g }))], ["Short English list", BIDDOCS_EN.map(n => ({ name: n, req: false, g: 1 }))]];
async function ckEditor(p, cur) {
  let W = cur.map(d => ({ id: d.id || uid(), name: d.name, req: !!d.req, g: d.g || 1 }));
  const savedBox = o("div", { class: "pcc-ck-saved" }), body = o("div", { class: "pcc-ck-ed" });
  const useList = items => { W = items.map(it => { const prev = W.find(d => docKey(d.name) === docKey(it.name)); return { id: prev ? prev.id : uid(), name: it.name, req: !!it.req, g: it.g || stdGroup(it.name) || 1 }; }); draw(); };
  const drawSaved = () => savedBox.replaceChildren(o("div", { class: "pcc-ck-sh" }, "Saved checklists — click one to use it"),
    ...BUILTIN().map(([nm, it]) => o("div", { class: "pcc-ck-card" }, o("div", { class: "grow" }, o("b", {}, nm), o("div", { class: "muted small" }, `${it.length} items · ${it.filter(x => x.req).length} ★ · built in`)), btn("Use", () => { useList(it); xt(nm + " loaded — Apply to use it on this project"); }, "small"))),
    ...LISTS().map((l, i) => o("div", { class: "pcc-ck-card" }, o("div", { class: "grow" }, o("b", { dir: "auto" }, l.name), o("div", { class: "muted small" }, `${l.items.length} items · ${l.items.filter(x => x.req).length} ★`)), btn("Use", () => { useList(l.items); xt(l.name + " loaded — Apply to use it on this project"); }, "small"),
      btn("✕", () => { if (!confirm(`Delete the saved checklist "${l.name}"? Projects that already use it keep their list.`)) return; save(() => { LISTS().splice(i, 1); }, "Checklist deleted"); drawSaved(); }, "small"))),
    LISTS().length ? null : o("p", { class: "muted small" }, "No checklists of your own yet — edit the list below and press Save as checklist."));
  const draw = () => body.replaceChildren(...DOC_GROUPS.map(([g, dv, en]) => { const its = W.filter(d => d.g === g);
    const add = DVI("", { dir: "auto", class: "dv", placeholder: "+ ލިޔުމެއް އިތުރުކުރައްވާ / add an item" }), go = () => { const v = add.value.trim(); if (!v) return; if (W.some(d => docKey(d.name) === docKey(v))) return xt(v + " is already in the list", "err"); W.push({ id: uid(), name: v, req: g === 1, g }); draw(); setTimeout(() => { const n = body.querySelector(`.pcc-ck-g${g} .pcc-ck-add input`); n && n.focus(); }, 0); };
    add.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } };
    return o("div", { class: "pcc-ck-grp pcc-ck-g" + g }, o("div", { class: "pcc-ck-gh" }, o("span", { class: "pcc-bk-gn" }, String(g)), o("b", { class: "dv", dir: "rtl" }, dv), o("small", {}, en + " · " + its.length)),
      ...its.map(d => { const inp = DVI(d.name, { dir: "auto", class: "dv" }); inp.oninput = () => { d.name = inp.value; };
        const star = o("button", { type: "button", class: "pcc-bk-star" + (d.req ? " on" : ""), title: d.req ? "Compulsory — click to make optional" : "Optional — click to make compulsory" }, "★"); star.onclick = () => { d.req = !d.req; draw(); };
        const mv = o("select", { title: "Move to another heading", dir: "ltr" }, DOC_GROUPS.map(([k, , e2]) => o("option", { value: k, selected: k === d.g, title: e2 }, "Heading " + k))); mv.onchange = () => { d.g = Number(mv.value); draw(); };
        const up = btn("↑", () => { const a2 = W.indexOf(d), prev = W.slice(0, a2).reverse().find(z => z.g === d.g); if (!prev) return; const b2 = W.indexOf(prev); [W[a2], W[b2]] = [W[b2], W[a2]]; draw(); }, "small");
        const x = btn("✕", () => { W = W.filter(z => z !== d); draw(); }, "small");
        return o("div", { class: "pcc-ck-row" }, star, inp, mv, up, x); }),
      o("div", { class: "pcc-ck-add" }, add, btn("Add", go, "small"))); }));
  drawSaved(); draw();
  const nm = I("", { placeholder: "Name, e.g. Works — Bid Committee" });
  const saveAs = btn("Save as checklist", () => { const n2 = nm.value.trim(); if (!n2) return xt("Type a name for the checklist", "err"); if (W.some(d => !d.name.trim())) return xt("An item has no text", "err"); const L0 = LISTS(), it = W.map(d => ({ name: d.name.trim(), req: d.req, g: d.g })), k = L0.findIndex(l => docKey(l.name) === docKey(n2)); save(() => { k >= 0 ? (L0[k].items = it) : L0.push({ name: n2, items: it }); }, k >= 0 ? "Checklist updated" : "Checklist saved"); nm.value = ""; drawSaved(); }, "small");
  const ok = await form("Edit checklist — " + p.ref, [o("div", { class: "pcc-ck-wrap", style: { gridColumn: "1/-1" } }, savedBox, o("div", {}, o("div", { class: "row", style: { gap: "8px", alignItems: "center", marginBottom: "8px", flexWrap: "wrap" } }, o("b", {}, "This project's checklist"), kbToggle(), o("span", { class: "muted small" }, "★ = compulsory · ↑ moves an item up")), body, o("div", { class: "row pcc-ck-saveas" }, nm, saveAs)))], { one: true, ok: "Apply to this project", check: () => { if (!W.length) throw err("The checklist is empty"); if (W.some(d => !d.name.trim())) throw err("An item has no text"); } });
  return ok ? W : null;
}
// Edit a project's checklist straight from the Bid evaluation tab (saved at once).
async function checklistEdit(p) {
  const req = new Set(reqDocsOf(p)), W = await ckEditor(p, docsOf(p).map(n => ({ name: n, req: req.has(n), g: docGroupOf(p, n) }))); if (!W) return;
  save(() => { need("pdocs"); p.bidDocs = W.map(d => d.name.trim()); p.bidDocsReq = W.filter(d => d.req).map(d => d.name.trim()); p.bidDocsGrp = Object.fromEntries(W.map(d => [d.name.trim(), d.g || 1]));
    let off = 0; (p.bidders || []).forEach(b => { if (b.responsive !== false && !docsComplete(p, b.docs)) { b.responsive = false; off++; } }); off && autoRank(p); audit(p, "Bid checklist changed", W.length + " items · " + W.filter(d => d.req).length + " compulsory"); }, "Checklist saved");
}
async function bidsBulk(p, opt = {}) {
  if (needCrit(p)) return;
  // Headings in Dhivehi (the document headings come from the template as written).
  const SHORT = { vendor: ["ބިޑް ހުށައެޅި ފަރާތް", "190px"], amount: ["ހުށައެޅި އަގު (ރ.)", "120px"], duration: ["މުއްދަތު (ދުވަސް)", "70px"], validity: ["މުއްދަތު", "86px"], experience: ["ތަޖުރިބާ (ލިޔުން)", "76px"], tech: ["ޓެކްނިކަލް", "64px"], fin: ["ފައިނޭންޝަލް", "64px"] };
  const COLS = bidFields(p).map(([k, l]) => { const oc = k.startsWith("sc:") ? critsOf(p).find(c => "sc:" + c.key === k) : null; return [k, SHORT[k] ? SHORT[k][0] : oc ? (oc.labelDv || oc.label) + ` (${oc.weight} އިން)` : l, SHORT[k] ? SHORT[k][1] : "90px"]; });
  const REQ0 = new Set(reqDocsOf(p));
  let DOCS = docsOf(p).map(n => ({ id: uid(), name: n, orig: n, req: REQ0.has(n), g: docGroupOf(p, n) }));
  // Responsive follows the compulsory documents: ticked only when all of them are ticked.
  const autoResp = r => { const R2 = DOCS.filter(d => d.req); if (!R2.length) return; r.resp.checked = r.manualOff ? false : R2.every(d => r.dk[d.id] && r.dk[d.id].checked); r.tr && r.tr.classList.toggle("pcc-bk-dq", !r.resp.checked); };
  const autoAll = () => rows.forEach(autoResp);
  const head = o("thead", {}), body = o("tbody", {}), rows = [];
  const renum = () => [...body.children].forEach((t, i) => { t.firstChild.textContent = String(i + 1); });
  // One tick box per document for each row; kept while the documents change so ticks are not lost.
  const ensureDk = r => DOCS.forEach(d => { const cb = r.dk[d.id] || (r.dk[d.id] = o("input", { type: "checkbox", checked: !!r.init[d.orig] || !!r.init[d.name] })); cb.onchange = () => { autoResp(r); resLbl(r); }; });
  // Each document, for each bidder: two buttons ✓ ހުށަހަޅާފައި / ✗ ނެތް (the tick box underneath keeps the value).
  const docCell = (r, d) => { ensureDk(r); const cb = r.dk[d.id];
    const y = o("button", { type: "button", class: "y" }, "✓ ހުށަހަޅާފައި"), n = o("button", { type: "button", class: "n" }, "✗ ނެތް");
    const paint = () => { y.classList.toggle("on", cb.checked); n.classList.toggle("on", !cb.checked); };
    const set = v => { if (cb.checked === v) return; cb.checked = v; cb.dispatchEvent(new Event("change")); paint(); };
    y.onclick = () => set(true); n.onclick = () => set(false); paint();
    const td = o("td", { class: "pcc-bk-c pcc-bk-yn" + (d.req ? " req" : "") + (d.req && !cb.checked ? " miss" : "") }, o("span", { class: "pcc-yn2", dir: "ltr" }, n, y), o("span", { hidden: true }, cb));
    td.__paint = paint; return td; };
  // Bid submitted: Yes / No. A registered business starts at No and turns Yes when a value is typed.
  let redrawAll = null, noFmt = false; // redrawAll: set once the table is built; noFmt: no amount formatting while the table is redrawn
  const setSub = (r, v) => { const was = r.sub; r.sub = v; if (r.subEl) { r.subEl.y.classList.toggle("on", v); r.subEl.n.classList.toggle("off", !v); } r.tr && r.tr.classList.toggle("pcc-bk-nobid", !v);
    if (redrawAll && was !== v) { const ae = document.activeElement, ss = ae && ae.selectionStart; noFmt = true; try { redrawAll(); } finally { noFmt = false; } if (ae && document.contains(ae)) { ae.dataset.keep = "1"; ae.focus(); try { ss != null && ae.setSelectionRange(ss, ss); } catch (e) {} setTimeout(() => { delete ae.dataset.keep; }, 0); } } };
  const resLbl = r => { if (!r.resEl) return; const ok = r.resp.checked; r.resEl.textContent = ok ? "Responsive" : "Not responsive"; r.resEl.className = "pcc-tag " + (ok ? "ok" : "bad"); };
  const rowEl = r => { const y = o("button", { type: "button", onclick: () => setSub(r, true) }, "Yes"), n = o("button", { type: "button", onclick: () => setSub(r, false) }, "No"); r.subEl = { y, n };
    const tr = o("tr", {}, o("td", { class: "muted small" }, ""), COLS.map(([k]) => o("td", {}, r.els[k])), o("td", { class: "pcc-bk-c" }, o("span", { class: "pcc-yn", dir: "ltr" }, y, n)), o("td", {}, regHas(p, r.els.vendor.value) ? null : (x => { x.title = "Remove this bidder (not on the registered list)"; return x; })(btn("✕", () => { r.tr.remove(); rows.splice(rows.indexOf(r), 1); renum(); step === 2 && drawDocs(); }, "small")))); r.tr = tr; setSub(r, r.sub !== false); return tr; }; // ✕ only for bidders that are not registered (added here, pasted or uploaded); registered ones use No
  const addRow = (vals = {}, b = null) => {
    const els = {}; COLS.forEach(([k, , w]) => { els[k] = k === "vendor" ? I(vals[k] || "", { readOnly: true, tabIndex: -1, class: "pcc-bk-vro", title: "Names come from the registered businesses — use + Add row for anyone else", style: { width: w } }) : k === "amount" ? (() => { const e = MI(""); e.value = fmtAcc(vals[k]); e.style.width = w; e.classList.add("pcc-acc"); e.addEventListener("blur", () => { if (!noFmt) e.value = fmtAcc(e.value); }); return e; })() : I(vals[k] ?? "", { style: { width: w }, inputmode: k === "validity" ? "text" : "decimal" }); });
    const r = { b, els, resp: o("input", { type: "checkbox", checked: vals.responsive !== false }), dk: {}, init: vals.docs || {}, remarks: vals.remarks ?? (b ? b.remarks || "" : ""), manualOff: vals.responsive === false && !!vals.dq, sub: vals.sub !== false };
    COLS.forEach(([k]) => { k !== "vendor" && els[k].addEventListener("input", () => { els[k].value.trim() && !r.sub && setSub(r, true); }); });
    r.resp.onchange = () => { r.manualOff = !r.resp.checked && DOCS.filter(d => d.req).every(d => r.dk[d.id] && r.dk[d.id].checked); r.tr && r.tr.classList.toggle("pcc-bk-dq", !r.resp.checked); };
    if (vals.alldocs) DOCS.forEach(d => { r.init[d.name] = true; });
    rows.push(r); ensureDk(r); body.append(rowEl(r)); renum(); if (vals.vendor || b) autoResp(r); return r;
  };
  const fill = (r, vals) => { COLS.forEach(([k]) => { const v = vals[k]; if (v != null && String(v).trim() !== "") r.els[k].value = k === "amount" ? fmtAcc(v) : String(v); }); vals.responsive != null && (r.resp.checked = vals.responsive); vals.remarks && (r.remarks = vals.remarks);
    DOCS.forEach(d => { const v = (vals.docs || {})[d.name]; if (v != null) (r.dk[d.id] || (r.dk[d.id] = o("input", { type: "checkbox" }))).checked = !!v; else if (vals.alldocs != null && r.dk[d.id]) r.dk[d.id].checked = !!vals.alldocs; }); };
  const findRow = name => rows.find(r => docKey(r.els.vendor.value) === docKey(name));
  // A row marked "No" (no bid submitted) is not saved as a bid.
  const noBid = r => r.sub === false;
  const dropEmpty = () => rows.filter(r => !r.b && !Object.values(r.els).some(e => e.value.trim())).forEach(r => { r.tr.remove(); rows.splice(rows.indexOf(r), 1); });
  // Add new rows or update the rows of bidders already in the table.
  const merge = list => { dropEmpty(); let up = 0, add = 0; list.forEach(v => { const r = findRow(v.vendor); if (r) { fill(r, v); v.responsive === false && v.dq && (r.manualOff = true); autoResp(r); up++; } else { addRow(v); add++; } }); renum(); redrawAll && redrawAll(); return [up, add]; };
  // Heading: tick-all boxes, and document names that can be renamed or removed.
  const tickAll = get => { const cb = o("input", { type: "checkbox", title: "Tick / untick all" }); cb.onchange = () => { rows.forEach(r => { const x = get(r); x && (x.checked = cb.checked); x && x === r.resp && (r.manualOff = false); }); autoAll(); }; return cb; };
  const drawHead = () => head.replaceChildren(o("tr", {}, o("th", {}, "#"), COLS.map(([, l]) => o("th", { class: "pcc-bk-dvh", lang: "dv", dir: "rtl" }, l)), o("th", { class: "pcc-bk-dvh", lang: "dv", dir: "rtl" }, "ބިޑް ހުށަހެޅި"), o("th", {})));
  // Step 2: the documents check — documents down, the bidders who submitted across.
  const docsPane = o("div", { class: "pcc-bulk pcc-bk2", dir: "rtl" });
  // Excel-like moving between the bid boxes (amount, days, experience …): Enter / ↓ down, ↑ up, ← / → to the
  // neighbouring bidder (at the edge of the text, or when it is all selected). Moving selects the value.
  { const grid = () => [...docsPane.querySelectorAll("tr.pcc-bk-op")].map(tr => [...tr.querySelectorAll("td.pcc-bk-c")].map(td => td.querySelector("input"))).filter(rw => rw.some(Boolean));
    const reveal = el => { const td = el.closest("td") || el, pr = docsPane.getBoundingClientRect(), r = td.getBoundingClientRect(), lab = docsPane.querySelector("td.pcc-bk-dn"), hd = docsPane.querySelector("thead"), lw = lab ? lab.getBoundingClientRect().width : 0, hh = hd ? hd.getBoundingClientRect().height : 0, vr = pr.right - lw, vl = pr.left, vt = pr.top + hh, vb = pr.top + docsPane.clientHeight; let dx = 0, dy = 0; if (r.right > vr - 8) dx = r.right - vr + 8; else if (r.left < vl + 8) dx = r.left - vl - 8; if (r.bottom > vb - 8) dy = r.bottom - vb + 8; else if (r.top < vt + 4) dy = r.top - vt - 4; if (dx || dy) docsPane.scrollBy({ left: dx, top: dy }); };
    const go2 = el => { if (!el) return false; el.focus({ preventScroll: true }); reveal(el); try { el.select(); } catch (e) {} return true; };
    docsPane.addEventListener("focusin", e => { if (e.target.matches("tr.pcc-bk-op input")) reveal(e.target); });
    docsPane.addEventListener("keydown", e => { const t = e.target; if (!(t instanceof HTMLInputElement) || !t.closest("tr.pcc-bk-op") || t.readOnly) return;
      const G = grid(), ri = G.findIndex(rw => rw.includes(t)); if (ri < 0) return; const ci = G[ri].indexOf(t);
      const all = t.selectionStart === 0 && t.selectionEnd === t.value.length, atStart = t.selectionStart === 0 && t.selectionEnd === 0, atEnd = t.selectionStart === t.value.length;
      let to = null;
      if (e.key === "ArrowDown" || (e.key === "Enter" && !e.shiftKey)) to = G[ri + 1] ? G[ri + 1][ci] : (G[0] && G[0][ci + 1]) || null; // after the last box, the next bidder's first box
      else if (e.key === "ArrowUp" || (e.key === "Enter" && e.shiftKey)) to = G[ri - 1] ? G[ri - 1][ci] : null;
      else if (e.key === "ArrowLeft" && (all || (getComputedStyle(t).direction === "rtl" ? atEnd : atStart))) to = G[ri][ci + 1] || null; // columns run right to left
      else if (e.key === "ArrowRight" && (all || (getComputedStyle(t).direction === "rtl" ? atStart : atEnd))) to = G[ri][ci - 1] || null;
      else return;
      if (to) { e.preventDefault(); go2(to); } else if (e.key === "Enter") e.preventDefault(); });
    docsPane.addEventListener("focusin", e => { const t = e.target; if (t instanceof HTMLInputElement && t.closest("tr.pcc-bk-op") && !t.readOnly) setTimeout(() => { if (document.activeElement === t && t.dataset.keep !== "1") try { t.select(); } catch (x) {} }, 0); }); }
  // Saved checklists (e.g. "Works", "Goods") that any project can load: Z().docLists = [{ name, items: [{ name, req }] }].
  const listHost = o("div", { class: "pcc-bk-listhost", style: { display: "none" } });
  const LISTS = () => (Z().docLists = Z().docLists || []);
  const loadList = items => { const old = DOCS; DOCS = items.map(it => { const prev = old.find(d => docKey(d.name) === docKey(it.name)); return prev ? { ...prev, req: !!it.req, g: it.g || stdGroup(it.name) || 1 } : { id: uid(), name: it.name, orig: it.name, req: !!it.req, g: it.g || stdGroup(it.name) || 1 }; }); rows.forEach(ensureDk); autoAll(); drawDocs(); };
  // The checklist is read-only in the table; "Edit checklist…" opens the editor with the saved checklists.
  const BUILTIN = () => [["Standard — Jadhuvalu 1", BIDDOCS_STD.map(([n, r, g]) => ({ name: n, req: !!r, g }))], ["Short English list", BIDDOCS_EN.map(n => ({ name: n, req: false, g: 1 }))]];
  const listBar = () => o("div", { class: "row pcc-bk-lists" }, o("b", { class: "small" }, "Checklist:"), o("span", { class: "pcc-bk-cur" }, `${DOCS.length} items · ${DOCS.filter(d => d.req).length} compulsory ★`),
    btn("✎ Edit checklist…", () => editList(), "small primary"), btn("Clear all ticks", () => { rows.forEach(r => { Object.values(r.dk).forEach(c => { c.checked = false; }); r.manualOff = false; }); autoAll(); drawDocs(); }, "small"));
  async function editList() {
    const W = await ckEditor(p, DOCS); if (!W) return;
    DOCS = W.map(d => ({ id: d.id, name: d.name.trim(), orig: (DOCS.find(z => z.id === d.id) || {}).orig || d.name.trim(), req: d.req, g: d.g }));
    rows.forEach(r => { ensureDk(r); r.manualOff = false; }); autoAll(); drawDocs(); xt("Checklist updated — press Save bids to keep it");
  }
  // Read-only item name in the table: ★ for compulsory, then the text.
  const nameCell = d => o("td", { class: "pcc-bk-dn" }, o("div", { class: "pcc-bk-dcell" }, o("span", { class: "pcc-bk-star ro" + (d.req ? " on" : ""), title: d.req ? "Compulsory" : "Optional" }, "★"), o("span", { class: "pcc-bk-dtxt", dir: "auto" }, d.name)));
  const drawDocs = () => {
    const B = rows.filter(r => r.els.vendor.value.trim()); B.forEach(ensureDk);
    // Unit at the end of the duration and experience boxes (design B): days, letters.
    const UNIT = { duration: "ދުވަސް", experience: "ލިޔުން" }; // the amount box stays plain
    const EN = { amount: "Bid amount (MVR)", duration: "Duration (days)", experience: "Experience (letters)", validity: "Bid validity", tech: "Technical score", fin: "Financial score" };
    const xOf = r => r.tr && r.tr.querySelector("td:last-child button");
    // Per bidder: tick (or untick) only the compulsory ★ items — the ones highlighted red.
    const allBtn = r => { const R2 = DOCS.filter(d => d.req); if (!r.sub || !R2.length) return o("span", { class: "muted small" }, "—"); const on = R2.every(d => r.dk[d.id].checked);
      const bb = btn(on ? "✓ ★ " + R2.length : "★ " + R2.length, () => { R2.forEach(d => { r.dk[d.id].checked = !on; }); r.manualOff = false; autoResp(r); drawDocs(); }, "small" + (on ? " pcc-bk-reqon" : "")); bb.title = on ? "Untick the compulsory items" : "Tick the " + R2.length + " compulsory (★) items"; return bb; };
    // One box: names on top; opening details (Submitted, amount, days …) as rows; then Select compulsory; checklist; Result.
    const openRows = B.length ? [
      o("tr", { class: "pcc-bk-op" }, o("td", { class: "pcc-bk-dn" }, o("div", { class: "pcc-bk-oplab" }, o("b", { class: "dv", dir: "rtl" }, "ބިޑް ހުށަހެޅި"), o("small", {}, "Submitted"))), B.map(r => o("td", { class: "pcc-bk-c" }, r.subEl.y.parentElement))),
      ...COLS.filter(([k]) => k !== "vendor").map(([k, l]) => o("tr", { class: "pcc-bk-op" }, o("td", { class: "pcc-bk-dn" }, o("div", { class: "pcc-bk-oplab" }, o("b", { class: "dv", dir: "rtl" }, l), EN[k] ? o("small", {}, EN[k]) : null)), B.map(r => o("td", { class: "pcc-bk-c" + (r.sub ? "" : " pcc-bk-off") }, UNIT[k] ? o("span", { class: "pcc-unit", dir: "ltr" }, r.els[k], o("span", { class: "pcc-unit-u", dir: "rtl" }, UNIT[k])) : r.els[k]))))] : [];
    const T = o("table", { class: "t" }, o("thead", {}, o("tr", {}, o("th", { class: "pcc-bk-dn" }, ""), B.length ? B.map(r => o("th", { class: "pcc-bk-bn" + (r.sub ? "" : " pcc-bk-off"), dir: "auto" }, r.els.vendor.value.trim(), xOf(r) ? o("span", { class: "pcc-bk-x" }, xOf(r)) : null)) : o("th", { class: "muted" }, "No bidders yet — add registered businesses or + Add bidder"))),
      o("tbody", {}, openRows, DOC_GROUPS.map(([g, dv, en]) => { const L = DOCS.filter(d => (d.g || 1) === g); return [
          o("tr", { class: "pcc-bk-gh pcc-g" + g }, o("td", { class: "pcc-bk-dn" }, o("div", { class: "pcc-bk-ghl" }, o("span", { class: "pcc-bk-gn" }, String(g)), o("b", { dir: "rtl", lang: "dv", class: "dv" }, dv), o("small", {}, en + " · " + L.length))), B.length ? o("td", { colspan: B.length }) : o("td", {})),
          ...L.map(d => o("tr", { class: "pcc-g" + g }, nameCell(d), B.map(r => { if (!r.sub) return o("td", { class: "pcc-bk-c pcc-bk-off" }, "—"); const td = docCell(r, d); r.dk[d.id].onchange = () => { autoResp(r); resLbl(r); td.classList.toggle("miss", d.req && !r.dk[d.id].checked); }; return td; }))),
          ]; })));
    // Select compulsory sits at the top under the bidder names (kept in view while scrolling); Result is the last row.
    { const topAll = B.length ? o("tr", { class: "pcc-bk-all" }, o("td", { class: "pcc-bk-dn" }, o("div", { class: "pcc-bk-sellab" }, o("span", {}, "Document / checklist item"), o("span", {}, o("b", { class: "pcc-req" }, "★"), " Select compulsory"))), B.map(r => o("td", { class: "pcc-bk-c" }, allBtn(r)))) : null, topRes = B.length ? o("tr", { class: "pcc-bk-res" }, o("td", { class: "pcc-bk-dn" }, "Result"), B.map(r => { if (!r.sub) return o("td", { class: "pcc-bk-c pcc-bk-off" }, o("span", { class: "pcc-tag" }, "No bid")); autoResp(r); r.resEl = o("span", {}); resLbl(r); r.resp.onchange = () => { r.manualOff = !r.resp.checked && DOCS.filter(d => d.req).every(d => r.dk[d.id] && r.dk[d.id].checked); resLbl(r); }; return o("td", { class: "pcc-bk-c" }, o("label", { class: "pcc-bk-rl", title: "Untick for other reasons (e.g. a late bid) and type the reason in Remarks" }, r.resp, " ", r.resEl)); })) : null; topAll && T.tBodies[0].insertBefore(topAll, T.tBodies[0].children[openRows.length] || null); topRes && (topRes.classList.add("pcc-bk-resbot"), T.tBodies[0].append(topRes)); }
    listHost.replaceChildren(listBar()); docsPane.replaceChildren(T);
  };
  const redraw = () => { drawHead(); body.replaceChildren(...rows.map(rowEl)); rows.forEach(ensureDk); renum(); step === 2 && drawDocs(); };
  // Existing bids first (they are updated on save), then empty rows.
  (p.bidders || []).forEach(b => addRow({ ...Object.fromEntries(COLS.map(([k]) => [k, bidGet(b, k) ?? ""])), responsive: b.responsive !== false, dq: b.responsive === false && docsComplete(p, b.docs), docs: b.docs || {}, remarks: b.remarks || "" }, b));
  // Registered businesses that have no bid yet are listed, ready for their bid details.
  const regRows = () => { let n = 0; regEligible(p).forEach(rg => { if (!findRow(rg.name)) { const r = addRow({ vendor: rg.name, sub: false }); r.reg = true; n++; } }); return n; };
  const nReg = regRows();
  // No blank rows: names are not typed in the table (use + Add row).
  drawHead(); rows.forEach(r => r.tr.classList.toggle("pcc-bk-dq", !r.resp.checked && !!(r.b || r.els.vendor.value)));
  const paste = o("textarea", { rows: 3, placeholder: "Paste rows copied from Excel here — columns in this order: " + COLS.map(c => c[1]).join(", ") });
  const usePaste = () => {
    const lines = paste.value.split(/\r?\n/).map(l => l.split("\t").map(c => c.trim())).filter(c => c[0]);
    if (!lines.length) return xt("Nothing to add — copy the rows in Excel and paste them here", "err");
    const [up, add] = merge(lines.map(c => Object.fromEntries(COLS.map(([k], i) => [k, (c[i] || "").replace(/^(MVR|Rf\.?|ރ\.)\s*/i, "")]))));
    paste.value = ""; xt(`${add} added, ${up} updated`);
  };
  // Upload an Excel sheet. Columns are found from their headings (English or Dhivehi, one or two
  // heading rows, merged headings); document columns by their names. Points columns are skipped.
  // A row marked disqualified becomes "not responsive". Bidders already in the table are updated.
  const PTS = /ޕޮއިންޓް|point|score|marks/i;
  const HDR = () => [
    ["vendor", h => /bidder|company|contractor|supplier|party|firm|name|ނަން|ފަރާތ|ކުންފުނި/i.test(h) && !/designation|signature|ސޮއި/i.test(h)],
    ["total", h => /total score|overall|grand total|މުޅި ޖުމްލަ/i.test(h)],
    ["amount", h => !PTS.test(h) && /amount|price|quoted|quotation|bid ?value|mvr|އަގު/i.test(h)],
    ["duration", h => !PTS.test(h) && /duration|days|period|މުއްދަތު|ދުވަސް/i.test(h)],
    ["validity", h => /validity|valid/i.test(h)],
    ["experience", h => !PTS.test(h) && /experience|similar|ތަޖުރިބާ/i.test(h)],
    ["tech", h => /tech/i.test(h)], ["fin", h => /financ/i.test(h)], ["responsive", h => /responsive|qualified/i.test(h)], ["alldocs", h => /all documents/i.test(h)], ["remarks", h => /remark|note|ބަޔާން/i.test(h)],
    ...COLS.filter(([k]) => k.startsWith("sc:")).map(([k, l]) => [k, h => docKey(h).startsWith(docKey(l).split(" (")[0])])];
  const isText = v => { const t = String(v ?? "").trim(); return t && !/^[-+=]?[\d.,\s%]+$/.test(t); };
  const headerAt = (R, ri) => {
    const top = R[ri] || [], sub = (R[ri + 1] || []).some(isText) && !(R[ri + 1] || []).some(v => /^\d{3,}/.test(String(v || ""))) && !(R[ri + 1] || []).some(v => /^(yes|no)$/i.test(String(v || "").trim())) ? R[ri + 1] : null, n = Math.max(top.length, sub ? sub.length : 0);
    const H = []; let parentL = "";
    for (let c = 0; c < n; c++) { const t = isText(top[c]) ? String(top[c]).trim() : ""; const parent = t || (sub && isText(sub[c]) ? (isText(top[c - 1]) ? String(top[c - 1]).trim() : parentL) : ""); t && (parentL = t); H[c] = (parent + " " + (sub && isText(sub[c]) ? String(sub[c]).trim() : "")).trim(); }
    const map = {}; HDR().forEach(([k, f]) => { const c = H.findIndex((h, ci) => h && f(h) && !Object.values(map).includes(ci)); c >= 0 && (map[k] = c); });
    return { map, H, start: ri + (sub ? 2 : 1) };
  };
  const fromExcel = async () => {
    const f = await pickFile(".xlsx"); if (!f) return;
    try {
      const book = await readBook(await toU8(f)), cands = [];
      book.forEach(sh => { let best = null; sh.rows.slice(0, 25).forEach((r, ri) => { if (!r || !r.some(isText)) return; const h = headerAt(sh.rows, ri), sc = Object.keys(h.map).length; if ("vendor" in h.map && "amount" in h.map && (!best || sc > best.sc)) best = { sh, ...h, sc }; }); best && cands.push(best); });
      if (!cands.length) throw err("Could not find the bidder name and bid amount columns. Give the columns headings such as Bidder / ނަން and Bid amount / ހުށައެޅި އަގު.");
      let best = cands[0];
      if (cands.length > 1) { const sel = S(cands.map((c, i) => [i, c.sh.name]), 0); if (!(await form("Which sheet?", [["Sheet", sel]], { ok: "Use this sheet" }))) return; best = cands[Number(sel.value)]; }
      const M = best.map, DQ = /disqualif|ޑިސްކޮލިފައި|ޑިސްކޮލިފައިކުރެވިފައި|not responsive|rejected/i;
      const data0 = best.sh.rows.slice(best.start).filter(r => r && isText(r[M.vendor]));
      // Document columns: headings whose values are Yes / No. Their names become this table's documents.
      const YN = /^(yes|no|y|n|true|false|✓|✔|✗|✘|x|☑|☐|ހުށަހަޅާފައި|ނެތް|އާނ|ނޫން)$/i, ynCols = best.H.map((h, c) => c).filter(c => best.H[c] && data0.some(r => String(r[c] ?? "").trim()) && data0.every(r => { const v = String(r[c] ?? "").trim(); return !v || YN.test(v); }));
      Object.keys(M).forEach(k => { if (!["responsive", "alldocs", "vendor"].includes(k) && ynCols.includes(M[k])) delete M[k]; });
      const docCols = ynCols.filter(c => c !== M.responsive && c !== M.alldocs && c !== M.vendor && !/responsive|qualified|all documents/i.test(best.H[c]));
      if (docCols.length) {
        const old = DOCS; DOCS = docCols.map(c => { const raw = String(best.H[c]), star = /[*★]/.test(raw), name = raw.replace(/[*★]/g, "").replace(/\s+/g, " ").trim(), prev = old.find(d => docKey(d.name) === docKey(name)); return prev ? { ...prev, name, req: star } : { id: uid(), name, orig: name, req: star }; });
        docCols.forEach((c, i) => { M["doc:" + DOCS[i].id] = c; }); redraw();
      }
      const data = best.sh.rows.slice(best.start).filter(r => r && isText(r[M.vendor]) && !/^(grand )?total|^sub ?total|^ޖުމްލަ|^ޖުމުލަ|^ނަން:|^ސޮއި/i.test(String(r[M.vendor]).trim()) && (/\d/.test(String(r[M.amount] || "")) || r.some(v => DQ.test(String(v || "")))));
      if (!data.length) throw err("No bidder rows found under the headings in sheet " + best.sh.name);
      const numv = (v, d = 2) => { const t = String(v ?? "").replace(/^(MVR|Rf\.?|ރ\.)\s*/i, "").replace(/,/g, "").trim(); return t !== "" && !Number.isNaN(Number(t)) ? String(Math.round(Number(t) * 10 ** d) / 10 ** d) : t; };
      const yes = (r, k) => k in M ? (s2 => s2 !== "" && !/^(no|n|false|0|✗|✘|x|☐|ނޫން|ނެތް)$/i.test(s2))(String(r[M[k]] ?? "").trim()) : null;
      const list = data.map(r => { const dq = r.some(v => DQ.test(String(v || ""))), vals = Object.fromEntries(COLS.map(([k]) => [k, k in M ? (k === "vendor" || k === "validity" ? String(r[M[k]] ?? "").trim() : numv(r[M[k]])) : ""]));
        "responsive" in M && String(r[M.responsive] ?? "").trim() && (vals.responsive = yes(r, "responsive")); dq && (vals.responsive = false); vals.responsive === false && (vals.dq = true);
        "alldocs" in M && (vals.alldocs = !!yes(r, "alldocs"));
        const dd = {}; DOCS.forEach(d => { const k = "doc:" + d.id; k in M && (dd[d.name] = !!yes(r, k)); }); Object.keys(dd).length && (vals.docs = dd);
        "remarks" in M && String(r[M.remarks] ?? "").trim() && (vals.remarks = String(r[M.remarks]).trim()); return vals; });
      const [up, add] = merge(list);
      xt(`Sheet "${best.sh.name}": ${add} added, ${up} updated — check them, then Save bids`);
    } catch (e) { xt(e.message, "err"); }
  };
  // Buttons under the table go in the Save / Cancel row: + Add row, and the rest in a "More" menu.
  const bkTools = (main, items) => { const list = o("div", { class: "pcc-bk-menu", hidden: true }, ...items.filter(Boolean)), more = btn("More ▾", e => { e.stopPropagation(); list.hidden = !list.hidden; }, "small");
    list.addEventListener("click", () => { list.hidden = true; }); document.addEventListener("click", e => { if (!list.hidden && !list.contains(e.target) && e.target !== more) list.hidden = true; });
    const t = o("div", { class: "pcc-bk-tools" }, main, o("span", { class: "pcc-bk-morew" }, more, list));
    setTimeout(() => { const md = t.closest(".modal"); if (!md) return; const act = md.querySelector(".modal-actions"); act && act.prepend(t);
      // The checklist bar sits in the title row, next to "Bids received — …".
      const h = md.querySelector(":scope > h3"); if (h && !h.parentElement.classList.contains("pcc-bk-head")) { const hd = o("div", { class: "pcc-bk-head" }); h.replaceWith(hd); hd.append(h, listHost); } }, 0); return t; };
  const pasteDlg = async () => { paste.value = ""; if (await form("Paste from Excel", [o("div", { style: { gridColumn: "1/-1" } }, paste)], { one: true, ok: "Add the pasted rows" })) usePaste(); };
  // A bidder who is not on the registered list: the name is asked here, then the row is read-only like the others.
  const addBidder = async () => { const nm = I("", { list: "pcc-vendors3", placeholder: "Business name" });
    if (!(await form("Add a bidder", [["Name", nm], o("p", { class: "muted small", style: { gridColumn: "1/-1" } }, "For a business that is not on the registered list. It is added to the registered businesses when you save.")], { check: () => { const v = nm.value.trim(); if (!v) throw err("Type the business name"); if (findRow(v)) throw err(v + " is already in the table"); } }))) return;
    const r = addRow({ vendor: nm.value.trim() }); setSub(r, true); renum(); step === 2 && drawDocs(); setTimeout(() => { r.els.amount && r.els.amount.focus(); }, 50); };
  // Evaluation view of what is typed in the box now (not yet saved): a read-only copy of the project with these bids.
  const viewNow = () => { const num = el => { if (!el) return null; const t = el.value.trim().replace(/,/g, ""); return t === "" || isNaN(Number(t)) ? null : Number(t); };
    const bids = rows.filter(r => r.els.vendor.value.trim() && r.sub !== false).map(r => ({ vendor: r.els.vendor.value.trim(), amount: num(r.els.amount) == null ? null : Math.round(num(r.els.amount) * 100), duration: num(r.els.duration), experience: num(r.els.experience), tech: num(r.els.tech), fin: num(r.els.fin), scores: Object.fromEntries(COLS.filter(([k]) => k.startsWith("sc:")).map(([k]) => [k.slice(3), num(r.els[k])])), responsive: r.resp.checked, remarks: r.remarks || "" }));
    if (!bids.length) return xt("No bids yet — mark who submitted and type the amounts", "err");
    const v = Object.create(p); v.bidders = bids; critApply(v);
    const R = bids.filter(b => b.responsive !== false), byScore = R.some(b => b.total != null);
    R.sort((a, b) => (byScore ? (b.total ?? -1) - (a.total ?? -1) : (a.amount ?? Infinity) - (b.amount ?? Infinity))).forEach((b, i) => { b.rank = i + 1; });
    evalView(v); };
  let step = 1, liveAt = null;
  // Bids saved from the live display: submitted ones fill their rows (Yes), the others are marked No.
  const fromLive = () => { const L = liveBack(p); if (!L) return xt("Nothing saved from the live display for " + p.ref, "err");
    const list = L.bids.filter(b => b.sub).map(b => ({ vendor: b.name, amount: b.price, duration: b.days, experience: b.docs, ...(b.dq ? { responsive: false, dq: true, remarks: b.dqr || "Disqualified" } : { responsive: true }) }));
    const [up, add] = merge(list); list.forEach(v => { const r = findRow(v.vendor); r && setSub(r, true); });
    L.bids.filter(b => !b.sub).forEach(b => { const r = findRow(b.name); r && !r.b && setSub(r, false); });
    liveAt = L.at; renum(); step === 2 && drawDocs(); xt(`Live display: ${add} added, ${up} updated — tick the documents in step ② and Save bids`); };
  const openPane = o("div", { class: "pcc-bulk", dir: "rtl" }, o("table", { class: "t", dir: "rtl" }, head, body));
  const s1 = o("button", { type: "button", class: "pcc-bk-step on" }, "① Opening — who submitted, amount, days"), s2 = o("button", { type: "button", class: "pcc-bk-step" }, "② Documents check");
  const go = n => { step = n; s1.classList.toggle("on", n === 1); s2.classList.toggle("on", n === 2); openPane.style.display = n === 1 ? "" : "none"; docsPane.style.display = n === 2 ? "" : "none"; listHost.style.display = n === 2 ? "" : "none"; if (n === 2) { autoAll(); drawDocs(); } s2.textContent = "② Documents check — " + rows.filter(r => r.sub && r.els.vendor.value.trim()).length + " bidders"; };
  s1.onclick = () => go(1); s2.onclick = () => go(2);
  const stepBar = o("div", { class: "pcc-bk-steps" }, s1, s2);
  stepBar.style.display = "none"; openPane.style.display = "none"; setTimeout(() => { go(2); redrawAll = drawDocs; opt.live && fromLive(); }, 0);
  const ok = await form((opt.title || "Bids received") + " — " + p.ref, [o("div", { style: { gridColumn: "1/-1" } },
    o("datalist", { id: "pcc-vendors3" }, K.sa().map(v => o("option", { value: v }))),
    stepBar,
    openPane,
    listHost,
    docsPane,
    bkTools(o("span", { class: "pcc-bk-tl" }, btn("+ Add bidder", () => addBidder(), "small"), critsOf(p).length ? btn("👁 View evaluation", () => viewNow(), "small") : null), [btn("Clear all bids", () => { if (!confirm("Clear the bid details of every row? Registered businesses stay (set to No); rows added by hand are removed. Nothing is saved until you press Save bids.")) return;
      rows.slice().forEach(r => { if (!r.reg && !regHas(p, r.els.vendor.value)) { r.tr.remove(); rows.splice(rows.indexOf(r), 1); return; } COLS.forEach(([k]) => { k !== "vendor" && (r.els[k].value = ""); }); Object.values(r.dk).forEach(c => { c.checked = false; }); r.remarks = ""; r.manualOff = false; r.reg = true; setSub(r, false); });
      renum(); autoAll(); step === 2 && drawDocs(); xt("Cleared — press Save bids to keep it, or Cancel to undo"); }, "small danger"), regEligible(p).length ? btn("+ Registered businesses", () => { dropEmpty(); const n = regRows(); renum(); redrawAll && redrawAll(); xt(n ? n + " added" : "All registered businesses are already listed"); }, "small") : null, btn("Download Excel template", () => { const keep = p.bidDocsReq; p.bidDocsReq = DOCS.filter(d => d.req).map(d => d.name); bidsTemplate(p, DOCS.map(d => d.name)).catch(e => xt(e.message, "err")).finally(() => { p.bidDocsReq = keep; }); }, "small"), btn("Upload Excel file…", fromExcel, "small primary"), btn("Checklist PDF", () => bidsChecklist(p), "small"), btn("Paste from Excel…", pasteDlg, "small")]),
    )], { one: true, ok: "Save bids",
    check: () => { autoAll(); const L = rows.filter(r => r.els.vendor.value.trim() && !noBid(r)); if (!L.length) throw err("Type at least one bid (registered businesses left empty are treated as not submitted)"); L.forEach(r => parseMoney(r.els.amount, r.els.vendor.value.trim() + ": bid amount")); if (rows.some(r => !r.els.vendor.value.trim() && Object.values(r.els).some(e => e.value.trim()))) throw err("A row has values but no bidder name"); if (DOCS.some(d => !d.name.trim())) throw err("A document column has no name"); const seen = new Set(); L.forEach(r => { const k = docKey(r.els.vendor.value); if (seen.has(k)) throw err(r.els.vendor.value.trim() + " is listed twice"); seen.add(k); }); } });
  if (!ok) return;
  save(() => {
    need("pdocs");
    const num = el => { if (!el) return null; const t = el.value.trim().replace(/,/g, ""); return t === "" || Number.isNaN(Number(t)) ? null : Number(t); };
    liveAt && (p.liveImportedAt = liveAt);
    p.bidDocs = DOCS.map(d => d.name.trim()); p.bidDocsReq = DOCS.filter(d => d.req).map(d => d.name.trim()); p.bidDocsGrp = Object.fromEntries(DOCS.map(d => [d.name.trim(), d.g || 1]));
    const keep = new Set(), added = [], changed = [];
    rows.filter(r => r.els.vendor.value.trim() && !noBid(r)).forEach(r => {
      const v = { vendor: r.els.vendor.value.trim(), amount: parseMoney(r.els.amount, "Bid amount"), ...(r.els.validity ? { validity: r.els.validity.value.trim() } : {}), responsive: r.resp.checked, remarks: r.remarks || "", docs: Object.fromEntries(DOCS.map(d => [d.name.trim(), !!(r.dk[d.id] && r.dk[d.id].checked)])) };
      COLS.forEach(([k]) => { if (["duration", "experience", "tech", "fin"].includes(k)) v[k] = num(r.els[k]); });
      const sc = Object.fromEntries(COLS.filter(([k]) => k.startsWith("sc:")).map(([k]) => [k.slice(3), num(r.els[k])]));
      if (r.b) { Object.assign(r.b, v, { scores: { ...(r.b.scores || {}), ...sc } }); keep.add(r.b); changed.push(v.vendor); }
      else { const nb = { id: uid(), ...v, scores: sc, total: null, rank: null }; p.bidders.push(nb); keep.add(nb); added.push(v.vendor); }
    });
    const removed = p.bidders.filter(b => !keep.has(b)); p.bidders = p.bidders.filter(b => keep.has(b));
    autoRank(p); audit(p, "Bids received updated", [added.length ? added.length + " added" : "", changed.length ? changed.length + " checked" : "", removed.length ? removed.length + " removed" : ""].filter(Boolean).join(", "));
    regAdd(p, added);
    added.forEach(n2 => { if (!(Z().vendors || []).some(y => y.name === n2)) (Z().vendors = Z().vendors || []).push({ name: n2, category: (Z().vendorCats || [])[0] || "Other", status: "Active" }); });
  }, "Bids saved");
}

// Checklist of documents submitted by each bidder, printed or saved as PDF (right to left, Dhivehi headings).
function bidsChecklist(p) {
  const D = docsOf(p), RQ = reqDocsOf(p), B = (p.bidders || []).slice().sort((a, b) => (a.rank || 99) - (b.rank || 99) || (a.responsive === false) - (b.responsive === false));
  if (!B.length) return xt("No bids recorded yet", "err");
  const E = s2 => String(s2 ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const mem = (p.committees.eval || []).filter(m => !m.onLeave), F = OFF();
  // Design 2: one navy accent, documents down the side in the 4 groups, bidders across.
  // Up to 5 bidders: A4 portrait. More: A4 landscape, 10 bidders per page (the document list repeats).
  const land = B.length > 5, PER = 10, pages = []; for (let k = 0; k < B.length; k += PER) pages.push(B.slice(k, k + PER));
  const G = DOC_GROUPS.map(([g, dv]) => [g, dv, D.filter(d => docGroupOf(p, d) === g)]).filter(x => x[2].length);
  const has = (b, d) => !!(b.docs || {})[d];
  const cell = (b, d) => has(b, d) ? '<span class="ok">✓</span>' : RQ.includes(d) ? '<span class="no">✗</span>' : '<span class="na">✗</span>';
  const table = BB => { let n = 0; const cols = BB.length + 2;
    return `<table class="ta"><colgroup><col style="width:24px"><col class="it">${BB.map(() => "<col>").join("")}</colgroup>
    <thead><tr><th>#</th><th class="l">ލިޔުން</th>${BB.map(b => `<th class="bd"><span class="bn">${B.indexOf(b) + 1}</span>${E(b.vendor)}<small dir="ltr">${b.amount == null ? "—" : E(ht(b.amount))}</small></th>`).join("")}</tr></thead><tbody>
    ${G.map(([g, dv, L]) => `<tr class="gh"><td colspan="${cols}"><span class="gn">${g}</span>${E(dv)}</td></tr>` + L.map(d => `<tr><td class="no2">${++n}</td><td class="l">${E(d)}${RQ.includes(d) ? ' <b class="st">★</b>' : ""}</td>${BB.map(b => `<td>${cell(b, d)}</td>`).join("")}</tr>`).join("")).join("")}
    </tbody><tfoot>
    <tr><td></td><td class="l">ހުށަހެޅި ލިޔުން</td>${BB.map(b => `<td><bdi dir="ltr">${D.filter(d => has(b, d)).length} / ${D.length}</bdi></td>`).join("")}</tr>
    ${RQ.length ? `<tr><td></td><td class="l">ލާޒިމް ލިޔުން ★</td>${BB.map(b => { const k = RQ.filter(d => has(b, d)).length; return `<td class="${k < RQ.length ? "rd" : ""}"><bdi dir="ltr">${k} / ${RQ.length}</bdi></td>`; }).join("")}</tr>` : ""}
    <tr><td></td><td class="l">ނަތީޖާ</td>${BB.map(b => `<td>${b.responsive === false ? '<span class="pill pr">ޑިސްކޮލިފައި</span>' : '<span class="pill pg">ޝަރުތުހަމަވޭ</span>'}</td>`).join("")}</tr>
    </tfoot></table>`; };
  const logo = "data:image/png;base64," + LOGO_PNG;
  const head = `<div class="hd"><div class="br">${logo ? `<img class="lg0" src="${logo}" alt="">` : ""}<div><div class="off">${E(F.officeDv)}</div><div class="ofs">ބިޑް އިވެލުއޭޝަން ކޮމެޓީ · ${E(F.islandDv)}، ${E(F.countryDv)}</div></div></div><div class="badge"><b>ލިޔެކިޔުންތަކުގެ ޗެކްލިސްޓް</b><span>${E(dvDate(today()))}</span></div></div><div class="rule top"><i></i><i></i><i></i></div>
  <div class="info"><div><small>މަޝްރޫޢު</small><b>${E(p.nameDv || p.name || "")}</b></div><div><small>އިޢުލާން</small><b dir="ltr">${E(p.advertNo || p.ref || "")}</b></div><div><small>ބިޑް ހުށަހެޅި</small><b>${B.length} ފަރާތް</b></div></div>`;
  const legend = `<div class="lg"><span class="ok">✓</span> ހުށަހަޅާފައި · <span class="no">✗</span> ލާޒިމް ލިޔުން ނެތް · <span class="na">✗</span> ނެތް${RQ.length ? " · ★ ލާޒިމް ލިޔުން" : ""}</div>`;
  const sig = mem.length ? `<div class="sig">${mem.map(m => `<div><b>${E(noTitle(m.nameDv || m.name || ""))}</b><span>${E(m.designationDv || m.designation || "")}</span></div>`).join("")}</div>` : "";
  const faces = [...document.styleSheets].flatMap(sh => { try { return [...sh.cssRules]; } catch (e) { return []; } }).filter(r => r.type === 5 && /Faruma|Thaana/i.test(r.style.getPropertyValue("font-family"))).map(r => r.cssText).join("\n");
  const N = "#1e3a5f";
  // Footer (same on every page): page number, teal rule, social / phone / e-mail / website.
  const ic = d => `<i class="ic"><svg viewBox="0 0 24 24" width="9" height="9">${d}</svg></i>`, W = 'fill="#fff"', SK = 'fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const IC = {
    fb: `<path ${W} d="M13.5 21v-7h2.4l.4-2.8h-2.8V9.4c0-.8.2-1.4 1.4-1.4h1.5V5.5c-.3 0-1.1-.1-2.2-.1-2.2 0-3.6 1.3-3.6 3.7v2.1H8.2V14h2.4v7z"/>`,
    x: `<path ${W} d="M4.5 4h4.3l3.6 5 4.3-5h2.1l-5.4 6.3L20 20h-4.3l-3.9-5.4L7.2 20H5.1l5.8-6.7z"/>`,
    ig: `<rect ${SK} x="4.5" y="4.5" width="15" height="15" rx="4.5"/><circle ${SK} cx="12" cy="12" r="3.5"/><circle ${W} cx="16.6" cy="7.4" r="1"/>`,
    tg: `<path ${W} d="M3.8 11.4l15.3-5.9c.7-.3 1.3.2 1.1 1.2l-2.6 12.2c-.2.9-.7 1.1-1.4.7l-3.9-2.9-1.9 1.8c-.2.2-.4.4-.8.4l.3-4 7.2-6.5c.3-.3-.1-.4-.5-.2l-8.9 5.6-3.8-1.2c-.8-.3-.8-.8.2-1.2z"/>`,
    ph: `<path ${W} d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/>`,
    ml: `<rect ${SK} x="3.5" y="5.5" width="17" height="13" rx="2"/><path ${SK} d="M4 7l8 6 8-6"/>`,
    wb: `<circle ${SK} cx="12" cy="12" r="8.5"/><path ${SK} d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.5 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.5-3.5-8.5s1-5.9 3.5-8.5z"/>`
  };
  const soc = F.social || "milandhoocouncil", phn = F.phone || "6540063", eml = F.email || "info@milandhoo.gov.mv", web = F.web || "milandhoo.gov.mv";
  const foot = `<div class="ft"><div class="pn">ޞަފްޙާ <span class="pt"></span> ގެ <span class="pi"></span></div><div class="rule"><i></i><i></i><i></i></div><div class="ct" dir="ltr">
    <span>${ic(IC.fb)}${ic(IC.x)}${ic(IC.ig)}${ic(IC.tg)}<b>${E(soc)}</b></span><span>${ic(IC.ph)}<b>${E(phn)}</b></span><span>${ic(IC.ml)}<b>${E(eml)}</b></span><span>${ic(IC.wb)}<b>${E(web)}</b></span></div></div>`;
  const html = `<!doctype html><html dir="rtl" lang="dv"><head><meta charset="utf-8"><title>Checklist ${E(p.ref)}</title><style>${faces}
  @page{size:A4 ${land ? "landscape" : "portrait"};margin:0}*{box-sizing:border-box}body{font-family:Faruma,"MV Faseyha",sans-serif;color:#1f2937;margin:0;font-size:12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .sheet{position:relative;width:${land ? "297mm" : "210mm"};height:${land ? "210mm" : "297mm"};padding:11mm 11mm 0;overflow:hidden;page-break-after:always;break-after:page}.sheet:last-child{page-break-after:auto;break-after:auto}.src{position:absolute;visibility:hidden;width:${land ? "275mm" : "188mm"}}
  .ft{position:absolute;left:11mm;right:11mm;bottom:7mm}.pn{text-align:right;font-size:11px;color:#334155;margin-bottom:5px}.pn span{font-family:Arial,sans-serif}
  .rule{display:flex;height:3px}.rule i{flex:1;background:#3fb39a}.rule i:nth-child(2){background:#8fd0b8}
  .ct{display:flex;justify-content:center;gap:34px;align-items:center;padding:7px 6px 0;font:500 11px Arial,sans-serif;color:#0b3b32}.ct span{display:flex;align-items:center;gap:3px}.ct b{font-weight:500;margin-left:4px}
  .ic{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border-radius:50%;background:#0b4f3f}
  .hd{display:flex;justify-content:space-between;align-items:center;padding-bottom:8px}.rule.top{margin-bottom:10px}.br{display:flex;align-items:center;gap:12px}.lg0{height:60px;width:auto;flex:none}.off{font-size:19px;font-weight:700;color:${N}}.ofs{font-size:11px;color:#64748b;margin-top:2px}
  .badge{background:#f1f5f9;color:${N};border-radius:8px;padding:7px 14px;text-align:center}.badge b{display:block;font-size:13.5px}.badge span{font-size:11px}
  .info{display:grid;grid-template-columns:2fr 1.3fr .8fr;gap:7px;margin-bottom:12px}.info div{background:#f8fafc;border-radius:7px;padding:6px 10px}.info small{display:block;color:#64748b;font-size:10px}.info b{font-size:12.5px}
  .ta{width:100%;border-collapse:collapse;table-layout:fixed;border-top:2px solid ${N}}.ta col.it{width:${land ? "31%" : "40%"}}
  .ta th{color:${N};font-weight:700;padding:7px 4px;border-bottom:1px solid #cbd5e1;vertical-align:bottom;font-size:${land ? "11px" : "12px"};line-height:1.35}.ta th.l{text-align:right}.ta th small{display:block;font:600 10px Arial,sans-serif;color:#475569;margin-top:2px}
  .bn{display:inline-block;width:17px;height:17px;line-height:17px;border-radius:50%;background:${N};color:#fff;font:700 10px Arial,sans-serif;text-align:center;margin-left:4px;vertical-align:middle}
  .ta td{padding:${land ? "4px 3px" : "5px 4px"};border-bottom:1px solid #eef2f6;text-align:center}.ta td.l{text-align:right}td.no2{color:#94a3b8;font:600 10px Arial,sans-serif}.st{color:${N}}
  .gh td{text-align:right!important;color:${N};font-weight:700;padding-top:10px!important;border-bottom:1px solid ${N}!important}.gn{display:inline-block;width:18px;height:18px;line-height:18px;border-radius:50%;background:${N};color:#fff;font:700 10px Arial,sans-serif;text-align:center;margin-left:6px}
  .ok,.no{display:inline-block;width:18px;height:18px;line-height:18px;border-radius:50%;font-weight:800;font-size:11px;text-align:center}.ok{background:#e8eef6;color:${N}}.no{background:#fdecec;color:#b91c1c}.na{color:#cbd5e1;font-weight:700}
  tfoot td{background:#f8fafc;padding:6px 4px!important;border-bottom:1px solid #eef2f6}tfoot tr:first-child td{border-top:2px solid ${N}}.rd{color:#b91c1c;font-weight:700}
  .pill{display:inline-block;border-radius:999px;padding:2px 9px;font-size:10.5px;font-weight:700}.pg2,.pill.pg{background:${N};color:#fff}.pill.pr{color:#b91c1c;border:1px solid #b91c1c}
  .lg{margin-top:7px;font-size:10.5px;color:#64748b}.lg .ok,.lg .no{width:15px;height:15px;line-height:15px;font-size:9px}
  .sig{display:flex;gap:24px;margin-top:26px}.sig div{flex:1;border-top:1px dashed #94a3b8;padding-top:6px;text-align:center}.sig b{display:block;font-size:12.5px}.sig span{color:#64748b;font-size:10.5px}
  tr{page-break-inside:avoid}</style></head><body>
  ${pages.map(BB => `<div class="src">${head}${table(BB)}${legend}${sig}</div>`).join("")}<template id="ft">${foot}</template><script>
  // Lay the content out on fixed A4 pages so each page gets the footer and "page N of M".
  (function(){ var land=${land ? "true" : "false"};
  function paginate(){ var d=document, mm=96/25.4, H=(land?210:297)*mm, avail=H-11*mm-30*mm, ftT=d.getElementById("ft");
    function newPage(){ var pg=d.createElement("div"); pg.className="sheet"; var c=d.createElement("div"); pg.appendChild(c); pg.appendChild(ftT.content.cloneNode(true)); d.body.appendChild(pg); return c; }
    function over(c){ return c.scrollHeight>avail; }
    [].slice.call(d.querySelectorAll(".src")).forEach(function(src){
      var T=src.querySelector("table"), thead=T.tHead, tfoot=T.tFoot, cg=T.querySelector("colgroup"), rows=[].slice.call(T.tBodies[0].rows);
      var top=[].slice.call(src.children).filter(function(x){return x.classList.contains("hd")||x.classList.contains("info")||x.classList.contains("rule")}), rest=[].slice.call(src.children).filter(function(x){return x!==T&&top.indexOf(x)<0});
      function mkT(){ var t=T.cloneNode(false); t.appendChild(cg.cloneNode(true)); t.appendChild(thead.cloneNode(true)); t.appendChild(d.createElement("tbody")); return t; }
      var c=newPage(); top.forEach(function(x){c.appendChild(x.cloneNode(true))}); var t=mkT(); c.appendChild(t);
      rows.forEach(function(r){ t.tBodies[0].appendChild(r); if(over(c)&&t.tBodies[0].rows.length>1){ r.remove(); var carry=[r], prev=t.tBodies[0].lastElementChild; if(prev&&prev.classList.contains("gh")){prev.remove();carry.unshift(prev)} c=newPage(); t=mkT(); c.appendChild(t); carry.forEach(function(x){t.tBodies[0].appendChild(x)}); } });
      t.appendChild(tfoot); rest.forEach(function(x){c.appendChild(x)});
      if(over(c)){ tfoot.remove(); rest.forEach(function(x){x.remove()}); c=newPage(); t=mkT(); t.tBodies[0].remove(); t.appendChild(tfoot); c.appendChild(t); rest.forEach(function(x){c.appendChild(x)}); }
      src.remove(); });
    var P=[].slice.call(d.querySelectorAll(".sheet")); P.forEach(function(pg,i){ pg.querySelector(".pt").textContent=P.length; pg.querySelector(".pi").textContent=i+1; }); }
  var F=document.fonts; (F?Promise.all([F.load("400 13px Faruma","ހ"),F.load("700 13px Faruma","ހ")]).catch(function(){}).then(function(){return F.ready}):Promise.resolve()).then(function(){ setTimeout(function(){ try{paginate()}catch(e){console.error(e)} window.__ready=true; },120); });
  })();
  <\/script>
  </body></html>`;
  const f = o("iframe", { style: { position: "fixed", left: "-20000px", top: "0", width: "1200px", height: "900px", border: "0", visibility: "hidden" } }); document.body.append(f);
  f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
  // The browser names the saved PDF after the page title: use "CheckList <procurement number>" while printing.
  const fname = ("CheckList " + (p.ref || p.advertNo || "")).trim().replace(/[\\/:*?"<>|]+/g, "-");
  const go = () => { const t0 = document.title; document.title = fname; try { f.contentDocument.title = fname; } catch (e) {}
    const back = () => { document.title = t0; window.removeEventListener("afterprint", back); }; window.addEventListener("afterprint", back); f.contentWindow.addEventListener("afterprint", back);
    try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { xt(e.message, "err"); } setTimeout(back, 120000); setTimeout(() => f.remove(), 60000); };
  let tries = 0; const wait = () => (f.contentWindow && f.contentWindow.__ready) || ++tries > 60 ? go() : setTimeout(wait, 100); setTimeout(wait, 100);
  xt("Choose “Save as PDF” in the print window to download the checklist");
}
// "Documents submitted" in the bid box (design A): summary bar, then the four headings with ✓ ހުށަހަޅާފައި / ✗ ނެތް per item.
// docs: [[name, checkbox], …]; resp: the Responsive select, set from the compulsory items.
function docsPanel(p, docs, resp) {
  const REQ = reqDocsOf(p), isReq = d => REQ.includes(d);
  const cnt = o("span", { class: "pcc-dp-cnt" }), chip = o("span", { class: "pcc-dp-chip" }), rtag = o("span", { class: "pcc-dp-res" }), heads = {};
  const sync = () => { const done = docs.filter(([, c]) => c.checked).length, rq = docs.filter(([d]) => isReq(d)), rqd = rq.filter(([, c]) => c.checked).length;
    cnt.textContent = `${done} of ${docs.length} ticked`; chip.textContent = rq.length ? `★ ${rqd} / ${rq.length} compulsory${rqd === rq.length ? " ✓" : ""}` : "No compulsory items"; chip.classList.toggle("bad", rqd < rq.length);
    const ok = resp.value === "yes"; rtag.textContent = ok ? "Responsive" : "Not responsive"; rtag.classList.toggle("bad", !ok);
    Object.entries(heads).forEach(([g, el]) => { const L = docs.filter(([d]) => docGroupOf(p, d) === Number(g)); el.textContent = `${L.filter(([, c]) => c.checked).length}/${L.length}`; }); };
  const auto = () => { if (REQ.length) resp.value = docs.filter(([d]) => isReq(d)).every(([, c]) => c.checked) ? "yes" : "no"; sync(); };
  resp.addEventListener("change", sync);
  const row = ([d, c]) => { const y = o("button", { type: "button", class: "y" }, "✓ ހުށަހަޅާފައި"), n = o("button", { type: "button", class: "n" }, "✗ ނެތް");
    const paint = () => { y.classList.toggle("on", c.checked); n.classList.toggle("on", !c.checked); };
    y.onclick = () => { c.checked = true; paint(); auto(); }; n.onclick = () => { c.checked = false; paint(); auto(); }; c.__paint = paint; paint();
    return o("div", { class: "pcc-dp-row" }, o("span", { class: "pcc-dp-t", dir: "auto" }, d, isReq(d) ? o("b", { class: "pcc-req" }, " ★") : null), o("span", { class: "pcc-yn2", dir: "ltr" }, n, y), o("span", { hidden: true }, c)); };
  const selReq = btn("★ Select compulsory", () => { docs.forEach(([d, c]) => { if (isReq(d)) { c.checked = true; c.__paint && c.__paint(); } }); auto(); }, "small");
  const box = o("div", { class: "pcc-dp", style: { gridColumn: "1/-1" } },
    o("div", { class: "pcc-dp-sum" }, o("div", {}, o("b", {}, "Documents submitted"), " ", cnt), o("div", { class: "pcc-dp-sr" }, REQ.length ? chip : null, rtag, REQ.length ? selReq : null)),
    ...DOC_GROUPS.map(([g, dv, en]) => { const L = docs.filter(([d]) => docGroupOf(p, d) === g); if (!L.length) return null; heads[g] = o("span", {});
      return o("div", { class: "pcc-dp-grp pcc-ck-g" + g }, o("div", { class: "pcc-ck-gh" }, o("span", { class: "pcc-bk-gn" }, String(g)), o("b", { class: "dv", dir: "rtl" }, dv), o("small", {}, en, " · ", heads[g])), ...L.map(row)); }));
  sync(); return box;
}
async function bidderEdit(p, b) {
  if (!b && needCrit(p)) return;
  const x = b || {}, ven = I(x.vendor, { list: "pcc-vendors2" }), amt = MI(x.amount), val = I(x.validity, { placeholder: "e.g. 90 days" }), dur = N(x.duration, { min: 0 }), exper = N(x.experience, { min: 0, placeholder: "e.g. 3" }), tech = N(x.tech, { step: .01 }), fin = N(x.fin, { step: .01 }), tot = N(x.total, { step: .01, placeholder: "auto: technical + financial" }), rank = N(x.rank, { min: 1, placeholder: "auto" }), resp = S([["yes", "Responsive"], ["no", "Not responsive"]], x.responsive === false ? "no" : "yes"), rem = o("textarea", { rows: 2, dir: "auto" }), docs = docsOf(p).map(d => [d, o("input", { type: "checkbox", checked: !!(x.docs || {})[d] })]);
  rem.value = x.remarks || "";
  const oth = critsOf(p).filter(c => c.type === "other").map(c => [c, N((x.scores || {})[c.key], { step: .01, min: 0, max: c.weight, placeholder: "out of " + c.weight })]);
  const full = !critsOf(p).length, has = t => full || critHas(p, t);
  if (!(await form(b ? "Edit bid" : "Add bid", [o("datalist", { id: "pcc-vendors2" }, K.sa().map(v => o("option", { value: v }))), ["Bidder", ven], ["Bid amount (MVR)", amt], has("duration") ? ["Duration offered (days)", dur] : null, has("experience") ? ["Experience (number of similar-work documents)", exper] : null, has("technical") ? [full ? "Technical score" : `Technical (points, out of ${critsOf(p).find(c => c.type === "technical").weight})`, tech] : null, has("financial") ? [full ? "Financial score" : `Financial (points, out of ${critsOf(p).find(c => c.type === "financial").weight})`, fin] : null, ...oth.map(([c, el]) => [`${c.label} (points, out of ${c.weight})`, el]), full ? ["Total score", tot] : null, full ? ["Rank", rank] : null, ["Responsive", resp], ["Remarks", rem], docsPanel(p, docs, resp)], { check: () => { if (!ven.value.trim()) throw err("Type the bidder"); parseMoney(amt, "Bid amount"); } }))) return;
  save(() => {
    need("pdocs");
    const nn = el => (el.value === "" ? null : Number(el.value)), v = { vendor: ven.value.trim(), amount: parseMoney(amt, "Bid amount"), validity: val.value.trim(), duration: nn(dur), experience: nn(exper), tech: nn(tech), fin: nn(fin), total: nn(tot), rank: nn(rank), responsive: resp.value === "yes", remarks: rem.value.trim(), docs: Object.fromEntries(docs.map(([d, c]) => [d, c.checked])) };
    if (v.total == null && v.tech != null && v.fin != null) v.total = Math.round((v.tech + v.fin) * 100) / 100;
    if (oth.length) v.scores = Object.assign({}, x.scores || {}, Object.fromEntries(oth.map(([c, el]) => [c.key, el.value === "" ? null : Number(el.value)])));
    if (b) Object.assign(b, v); else p.bidders.push({ id: uid(), ...v });
    autoRank(p); audit(p, "Bid " + (b ? "changed" : "recorded"), v.vendor);
    if (!(Z().vendors || []).some(y => y.name === v.vendor)) (Z().vendors = Z().vendors || []).push({ name: v.vendor, category: (Z().vendorCats || [])[0] || "Other", status: "Active" });
  }, "Bid saved");
}
function autoRank(p) {
  critApply(p);
  const R = p.bidders.filter(b => b.responsive !== false), byScore = R.some(b => b.total != null);
  const manual = p.bidders.some(b => b.rankManual);
  if (manual) return;
  R.slice().sort((a, b) => (byScore ? (b.total ?? -1) - (a.total ?? -1) : (a.amount ?? Infinity) - (b.amount ?? Infinity))).forEach((b, i) => { b.rank = i + 1; });
  p.bidders.filter(b => b.responsive === false).forEach(b => { b.rank = null; });
  awardSync(p);
}
function tBid(n, p) {
  n.append(packCard(p, "bid"), meetingsCard(p, "bid"), committeeCard(p, "bid"), docsCard(p, ["Bid Committee"], "Bid Committee documents"));
}
// Bid evaluation: the project's evaluation criteria, then the bids received with their points.
function tEval(n, p) {
  const sel = roundSel(p);
  if (sel) { const v = roundView(p, sel); n.append(...[roundPills(p), roundInfo(v, sel), critCard(v), overBudgetCard(v), regCard(v), bidsCard(v)].filter(Boolean)); return; }
  n.append(...[roundPills(p), retenderBanner(p), readvertCard(p), critCard(p), overBudgetCard(p), liveBackCard(p), regCard(p), bidsCard(p), roundsCard(p)].filter(Boolean));
}
// Bids received (used by the evaluation templates through {#bidders}); shown on the Bid evaluation tab.
function bidsCard(p) {
  const ED = can("pdocs") && !p.__ro; // previous rounds are shown read-only
  const B = p.bidders.slice().sort((a, b) => (a.rank || 99) - (b.rank || 99));
  const C = critsOf(p), crit = C.length > 0;
  const showDq = p.showDqPoints !== false, sh = new Map((p.bidders || []).filter(b => b.responsive === false).map(b => [b, critShadow(p, b)]));
  const critCells = b => C.map(c => { const dq = b.responsive === false, pt = dq ? (showDq ? sh.get(b).pts[c.key] : undefined) : (b.points || {})[c.key], v = critValue(b, c), T = critType(c.type); return o("td", { class: "pcc-pt" + (dq ? " dq" : "") }, pt === undefined ? "—" : o("b", {}, pt == null ? "—" : Number(pt).toFixed(2)), T[3] !== "manual" && v != null ? o("div", { class: "muted small" }, c.type === "price" ? ht(v * 100) : c.type === "duration" ? v + " days" : v + " docs") : null); });
  return card("Bids received", B.length ? tbl(["Rank", "Bidder", ...(crit ? [] : ["Bid (MVR)", "Duration"]), ...(crit ? C.map(c => `${c.label || critType(c.type)[1]} ${c.weight}%`) : ["Technical", "Financial"]), "Total", "Documents", "Responsive", ""], B.map(b => o("tr", { class: b.awarded ? "pcc-win" : "" }, o("td", {}, b.rank ?? "—"), o("td", { dir: "auto", style: { minWidth: "190px" } }, o("b", {}, b.vendor), b.awarded ? o("span", { class: "pcc-tag win" }, "Awarded") : null, b.remarks ? o("div", { class: "muted small" }, b.remarks) : null), ...(crit ? [] : [o("td", { class: "money" }, money(b.amount)), o("td", {}, b.duration ? b.duration + " d" : "")]), ...(crit ? critCells(b) : [o("td", {}, b.tech ?? ""), o("td", {}, b.fin ?? "")]), o("td", { class: b.responsive === false ? "pcc-pt dq" : "" }, b.responsive === false ? (crit && showDq && sh.get(b).total != null ? [o("b", {}, Number(sh.get(b).total).toFixed(2)), o("div", { class: "small" }, "not ranked")] : "") : o("b", {}, b.total == null ? "" : Number(b.total).toFixed(2))), o("td", { class: "small" }, docsOf(p).filter(d => (b.docs || {})[d]).length + "/" + docsOf(p).length), o("td", {}, b.responsive === false ? "No" : "Yes"), o("td", { class: "pcc-acts" }, ED ? [btn("Edit", () => bidderEdit(p, b), "small"), b.awarded || b.responsive === false ? null : btn("Award", () => award(p, b), "small primary"), btn("Remove", async () => { (await jt("Remove this bid?", "Remove")) && save(() => { p.bidders = p.bidders.filter(x => x !== b); autoRank(p); audit(p, "Bid removed", b.vendor); }, "Removed"); }, "small")] : null)))) : o("p", { class: "muted" }, "No bids recorded yet."), !crit ? o("div", { class: "pcc-crit-need" }, "Set the evaluation criteria above before adding bids — the bids are scored with them.", ED ? btn("Set criteria", () => critEdit(p), "small primary") : null) : ED ? o("div", { class: "row" }, btn("Add bid", () => bidderEdit(p, null)), btn(B.length ? "Bids table (add / update)" : "Add several bids", () => bidsBulk(p), "primary"), (b2 => { b2.title = "Change the documents checklist for this project"; return b2; })(btn(`✎ Checklist (${docsOf(p).length} · ${reqDocsOf(p).length} ★)`, () => checklistEdit(p))), B.length ? btn("Checklist PDF", () => bidsChecklist(p)) : null, B.length ? btn("Clear bids", async () => { if (!(await jt(`Remove all ${B.length} bids of this round? Registered businesses, criteria and the checklist stay.` + (p.vendor && p.awardSrc ? " The award filled from these bids is cleared too." : ""), "Clear bids"))) return; save(() => { need("pdocs"); const n = p.bidders.length, auto = p.awardSrc || {}; p.bidders = []; if (p.awardSrc) { String(p.vendor ?? "") === String(auto.vendor ?? "") && (p.vendor = ""); String(p.contract ?? "") === String(auto.amount ?? "") && (p.contract = null); String(p.duration ?? "") === String(auto.duration ?? "") && (p.duration = null); delete p.awardSrc; } audit(p, "Bids cleared", n + " bids removed"); }, "Bids cleared"); }, "danger") : null) : null, !p.__ro && p.awardSrc && p.vendor ? o("div", { class: "pcc-award-note" }, "Contractor, contract value and duration on the project: ", o("b", { dir: "auto" }, p.vendor), " · ", money(p.contract), p.duration ? ` · ${p.duration} days` : "", o("span", { class: "muted small" }, ` — filled from the ${p.awardSrc.from === "awarded" ? "awarded bid" : "highest scorer"}`)) : null,
    crit && sh.size && !p.__ro ? o("label", { class: "pcc-chk", style: { marginTop: "8px" } }, o("input", { type: "checkbox", checked: showDq, onchange: e => save(() => { p.showDqPoints = e.target.checked; }, e.target.checked ? "Showing points for not-responsive bids" : "Hiding points for not-responsive bids") }), " Show points for not-responsive bids (grey, for comparison — they are not ranked)") : null,
    o("p", { class: "muted small" }, crit ? "Points are worked out from the evaluation criteria above; the highest total ranks first. Not-responsive bids are not ranked; their grey points show what they would get if they were responsive." : "Rank is worked out from the total score (highest first) or, without scores, the lowest responsive bid."));
}
async function award(p, b) {
  if (!(await jt(`Award ${p.ref} to ${b.vendor} for ${mvr(b.amount)}? The contractor and contract value are set from this bid.`, "Award"))) return;
  save(() => { need("pdocs"); p.bidders.forEach(x => { x.awarded = x === b; }); p.vendor = b.vendor; p.contract = b.amount; b.duration != null && (p.duration = b.duration); p.awardSrc = { id: b.id, vendor: b.vendor, amount: b.amount, duration: b.duration, from: "awarded" }; p.award = p.award || today(); ["Planned", "Iulaan", "Advertised", "Under evaluation"].includes(p.status) && (p.status = "Awarded"); recalcDue(p); audit(p, "Awarded", `${b.vendor} · ${mvr(b.amount)}`); }, "Awarded to " + b.vendor);
}
// Generated documents of some groups, newest version first, older versions folded.
function docsCard(p, groups, title, codes) {
  const L2 = Z().pdocs.filter(d => d.projectId === p.id && (codes ? codes.includes(d.code) : groups.includes(d.group))).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  if (!L2.length) return card(title, o("p", { class: "muted" }, "Nothing generated yet."));
  const latest = new Map(); L2.forEach(d => { const k = d.code + "|" + (d.key || ""); latest.has(k) || latest.set(k, d); });
  const cur = [...latest.values()], old = L2.filter(d => !cur.includes(d));
  return card(title, docTable(cur.map(d => ({ kind: "gen", d, p })), false), old.length ? o("details", { class: "pcc-old" }, o("summary", {}, `${old.length} older version${old.length === 1 ? "" : "s"}`), docTable(old.map(d => ({ kind: "gen", d, p })), false)) : null);
}

// ----- Edit-project layout: numbered sections, label left / box right, two per line -----
// Read-only view of the project's Bid / Evaluation Committee meeting, as recorded in the register.
function meetView(p, k) {
  const L0 = k === "bid" ? "Bid Committee" : "Evaluation Committee", pre = k === "eval" ? "evalMeeting" : "bidMeeting";
  const L2 = p ? MEETS().filter(m => m.kind === k && mItems(m).some(it => it.projectId === p.id)).sort((a, b) => String(b.date).localeCompare(String(a.date))) : [];
  const box = o("div", { class: "pcc-mv" });
  const line = (m, it) => o("div", { class: "pcc-mv-row" }, o("b", {}, m.ref || "—"), it ? mChip(k, it.type) : null, o("span", {}, fd(m.date)), (m.start || m.time) ? o("span", { class: "muted" }, (m.start || m.time) + (m.end ? " – " + m.end : "")) : null, m.id && can("pdocs") ? btn("Open meeting", () => meetingEdit(m, k), "small") : null);
  if (L2.length) L2.forEach(m => box.append(line(m, mItems(m).find(it => it.projectId === p.id))));
  else if (p && p[pre + "No"]) box.append(line({ ref: p[pre + "No"], date: p[pre + "Date"], start: p[pre + "Start"] || p[pre + "Time"], end: p[pre + "End"] }), o("div", { class: "muted small" }, "Typed on the project before the register — add it to the register from Committee meetings."));
  else box.append(o("div", { class: "muted small" }, p ? "No " + L0 + " meeting recorded yet. " : "Save the project first, then record its meetings. "), p && can("pdocs") ? btn("New " + L0 + " meeting", () => meetingEdit(null, k, p), "small") : null);
  return { label: L0, el: box, w: 12 };
}
function peditLayout(secs) {
  const top = o("div", { class: "pcc-pe-top" }, o("span", { class: "muted small" }, "Changes are saved when you press Save."), o("span", { class: "grow" }), kbToggle());
  return o("div", { class: "pcc-pe pcc-pe-sheet" }, top, secs.map((s2, i) => o("section", { class: "pcc-pe-ssec" }, o("div", { class: "pcc-pe-sh" }, o("span", { class: "pcc-pe-num" }, String(i + 1)), s2.t), s2.hint ? o("p", { class: "pcc-pe-hint" }, s2.hint) : null,
    o("div", { class: "pcc-pe-rows" }, s2.fields.map(x => x.sub ? o("div", { class: "pcc-pe-sub" }, x.sub) : o("div", { class: "pcc-pe-row" + (x.w === 12 ? " full" : "") }, o("label", {}, x.label), o("div", {}, x.el, x.hint ? o("div", { class: "pcc-pe-hint" }, x.hint) : null)))))));
}
