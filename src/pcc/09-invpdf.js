// Bid Committee invitation as a PDF, in the council's own layout (one letter to all members): letterhead,
// meeting number, salutation, the invitation paragraph (standard wording, editable per meeting), dates,
// signature of the head of office, then the list of members with columns to sign when invited and when present.
function bcInvDefault(m) {
  const IT = mItems(m), P = IT.map(it => prj(it.projectId)).filter(Boolean), when = `${dvYMD(m.date)} ވަނަ ދުވަހު ${m.time || m.start || ""} އަށް`;
  if (P.length === 1) { const p = P[0];
    return `${p.nameDv || p.name || ""} ކުރެވުނު ނަންބަރު އިޢުލާން: ${p.advertNo || ""}${p.advertised ? " (" + Xt(p.advertised) + ")" : ""} (ބިޑުހުށަހެޅުމުގެ ދަޢުވަތު) އާއި ގުޅިގެން ހުށަހަޅާފައިވާ ބިޑްތައް އިވެލުއޭޓް ކޮށްދިނުމަށް، ${when} މިއިދާރާއަށް ޙާޟިރުވެދެއްވުން އެދެމެވެ.`; }
  return `ތިރީގައިވާ މަސައްކަތްތަކާ ގުޅޭ ކަންކަމުގައި މަޝްވަރާކުރުމަށް، ${when} މިއިދާރާއަށް ޙާޟިރުވެދެއްވުން އެދެމެވެ.`;
}
// Invitation date: today when made before the meeting, else the day before the meeting (as in meetingData).
const bcInvDate = m => m.invDate || (isISO(m.date) && today() < m.date ? today() : dAdd(m.date, -1));
async function bcInvPdf(m, view = true) {
  const F = OFF(), E = pdfEsc, N = PDF_NAVY, IT = mItems(m), mem = memOnly(m.members);
  if (!IT.length) return xt("Add the projects of this meeting first", "err");
  let lh = "data:image/png;base64," + LETTERHEAD_PNG;
  if (F.letterhead) { try { lh = await u8DataUrl(await fget(F.letterhead), "image/png"); } catch (e) {} }
  const text = m.invText || bcInvDefault(m), d = bcInvDate(m);
  const projT = IT.length > 1 ? `<table class="pj"><thead><tr><th style="width:26px">#</th><th>މަސައްކަތް</th><th style="width:190px">އިޢުލާން</th></tr></thead><tbody>${IT.map((it, i) => { const p = prj(it.projectId) || {}; return `<tr><td class="n">${i + 1}</td><td>${E(p.nameDv || p.name || "")}</td><td><span dir="ltr">${E(p.advertNo || p.ref || "")}</span></td></tr>`; }).join("")}</tbody></table>` : "";
  const rows = (mem.length ? mem : [{}, {}, {}]).map((x, i) => `<tr><td class="n">${i + 1}</td><td>${E(x.nameDv || x.name ? withTitle(x) : "")}</td><td>${E(x.designationDv || x.designation || "")}</td><td></td>${x.onLeave ? `<td colspan="2" class="lv">${E(x.leaveText || LEAVE_TEXTS[0])}</td><td colspan="2" class="lv">${E(x.leaveText || LEAVE_TEXTS[0])}</td>` : "<td></td><td></td><td></td><td></td>"}</tr>`).join("");
  const body = `<div class="lh first"><img src="${lh}" alt=""></div>
  <div class="no"><span>ނަމްބަރު:</span> <b dir="ltr">${E(m.ref || "")}</b></div>
  <div class="to">ބިޑް ކޮމެޓީގެ މެންބަރުންނަށް.</div>
  <p class="sal">ވެދުންސަލާމަށްފަހު ދަންނަވަމެވެ.</p>
  <div class="tx" data-ed="inv">${richOr(text, t => E(t).replace(/\(?[A-Za-z0-9][A-Za-z0-9()\/.\-·:,]*[A-Za-z0-9)]|\d/g, x => `<bdi dir="ltr">${x}</bdi>`))}</div>${projT}
  <p class="cl">އިޙްތިރާމް ޤަބޫލުކުރެއްވުން އެދެމެވެ.</p>
  <div class="dt"><div>${E(hijri(d))}</div><div>${E(dvDate(d))}</div></div>
  <div class="sg"><div class="kh">ޚާދިމްކުމް</div><div class="sp"></div><b data-ed="invsg">${E(m.invSigner || F.headName || "")}</b><span data-ed="invst">${E(m.invSignerTitle || F.headTitleDv || "")}</span></div>
  <table class="at split"><thead><tr><th rowspan="2" style="width:24px">#</th><th rowspan="2">ނަން</th><th rowspan="2">މަޤާމް</th><th rowspan="2" style="width:70px">ތާރީޚް</th><th colspan="2">ޖަލްސާއަށް ދެންނެވި</th><th colspan="2">ޖަލްސާއަށް ޙާޟިރުވި</th></tr>
  <tr><th style="width:72px">ސޮއި</th><th style="width:48px">ގަޑި</th><th style="width:72px">ސޮއި</th><th style="width:48px">ގަޑި</th></tr></thead><tbody>${rows}</tbody></table>`;
  const css = `.lh{margin:-11mm -11mm 0}.lh img{width:100%;display:block}
  .no{margin:12px 0 18px;font-size:12.5px}.no span{color:#64748b}.no b{font:700 12.5px Arial,sans-serif}
  .to{font-weight:700;font-size:14px;color:${N};margin-bottom:6px}.sal{margin:0 0 8px;font-size:13px}
  .tx{font-size:13.5px;line-height:2.1;text-align:justify;margin:0 0 8px}.cl{margin:6px 0 0;font-size:13px}
  .pj{width:100%;border-collapse:collapse;margin:4px 0 10px;border-top:2px solid ${N}}.pj th{color:${N};text-align:right;padding:5px;border-bottom:1px solid #cbd5e1;font-size:11.5px}.pj td{padding:6px 5px;border-bottom:1px solid #eef2f6;font-size:12.5px}
  td.n{font:700 11.5px Arial,sans-serif;text-align:center}
  .dt{margin-top:16px;line-height:1.9;font-size:12.5px;width:200px;text-align:center}
  .sg{margin:4px 0 18px;width:240px;text-align:center;margin-left:0;margin-right:auto}.sg .kh{font-size:12.5px;margin-bottom:4px}.sg .sp{height:54px;border-bottom:1px dashed #94a3b8;margin-bottom:6px}.sg b{display:block;font-size:13.5px}.sg span{color:#64748b;font-size:12px}
  .at{width:100%;border-collapse:collapse;border-top:2px solid ${N}}.at th{color:${N};background:#f8fafc;padding:5px 4px;border:1px solid #cbd5e1;font-size:11.5px;text-align:center}.at td{padding:9px 5px;border:1px solid #e2e8f0;font-size:12px;height:34px}.at td.lv{text-align:center;color:#b45309;font-weight:700}`;
  pdfPrint({ view, title: "Bid Committee invitation — " + (m.ref || ""), fname: "Invitation to Bid Committee members " + (m.ref || ""), srcs: [body], css, toast: "Choose “Save as PDF” in the print window to download the invitation" });
}
// Wording box: the standard paragraph, editable for this meeting (Reset brings back the standard text).
async function bcInvOpen(m) {
  const F = OFF(), std = bcInvDefault(m), ta = DVT(plainOf(m.invText) || std), sg = DVI(m.invSigner || F.headName || ""), st = DVI(m.invSignerTitle || F.headTitleDv || ""), dt = D(bcInvDate(m));
  ta.rows = 6; ta.style.width = "100%";
  const reset = btn("↺ Standard wording", () => { ta.value = std; }, "small");
  const go = await Mt("Bid Committee invitation — " + (m.ref || ""), [o("p", { class: "muted small" }, "The standard wording is filled in from the meeting. Change it only for this meeting if needed."), o("label", {}, "Invitation text"), ta, o("div", { style: { margin: "6px 0 10px" } }, reset),
    o("div", { class: "grid2" }, o("div", {}, o("label", {}, "Letter date"), dt), o("div", {}, o("label", {}, "Signed by"), sg), o("div", {}, o("label", {}, "Post"), st))],
    [{ label: "Cancel", value: false }, { label: "👁 View invitation", value: true, primary: true }]);
  if (!go) return;
  save(() => { need("pdocs"); const t = ta.value.trim(); m.invText = t && t !== std ? (t === plainOf(m.invText).trim() ? m.invText : t) : ""; m.invSigner = sg.value.trim() !== (F.headName || "") ? sg.value.trim() : ""; m.invSignerTitle = st.value.trim() !== (F.headTitleDv || "") ? st.value.trim() : ""; m.invDate = dt.value && dt.value !== bcInvDate({ ...m, invDate: "" }) ? dt.value : ""; });
  bcInvPdf(m, true).catch(e => xt(e.message, "err"));
}

// ----- Yaumiyya (minutes) of a committee meeting as a PDF, laid out exactly like the council's PR-07 form:
// "PR-07" tag on every page, State emblem and office name, underlined title, place / date / time table, members
// box (present / absent, chair, secretary), agenda, what was discussed and decided ("-" rows), members' and the
// secretary's signature tables, closing stars, and the form's own footer ("ސަފުހާ N - M" and the title).
// The texts of each item are those of the meeting box (standard wording unless changed for the meeting).
async function yauPdf(m, view = true) {
  const F = OFF(), E = pdfEsc, IT = mItems(m);
  if (!IT.length) return xt("Add the projects of this meeting first", "err");
  const d = meetingData(m), rows = d.projects || [], mem = memOnly(m.members), pres = mem.filter(x => !x.onLeave), abs = mem.filter(x => x.onLeave);
  const nm = x => E(noTitle(x.nameDv || x.name || "")), com = m.kind === "eval" ? "އިވެލުއޭޝަން ކޮމިޓީ" : "ބިޑު ކޮމިޓީ";
  const chair = mem.find(x => /chair/i.test(x.role || "") && !x.onLeave) || {}, sec = d.meeting_secretary_dv || "";
  const yr = d.meeting_year || (m.date || "").slice(0, 4), seq = Number(d.meeting_seq) || "";
  const ltr = s2 => E(s2).replace(/\(?[A-Za-z0-9][A-Za-z0-9()\/.\-·:,]*[A-Za-z0-9)]|\d/g, x => `<bdi dir="ltr">${x}</bdi>`);
  const titleH = `${com}ގެ (<b>${E(yr)}</b>) ވަނަ އަހަރުގެ <b>${E(seq)}</b> ވަނަ ޖަލްސާގެ ޔައުމިއްޔާ`;
  const head = `<div class="yh first"><img src="data:image/png;base64,${EMBLEM_PNG}" alt=""><div class="o1">${E(F.nameDv || F.officeDv)}</div><div class="o2">${E(F.islandDv)}، ${E(F.countryDv)}</div><div class="ttl">${titleH}</div></div>`;
  const info = `<table class="inf"><tr><th>ޖަލްސާ ބޭއްވިތަން:</th><td>${E(m.place || F.placeDv || "")}</td><th>ފެށުމަށް ހަމަޖެހިފައިވާ ގަޑި:</th><td class="t">${E(m.time || m.start || "")}</td></tr>
    <tr><th>ތާރީޚް: (މީލާދީ)</th><td>${E(dvDMY(m.date))}</td><th>ފެށުނު ގަޑި:</th><td class="t">${E(m.start || m.time || "")}</td></tr>
    <tr><th>ތާރީޚް: (ހިޖުރީ)</th><td>${E(hijri(m.date))}</td><th>ނިމުނު ގަޑި:</th><td class="t">${E(m.end || "")}</td></tr></table>`;
  const n = Math.max(pres.length, abs.length, 1);
  const memT = `<table class="box mem"><tr><td colspan="2" class="g c b">${com.replace("ބިޑު ", "ބިޑް")} މެންބަރުން</td></tr><tr><td class="b">ހާޒިރުވި މެންބަރުން</td><td class="b">ހާޒިރުނުވާ/ސަލާމު ފޮނުވި މެންބަރުން</td></tr>
    ${Array.from({ length: n }, (_, i) => `<tr><td>${pres[i] ? nm(pres[i]) : ""}</td><td>${abs[i] ? nm(abs[i]) : ""}</td></tr>`).join("")}
    <tr><td colspan="2" class="who"><div><b>ޖަލްސާގެ ރިޔާސަތު ބެލެހެއްޓެވީ:</b> ${nm(chair)}</div><div><b>ޖަލްސާގެ ސެކްރެޓޭރިއޭޓް ބެލެހެއްޓެވީ:</b> ${E(sec)}</div></td></tr></table>`;
  const agT = `<table class="box ag split"><thead><tr><td colspan="3" class="g c b">އެޖެންޑާ</td></tr><tr class="g"><td class="b n">#</td><td class="b">އެޖެންޑާ އައިޓަމް</td><td class="b">ހުށަހަޅާ ކަރުދާހާއި އެހެނިހެން ލިޔެކިޔުން</td></tr></thead>
    <tbody>${rows.map((r, i) => `<tr><td class="n">${i + 1}</td><td data-ed="it:${i}:agenda">${richOr(r.agenda_text_dv || "", ltr)}</td><td data-ed="it:${i}:docs">${richOr(r.agenda_docs_dv || "", ltr)}</td></tr>`).join("")}</tbody></table>`;
  // One small table per item (moves to the next page as a whole); the heading table stays with the first item.
  const dis = `<table class="box ds keep dh"><tr><td colspan="3" class="g c b">މަޝްވަރާކުރެވުނު ކަންތައްތައް</td></tr><tr><td class="b n">#</td><td colspan="2" class="b">ތަފުސީލު</td></tr></table>`
    + rows.map((r, i) => `<table class="box ds di"><tr><td class="n b" rowspan="4">${i + 1}</td><td colspan="2" class="u">އެޖެންޑާ އައިޓަމް/މައްސަލަ</td></tr><tr><td class="dash">-</td><td><span class="u">މަޝްވަރާ ކުރެވުނު ކަންތައް:</span><div data-ed="it:${i}:discussion">${richOr(r.discussion_dv || "", ltr)}</div></td></tr><tr><td class="dash">-</td><td><span class="u">ނިންމުން:</span><div data-ed="it:${i}:decision">${richOr(r.decision_dv || "", ltr)}</div></td></tr><tr class="sp"><td colspan="2"></td></tr></table>`).join("");
  const sigT = (t, L) => `<table class="box sg split"><thead><tr><td colspan="3" class="g c b">${t}</td></tr><tr><td class="b n">#</td><td class="b">ނަން</td><td class="b w">ސޮއި</td></tr></thead><tbody>${L.map((x, i) => `<tr><td class="n b">${i + 1}</td><td>${x}</td><td></td></tr>`).join("")}</tbody></table>`;
  const body = head + info + memT + agT + dis + sigT("ބައިވެރިވެ ވަޑައިގެންނެވި މެންބަރުން", pres.map(nm)) + `<div>${sigT("ޔައުމިއްޔާ ލިޔުނީ", [E(sec)]).replace("split", "")}<div class="end">**************************</div></div>`;
  const foot = `<div class="tag">PR-07</div><div class="ft yft"><span class="pn">ސަފުހާ <b class="pi"></b> - <b class="pt"></b></span><span class="ft2">${com}ގެ <i>${E(yr)}</i> ވަނަ އަހަރުގެ <i>${E(seq)}</i> ވަނަ ޖަލްސާގެ ޔައުމިއްޔާ</span></div>`;
  const css = `body{color:#000}.sheet{padding:14mm 14mm 0}
  .tag{position:absolute;top:7mm;left:9mm;border:1.5px solid #e67e22;color:#7f7f7f;font:700 11px Arial,sans-serif;padding:5px 12px}
  .yh{text-align:center;margin-bottom:12px}.yh img{height:42px;display:block;margin:0 auto}.yh .o1{font-size:13px;margin-top:2px}.yh .o2{font-size:12px;margin-top:4px}
  .ttl{font-size:15px;font-weight:700;text-decoration:underline;margin-top:8px}.ttl b{font-family:"Times New Roman",serif}
  table{border-collapse:collapse;width:100%}td,th{border:1px solid #808080;padding:5px 7px;vertical-align:top;font-size:12.5px;line-height:1.8}
  .inf{margin-bottom:18px}.inf th{text-align:right;font-weight:700;width:20%}.inf td{width:30%}.inf td.t{font:15px Arial,sans-serif;text-align:left;width:20%}
  .box{margin:0 auto 22px}.mem{width:100%}.g,td.g,tr.g td{background:#d9d9d9}.c{text-align:center}.b{font-weight:700}td.n{width:26px;text-align:center;font-family:"Times New Roman",serif;font-size:14px}
  .mem td{height:30px}.mem .who div{margin:3px 0}
  .ag tbody td{height:96px}.ds td.u,.ds .u{text-decoration:underline;font-weight:700}.ds td.dash{width:22px;text-align:center}.ds tr.sp td{height:18px}.ds.dh{margin-bottom:0}.ds.di{margin:0 auto;border-top:0}.ds.di + :not(.di){margin-top:22px}
  .sg td{height:40px}.sg td.w{width:36%}.end{text-align:center;color:#808080;letter-spacing:2px;margin-top:6px}
  .yft{display:flex;justify-content:space-between;align-items:center;font-size:12px;left:24mm;right:24mm}.yft .pn{margin:0;text-align:right;color:#000;font-size:12px}.yft .pn b{font:700 13px Arial,sans-serif}.yft .ft2 i{font-style:normal;color:#c00;font-weight:700;font-family:"Times New Roman",serif}`;
  pdfPrint({ view, title: "Yaumiyya — " + (m.ref || ""), fname: "PR-07 - Yaumiyya " + (m.ref || ""), srcs: [body], foot, css, toast: "Choose “Save as PDF” in the print window to download the Yaumiyya" });
}

// ----- PR-05 Award sheet / decision, exactly like the council's form: one page per award item of a Bid Committee
// meeting (PR-05 tag, emblem and office, title with year and meeting no. in red, details table, decision, extra
// details, declaration with pass / fail signatures for each member, chair and secretary).
const isDec = r => r.is_award || docHas(r.item_code, "pr05") || docHas(r.item_code, "pr03");
const onlyP = pid => r => !pid || r.ref_no === (prj(pid) || {}).ref;
async function pr05Pdf(m, view = true, pid = null) {
  const F = OFF(), E = pdfEsc, d0 = meetingData(m), rows = (d0.projects || []).filter(isDec).filter(onlyP(pid));
  if (!rows.length) return xt("This meeting has no award, variation or time extension item", "err");
  const mem = memOnly(m.members).filter(x => !x.onLeave), chair = mem.find(x => /chair/i.test(x.role || "")) || {}, sec = d0.meeting_secretary_dv || "";
  const yr = d0.meeting_year || (m.date || "").slice(0, 4), seq = Number(d0.meeting_seq) || "";
  const nm = x => E(noTitle(x.nameDv || x.name || "")), off = x => E(x.officeDv || F.memberOfficeDv || "");
  const ltr = s2 => E(s2).replace(/\(?[A-Za-z0-9][A-Za-z0-9()\/.\-·:,]*[A-Za-z0-9)]|\d/g, x => `<bdi dir="ltr">${x}</bdi>`);
  const dash = s2 => s2 === "" || s2 == null ? "-" : s2;
  const srcs = rows.map(r => { const p = PRJ().find(x => x.ref === r.ref_no) || {}, d = dataFor(p);
    // An award names the winning bid; a variation / time extension names the contractor, the new contract value and the days.
    const w = winner(p) || {}, est = p.estimate, aw = r.is_award, amt = aw ? w.amount : null;
    const party = aw ? d.award_bidder || "" : d.contractor_name_dv || p.vendor || "", price = aw ? (amt == null ? "" : ht(amt)) : r.contract_after_variation || (p.contract == null ? "" : ht(p.contract)), days = aw ? d.award_duration : r.variation_days || r.item_days || "";
    const head = `<div class="yh"><img src="data:image/png;base64,${EMBLEM_PNG}" alt=""><div class="o1">${E(F.nameDv || F.officeDv)}</div><div class="o2">${E(F.islandDv)}، ${E(F.countryDv)}</div>
      <div class="t1">އެވޯޑް ޝީޓް/ ނިންމުން</div><div class="t2">ބިޑު ކޮމިޓީގެ <i>${E(yr)}</i> ވަނަ އަހަރުގެ <i>${E(seq)}</i> ވަނަ ޖަލްސާ</div></div>`;
    const tr = (a, b, c, e2) => c ? `<tr><th>${a}</th><td>${b}</td><th>${c}</th><td>${e2}</td></tr>` : `<tr><th>${a}</th><td colspan="3">${b}</td></tr>`;
    const det = `<table class="aw">${tr("ތާރީޚް:", `<bdi dir="ltr">${E(dash(d0.meeting_date ? d0.meeting_date.replace(/\./g, "-") : ""))}</bdi>`)}
      ${tr("ޖަލްސާ ނަންބަރު:", `<bdi dir="ltr" class="en">${E(m.ref || "")}</bdi>`, "ޕްރޮކިއުމަންޓް/މަޝްރޫޢު ނަންބަރު:", `<bdi dir="ltr" class="en">${E(p.ref || "")}</bdi>`)}
      ${tr("ޕްރޮކިއުމަންޓް/މަޝްރޫޢުގެ ނަން:", E(p.nameDv || p.name || ""))}
      ${tr("މަޝްރޫޢު ހިންގާ އޮފީސް:", E(F.memberOfficeDv || F.officeDv || ""))}
      ${tr("ހަމަޖެހިފައިވާ ޖުމުލަ ބަޖެޓް:", `<bdi dir="ltr">${E(dash(est == null ? "" : ht(est)))}</bdi>`, "ބަޖެޓުގެ ބާކީ:", `<bdi dir="ltr">${E(dash(d.budget_after_award))}</bdi>`)}
      ${tr("އިތުރަށް ބަޖެޓަށް ބޭނުންވާ ޖުމުލަ އަދަދު:", `<bdi dir="ltr">${E(dash(d.budget_extra_needed))}</bdi>`)}
      ${tr("މަސައްކަތް ހަވާލުކުރަން ހުށަހަޅާ ފަރާތް:", E(party))}
      ${tr("މަސައްކަތް ނިންމަން ހުށަހަޅާ އަގު:", `<bdi dir="ltr">${E(dash(price))}</bdi>`, "މަސައްކަތް ނިންމަން ހުށަހަޅާ މުއްދަތު:", days !== "" && days != null ? E(days) + " ދުވަސް" : "-")}
      <tr><td colspan="4" class="dc"><b class="lbf">ނިންމުން:</b><div class="edf" data-ed="it:${r.no - 1}:decision">${richOr(r.decision_dv || "", ltr)}</div></td></tr>
      <tr><td colspan="4" class="ex"><b class="lbf">އިތުރު ތަފުސީލު:</b><div class="edf" data-ed="note:${r.no - 1}">${richOr(r.item_note || "", ltr)}</div></td></tr></table>`;
    const decl = `<table class="aw dl"><tr><td colspan="4" class="g"><b>އިޤުރާރު:</b><br>މަތީގައިވާ މަޝްރޫޢުއާ ގުޅިގެން ހުށަހަޅާފައިވާ އެންމެހާ ލިޔެކިޔުންތައް ބިޑު ކޮމިޓީގައި މަޝްވަރާކޮށް ބަލައި ޗެކްކުރުމަށްފަހު، ދައުލަތުގެ މާލިއްޔަތުގެ ގަވާއިދާއި އެގަވާއިދުގެ ދަށުން ހަދާފައިވާ އުސޫލުތަކާ އެއްގޮތްވާ ގޮތުގެ މަތިން ފެންނަ/ނުފެންނަކަމަށް ނިންމާ ސޮއިކުރަމެވެ.</td></tr>
      <tr class="g"><th>މެންބަރުންގެ ނަން</th><th>މަގާމު/އޮފީސް</th><th class="s">ފާސް (ސޮއި)</th><th class="s">ފެއިލް (ސޮއި)</th></tr>
      ${mem.map(x => `<tr class="mr"><td>${nm(x)}</td><td>${off(x)}</td><td></td><td></td></tr>`).join("")}</table>`;
    const sg = `<table class="aw sg"><tr><th>ބައްދަލުވުމުގެ ޗެއަރޕަރސަން:</th><td>ނަން: ${nm(chair)}</td><td>ސޮއި:</td></tr><tr><th>ބައްދަލުވުމުގެ ސެކްރެޓަރީ:</th><td>ނަން: ${E(sec)}</td><td>ސޮއި:</td></tr></table>`;
    return head + det + decl + sg; });
  const foot = `<div class="tag">PR-05</div><div class="ft yft"><span class="pn">ސަފުހާ <b class="pi"></b> - <b class="pt"></b></span><span class="ft2">އެވޯޑު ޝީޓް / ނިންމުން</span></div>`;
  const css = `body{color:#000}.sheet{padding:13mm 14mm 0}
  .tag{position:absolute;top:7mm;left:9mm;border:1.5px solid #e67e22;color:#7f7f7f;font:700 11px Arial,sans-serif;padding:5px 12px}
  .yh{text-align:center;margin-bottom:8px}.yh img{height:40px;display:block;margin:0 auto}.yh .o1{font-size:13px;margin-top:2px}.yh .o2{font-size:12px;margin-top:4px}
  .yh .t1{color:#c00;font-weight:700;font-size:14px;margin-top:6px}.yh .t2{font-weight:700;font-size:14px;margin-top:4px}.yh i{font-style:normal;color:#c00;font-family:"Times New Roman",serif}
  table{border-collapse:collapse;width:100%}th,td{border:1px solid #9ca3af;padding:5px 7px;font-size:12.5px;line-height:1.7;text-align:right;vertical-align:middle}
  .aw th,.aw .g,tr.g th{background:#d5dce4;font-weight:700;width:27%}.aw td{width:23%}.en{font:13px Arial,sans-serif;white-space:nowrap}
  .lbf{float:right;margin-left:6px}.edf{min-height:1.4em}.edf ul,.edf ol{clear:both}.aw td.dc{line-height:1.9}.aw td.ex{height:52px;vertical-align:top}.dl{margin-top:24px}.dl td.g{line-height:1.9}.dl th.s{width:15%;text-align:center}.dl tr.mr td{height:28px}
  .sg{margin-top:22px}.sg td{width:auto}
  .yft{display:flex;justify-content:space-between;align-items:center;font-size:12px;left:24mm;right:24mm}.yft .pn{margin:0;text-align:right;color:#000;font-size:12px}.yft .pn b{font:700 13px Arial,sans-serif}`;
  pdfPrint({ view, title: "PR-05 Award sheet — " + (m.ref || ""), fname: "PR-05 - Award sheet or decision" + (rows.length === 1 ? " - Agenda " + rows[0].no : ""), srcs, foot, css, toast: "Choose “Save as PDF” in the print window to download the award sheet" });
}

// ----- PR-12 Award Data Sheet, like the council's sheet: landscape, emblem and office, green title bar
// "AWARD DATA SHEET <year>", one row per award item of the meeting (project, client, awarded party, currency,
// price, award date, duration).
async function pr12Pdf(m, view = true, pid = null) {
  const F = OFF(), E = pdfEsc, d0 = meetingData(m), rows = (d0.projects || []).filter(r => docHas(r.item_code, "pr12")).filter(onlyP(pid));
  if (!rows.length) return xt("This meeting has no award item", "err");
  const yr = d0.meeting_year || (m.date || "").slice(0, 4);
  const body = `<div class="yh"><img src="data:image/png;base64,${EMBLEM_PNG}" alt=""><div class="o1">${E(F.nameDv || F.officeDv)}</div></div>
  <table class="ad split" dir="ltr"><thead><tr><th colspan="8" class="tt">AWARD DATA SHEET ${E(yr)}</th></tr>
  <tr><th style="width:34px">#</th><th style="width:22%">PROJECT NAME</th><th style="width:14%">CLIENT</th><th style="width:16%">AWARDED PARTY</th><th style="width:8%">CURRENCY</th><th style="width:12%">AWARDED PRICE</th><th style="width:10%">AWARDED DATE</th><th style="width:8%">DURATION</th></tr></thead>
  <tbody>${rows.map((r, i) => { const p = PRJ().find(x => x.ref === r.ref_no) || {}, w = winner(p) || {}, dt = p.award || m.date;
    return `<tr><td class="c">${i + 1}</td><td class="dv">${E(p.nameDv || p.name || "")}</td><td class="dv">${E(F.shortDv || F.officeDv || "")}</td><td class="dv">${E(vendorOf(p).nameDv || p.vendor || w.vendor || "")}</td><td class="dv c">ރުފިޔާ</td><td class="c n">${w.amount == null ? "" : E(ht(w.amount))}</td><td class="dv c">${E(dvDate(dt))}</td><td class="dv c">${w.duration != null && w.duration !== "" ? E(w.duration) + " ދުވަސް" : ""}</td></tr>`; }).join("")}</tbody></table>`;
  const css = `body{color:#000}.sheet{padding:12mm 10mm 0}.yh{text-align:center;margin:6px 0 10px}.yh img{height:46px;display:block;margin:0 auto}.yh .o1{font-size:13px;margin-top:4px}
  .ad{width:100%;border-collapse:collapse;border:1.5px solid #000}.ad th{background:#d8e4bc;font:700 12px Arial,sans-serif;padding:14px 6px;border:1px solid #000;text-align:center}.ad th.tt{font-size:19px;padding:10px;border-bottom:2px solid #000}
  .ad td{border:1px solid #000;padding:16px 8px;font-size:12.5px;vertical-align:middle;text-align:center}.ad td.dv{direction:rtl;text-align:center}.ad td.c{text-align:center}.ad td.n{font:13px Arial,sans-serif}`;
  pdfPrint({ view, land: true, title: "PR-12 Award Data Sheet — " + (m.ref || ""), fname: "PR-12 Award Data Sheet", srcs: [body], foot: "", css, toast: "Choose “Save as PDF” in the print window to download the award data sheet" });
}

// ----- Bid Evaluation Report, exactly like the council's form: emblem and office, title, details table (date,
// project, number, estimate), introduction, findings (one point per disqualified bid with its reason, then the
// highest points), decision, extra details, and the Evaluation Committee's names / posts / signatures.
// The texts are written from the bids; each can be changed for the project (Reset brings the standard back).
function evRptDefault(p) {
  const B = p.bidders || [], dq = B.filter(b => b.responsive === false), ok = B.filter(b => b.responsive !== false && b.total != null).sort((a, b) => (b.total || 0) - (a.total || 0)), top = ok[0];
  const nm = p.nameDv || p.name || "", f2 = v => (Math.round(v * 100) / 100).toFixed(2);
  const intro = `މި ބީލަމަކީ ${nm.replace(/ުން$/, "ުން")} ކޮށްދޭނެ ފަރާތެއް ހޯދުމަށް ހުޅުވާލެވިފައިވާ ބީލަމެކެވެ.`;
  const finds = dq.map(b => `މި ބީލަމަށް ${b.vendor} ނަމުގައި ހުށައަޅުއްވާފައިވާ ބީލަމާއެކު ${(b.remarks || "ޝަރުތު ފުރިހަމަ ނުވާ").replace(/\.$/, "")}ތީ އެ ބީލަން ބާތިލްކޮށް އެފަރާތަށް ލިޔުމުން އެކަން އެންގުމަށް ބިޑް އިވެލުއޭޝަން ކޮމެޓީގެ އިއްތިފާޤުން ނިންމުނެވެ.`);
  top && finds.push(`ބީލަން ވަޒަންކުރުމަށް އިދާރާއިން އެކުލަވާލާފައިވާ ބީލަން ވަޒަންކުރުމުގެ މިންގަނޑުން ބީލަންތައް ވަޒަންކުރުމުން އެންމެ މަތިން ޕޮއިންޓް ލިބިފައިވަނީ (${top.vendor}، ${f2(top.total)} ޕޮއިންޓް) ކަމަށް ކޮމެޓީގެ އިއްތިފާޤުން ނިންމުނެވެ.`);
  const dec = top ? `ދަޢުލަތުގެ މާލިއްޔަތު ޤަވާޢިދުގެ 10.45 ގެ (ހ) ވާގޮތުގެ މަތިން އިދާރާއިން ކަނޑައަޅުއްވާފައިވާ ބީލަން ވަޒަންކުރުމުގެ މިންގަނޑުން ބީލަންތައް ވަޒަންކުރުމުން އެންމެ މަތިން ޕޮއިންޓް ލިބިފައިވާ ފަރާތާއި (${top.vendor}، ${f2(top.total)} ޕޮއިންޓް) މިމަސައްކަތް ޙަވާލުކުރުމުގެ ހުއްދަ ހޯދުމަށް ބިޑް ކޮމެޓީއަށް ފޮނުވުމަށް ބިޑް އިވެލުއޭޝަން ކޮމެޓީން ނިންމުނެވެ.` : "";
  return { intro, finds: finds.join("\n"), dec, extra: "ބީލަން ވަޒަންކުރުމުގެ މިންގަނޑުން ބީލަން ހުށައެޅުއްވި ފަރާތްތަކަށް ޕޮއިންޓް ލިބުނު ގޮތުގެ ތަފްޞީލް މިރިޕޯޓާއި އެއްކަރުދާސް ކުރެވިފައިވާނެއެވެ." };
}
async function evRptPdf(p, view = true) {
  const F = OFF(), E = pdfEsc, std = evRptDefault(p), T = Object.assign({}, std, p.evRpt || {}), mem = (p.committees.eval || []).filter(m => !m.onLeave);
  const ltr = s2 => E(s2).replace(/[-–]?\/?\(?[A-Za-z0-9%][A-Za-z0-9()\/.\-·:,%]*[A-Za-z0-9)%]|\d/g, x => `<bdi dir="ltr">${x}</bdi>`);
  const dt = p.evaluation || (p.evRpt && p.evRpt.date) || today(), dsh = iso => iso ? iso.slice(8, 10) + "-" + iso.slice(5, 7) + "-" + iso.slice(0, 4) : "";
  const body = `<div class="yh"><img src="data:image/png;base64,${EMBLEM_PNG}" alt=""><div class="o1">${E(F.nameDv || F.officeDv)}</div><div class="o2">${E(F.islandDv)}، ${E(F.countryDv)}</div><div class="ttl">ބިޑް އިވެލުއޭޝަން ރިޕޯޓް</div></div>
  <table class="er split"><tbody><tr><th>ތާރީޚް:</th><td><bdi dir="ltr">${dsh(dt)}</bdi></td></tr><tr><th>މަޝްރޫޢުގެ ނަން:</th><td>${E(p.nameDv || p.name || "")}</td></tr>
  <tr><th>މަޝްރޫޢު ނަންބަރު:</th><td><bdi dir="ltr" class="en">${E(p.ref || "")}</bdi></td></tr><tr><th>ޚަރަދުވާނޭކަމަށް އަންދާސާކޮށްފައިވާ އަގު:</th><td><bdi dir="ltr">${p.estimate == null ? "-" : E(ht(p.estimate))}</bdi></td></tr>
  <tr class="sec"><td colspan="2" class="bd"><b class="u">ތަޢާރަފް:</b><div class="pp" data-ed="rpt:${p.id}:intro">${richOr(T.intro, ltr)}</div></td></tr>
  ${(() => { const hd = `<b class="u">ބީލަން ވަޒަންކުރުމުގައި ފާހަގަކުރެވުނު އަދި ނިންމުނު ކަންތައްތައް:</b>`;
    // One row per finding, so a long list carries on to the next page line by line (each line is typed on its own).
    if (isRichT(T.finds)) return `<tr class="sec"><td colspan="2" class="bd">${hd}<ul data-ed="rpt:${p.id}:finds">${richOr(T.finds, x => x)}</ul></td></tr>`;
    const L = String(T.finds || "").split("\n").filter(x => x.trim());
    return `<tr class="sec gh"><td colspan="2" class="bd fh">${hd}</td></tr>` + (L.length ? L : [""]).map((x, n) => `<tr class="sec"><td colspan="2" class="bd fi"><ul><li data-ed="rpt:${p.id}:fnd:${n}">${ltr(x.trim())}</li></ul></td></tr>`).join(""); })()}
  <tr class="sec"><td colspan="2" class="bd"><b class="u">ނިންމުން:</b><div class="pp" data-ed="rpt:${p.id}:dec">${richOr(T.dec, ltr)}</div></td></tr>
  <tr class="sec"><td colspan="2" class="bd"><b class="u">އިތުރު ތަފުސީލު:</b><div class="pp" data-ed="rpt:${p.id}:extra">${richOr(T.extra, ltr)}</div></td></tr></tbody></table>
  <table class="er sg split"><thead><tr class="h"><th>ނަން</th><th>މަޤާމް</th><th>ސޮއި</th></tr></thead><tbody>${mem.map(x => `<tr><td>${E(noTitle(x.nameDv || x.name || ""))}</td><td>${E(x.designationDv || x.designation || "")}</td><td></td></tr>`).join("")}</tbody></table>`;
  const foot = `<div class="ft yft"><span class="pn">ސަފުހާ <b class="pi"></b> - <b class="pt"></b></span><span class="ft2">ބިޑް އިވެލުއޭޝަން ރިޕޯޓް</span></div>`;
  const css = `body{color:#000}.sheet{padding:13mm 14mm 0}.yh{text-align:center;margin-bottom:8px}.yh img{height:40px;display:block;margin:0 auto}.yh .o1{font-size:13px;margin-top:2px}.yh .o2{font-size:12px;margin-top:4px}.ttl{font-size:16px;font-weight:700;text-decoration:underline;margin-top:6px}
  table{border-collapse:collapse;width:100%}th,td{border:1px solid #9ca3af;padding:5px 8px;font-size:12.5px;line-height:1.8;text-align:right;vertical-align:middle}
  .er th{background:#deeaf6;font-weight:700;width:34%}.en{font:13px Arial,sans-serif}.er td.bd{line-height:2}.er td.fh{padding-bottom:0}.er td.fi{padding-top:0;padding-bottom:0}.er td.fi ul{margin:0 0 4px}.er tr.sec td{border-top:0;border-bottom:0;padding-top:6px}.er tbody tr:last-child td{border-bottom:1px solid #9ca3af}.er tbody tr.sec:first-child td{border-top:1px solid #9ca3af}.bd p,.bd .pp{margin:2px 0 10px}.bd ul{margin:4px 0 10px;padding-right:22px;list-style:"-  "}.bd li{margin-bottom:4px}.u{text-decoration:underline}
  .sg{margin-top:22px}.sg tr.h th{width:auto;background:#deeaf6}.sg td{height:30px}
  .yft{display:flex;justify-content:space-between;align-items:center;font-size:12px;left:24mm;right:24mm}.yft .pn{margin:0;text-align:right;color:#000;font-size:12px}.yft .pn b{font:700 13px Arial,sans-serif}`;
  pdfPrint({ view, title: "Bid Evaluation Report — " + p.ref, fname: "BID EVALUATION REPORT", srcs: [body], foot, css, toast: "Choose “Save as PDF” in the print window to download the evaluation report" });
}
async function evRptOpen(p) {
  const std = evRptDefault(p), cur = Object.assign({}, std, p.evRpt || {}), ed = can("pdocs");
  const ta = (v, r) => { const t = DVT(v); t.rows = r; t.style.width = "100%"; return t; };
  const a = ta(plainOf(cur.intro), 2), b = ta(plainOf(cur.finds), 7), c = ta(plainOf(cur.dec), 4), e = ta(plainOf(cur.extra), 2);
  const go = await Mt("Bid Evaluation Report — " + p.ref, [o("p", { class: "muted small" }, "Written from the bids (disqualified bids with their reasons, the highest points). Change any text for this project if needed; findings: one per line. The date is the evaluation date."),
    o("label", {}, "ތަޢާރަފް"), a, o("label", {}, "ފާހަގަކުރެވުނު އަދި ނިންމުނު ކަންތައްތައް"), b, o("label", {}, "ނިންމުން"), c, o("label", {}, "އިތުރު ތަފުސީލު"), e,
    o("div", { style: { marginTop: "6px" } }, btn("↺ Standard wording", () => { a.value = std.intro; b.value = std.finds; c.value = std.dec; e.value = std.extra; }, "small"))],
    [{ label: "Cancel", value: false }, { label: "👁 View report", value: true, primary: true }]);
  if (!go) return;
  if (ed) save(() => { const r = {}; [["intro", a], ["finds", b], ["dec", c], ["extra", e]].forEach(([k, el]) => { const v = el.value.trim(); v && v !== std[k] && (r[k] = v === plainOf(cur[k]).trim() ? cur[k] : v); }); p.evRpt = Object.keys(r).length ? r : undefined; });
  evRptPdf(p, true).catch(x => xt(x.message, "err"));
}

// ----- Bid Evaluation Form, like the council's sheet: landscape, committee / office at the top right, emblem,
// title, one row per bid with each criterion's value and points and the total (winner shaded, disqualified bids
// marked across the columns), the date, and the Evaluation Committee's name / post / date / signature blocks.
function evFormPdf(p, view = true) {
  const F = OFF(), E = pdfEsc, C = critsOf(p);
  if (!C.length) return xt("Set the evaluation criteria first", "err");
  if (!(p.bidders || []).length) return xt("No bids recorded yet", "err");
  critApply(p);
  const B = p.bidders.slice(), mem = (p.committees.eval || []).filter(m => !m.onLeave), dt = p.evaluation || today();
  const top = B.filter(b => b.responsive !== false && b.total != null).sort((a, b) => (b.total || 0) - (a.total || 0))[0];
  const f2 = v => v == null ? "" : (Math.round(v * 100) / 100).toFixed(2);
  const val = (b, c) => { const v = critValue(b, c); if (v == null) return ""; return c.type === "price" ? ht(b.amount) : c.type === "duration" ? `${v} ދުވަސް` : String(v); };
  const man = c => critType(c.type)[3] === "manual", lab = c => (c.labelDv || critType(c.type)[2]) + " %" + c.weight;
  const nCols = C.reduce((a, c) => a + (man(c) ? 1 : 2), 0);
  const rows = B.map((b, i) => { const dq = b.responsive === false, win = top && b === top;
    const cells = dq ? `<td colspan="${nCols}" class="dq">ޑިސްކޮލިފައި ކުރެވިފައި</td>` : C.map(c => (man(c) ? "" : `<td class="${c.type === "duration" ? "dv" : "num"}">${E(val(b, c))}</td>`) + `<td class="num ptc">${f2((b.points || {})[c.key])}</td>`).join("");
    return `<tr class="${win ? "win" : ""}"><td class="c b">${i + 1}</td><td class="nm">${E(b.vendor || "")}</td>${cells}<td class="num tot">${dq ? "0.00" : f2(b.total)}</td></tr>`; }).join("");
  const sigs = mem.map(m => `<div><div>ސޮއި:</div><div>ނަން: ${E(noTitle(m.nameDv || m.name || ""))}</div><div>މަޤާމް: ${E(m.designationDv || m.designation || "")}</div><div>ތާރީޚް: ${E(dvDate(dt))}</div></div>`).join("");
  const body = `<div class="hdr"><div class="rt"><b>ބިޑް އިވެލުއޭޝަން ކޮމެޓީ / ${E(F.officeDv || "")}</b><div>${E(F.islandDv)} / ${E(F.countryDv)}</div></div><img src="data:image/png;base64,${EMBLEM_PNG}" alt=""><div></div></div><div class="rule"><i></i><i></i><i></i></div>
  <div class="ttl">${E(p.nameDv || p.name || "")} ކޮށްދޭނެ ފަރާތެއް ހޯދުމަށްކުރި އިޢުލާނާ ގުޅިގެން ބީލަން ހުށައެޅުއްވި ފަރާތްތަކަށް ޕޮއިންޓް ލިބިފައިވާގޮތުގެ ތަފްޞީލް</div>
  <table class="ef"><thead><tr><th rowspan="2" style="width:26px">#</th><th rowspan="2" class="nmh">ނަން</th>${C.map(c => `<th colspan="${man(c) ? 1 : 2}">${E(lab(c))}</th>`).join("")}<th rowspan="2" style="width:84px">މުޅި ޖުމްލަ</th></tr>
  <tr>${C.map(c => (man(c) ? "" : `<th class="s">${c.type === "price" ? "ހުށައެޅި އަގު" : "ޖުމްލަ"}</th>`) + `<th class="s r">ލިބުނު ޕޮއިންޓް</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>
  <div class="dt">${E(dvDate(dt))}</div><div class="sg">${sigs}</div>`;
  const T = "#14857a";
  const css = `body{color:#000}.sheet{padding:10mm 14mm 0}.hdr{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;margin-top:6mm}.hdr img{height:40px}.hdr .rt{font-size:12px;line-height:1.8}.hdr .rt div{color:#64748b;font-size:11px}
  .rule{display:flex;height:3px;margin-top:4px}.rule i{flex:1;background:#2bb39a}.rule i:first-child{background:${T}}.rule i:nth-child(2){background:#8fd0c4}
  .ttl{text-align:center;font-weight:700;font-size:14px;margin:22px 0 22px}
  .ef{width:100%;border-collapse:collapse}.ef th{border:1px solid #8fb3ad;background:#eef3f2;padding:8px 4px;font-size:12px;text-align:center;font-weight:700}.ef th.s{font-size:11px;font-weight:400}.ef th.r{color:#c00}.ef th.nmh{width:22%}
  .ef td{border:1px solid #8fb3ad;padding:5px 8px;font-size:12px;height:22px}.ef td.c{text-align:center;font-family:Arial,sans-serif}.ef td.b{font-weight:700}.ef td.nm{text-align:right}.ef td.num{text-align:center;font:12.5px Arial,sans-serif;direction:ltr}.ef td.ptc{color:#c00;font-weight:700}.ef td.tot{font-weight:700}.ef td.dv{text-align:center}
  .ef tr.win td{background:#e3f2ef}.ef td.dq{color:#c00;text-align:center;font-weight:700}
  .dt{text-align:center;margin:20px 0 40px;font-size:12.5px}.sg{display:flex;justify-content:space-around;gap:20px;font-size:12px;line-height:2}.sg>div{min-width:190px}.sg>div div:nth-child(n+3){color:#475569;font-size:11.5px}`;
  pdfPrint({ view, land: true, title: "Bid Evaluation Form — " + p.ref, fname: "Bid Evaluation Form", srcs: [body], foot: "", css, toast: "Choose “Save as PDF” in the print window to download the evaluation form" });
}

// ----- PR-02 Declaration of an Evaluation Committee member, exactly like the council's form: one page per member
// present (PR-02 tag, emblem and office, title, project / number / Iulaan table, the standard declaration text,
// the member's name, ID card, office, post, signature and date).
const PR02_INTRO = "އަޅުގަނޑު މަތީގައިވާ ބީލަން/މަޝްރޫޢު އިވެލުއޭޓްކުރުމުގެ މަސައްކަތާއި ހަވާލުމިވަނީ އަޅުގަނޑާ ހިއްސާކުރެވުނު މަޢުލޫމާތުތަކަށް ރިޢާޔަތްކޮށް ލިބިފައިވާ ފަންނީ ހުނަރާއި މަޢުލޫމާތާއި ތަޖުރިބާގެ އަލީގައި، ވަކި ފަރާތަކަށް ނުޖެހި އަދި ވަކި ފަރާތަކަށް މަންފާއެއް ލިބޭގޮތަށް ނޫންކަމަށާއި، އިވެލުއޭޝަންގައި ޙިއްސާކުރެވޭ އެންމެހާ ލިޔެކިޔުންތަކުގެ ސިއްރު ހިފެހެއްޓުމަށާއި، އެ ލިޔެކިޔުންތައް ރައްދުވާ ފަރާތްތަކުގެ ސިއްރު ހިފެހެއްޓުމަށާއި، ހިއްސާ ކުރެވޭ އެއްވެސް މަޢުލޫމާތެއް ހިއްސާކުރެވުނު ބޭނުން ފިޔަވާ އެހެން އެއްވެސް ގޮތަކަށް ބޭނުންނުކުރުމަށާއި، އަދި މިއިން ކަމަކާ ޚިލާފުވެއްޖެ ހިނދެއްގައި ކަމާބެހޭ ދަޢުލަތުގެ މުއައްސަސާތަކުން އަޅަންޖެހޭ ފިޔަވަޅުތައް އަޅާނެކަން އެނގިހުރެ ތިރީގައިމިވާ ކަންކަންމަށް ޢަމަލުކުރުމަށް އެއްބަސްވެ ސޮއިކުރަމެވެ.";
const PR02_POINTS = ["ޕްރޮކިއުމަންޓް މަސައްކަތްކުރާ މުވައްޒަފުންގެ ޢަމަލުކުރަންޖެހޭ ސުލޫކީ މިންގަނޑުގައިވާ ގޮތަށް އާންމު މަޞްލަޙަތު ހިފެހެއްޓުމާއެކު، ވަޒީފާ ނުވަތަ ލިބިފައިވާ ބާރުގެ ނުފޫޒު ބޭނުންކުރުމާއި، އަދި އިވެލުއޭޝަންގެ މަސައްކަތުގެ ތެރެއިން ލިބޭ މަޢުލޫމާތު ބޭނުންކޮށްގެން ތިމާއަށް ނުވަތަ އެހެން ފަރާތަކަށް ފައިދާއެއް ނުވަތަ މަންފާއެއް ހޯދައިދިނުމަށް މަސައްކަތް ނުކުރުން.", "ޕްރޮކިއުމަންޓާ ގުޅުންހުރި މަސައްކަތްތައް ކުރުމުގައި އެއްވެސް ފަރާތެއްގެ މައްޗަށް ނުފޫޒެއް އަދި ބާރެއް ފޯރުވައިގެން ކަމެއް ކުރުމަށް މަސައްކަތް ނުކުރުން.", "ހުރިހާ ވަގުތެއްގައިވެސް އެމީހާގެ އަމިއްލަ މަޞްލަޙަތާ ގުޅުންހުރި ކަމެއް ކުރިމަތިވެދާނެފަދަ އެންމެހާ ކަންކަމުން ދުރުހެލިވުމާއި، އަދި އެފަދަ ކަމެއް މެދުވެރިވެއްޖެ ހާލަތެއްގައި އެކަމުގެ މަޢުލޫމާތު އިސްކޮށް ހުންނަ ވެރިއަކަށް ހާމަކޮށް އެ ބީލަމެއްގެ އެންމެހާ ކަންކަމުން އެއްކިބާވުން.", "ކޮރަޕްޝަންގެ ޢަމަލެއް ނުހިންގުމާއި، އެފަދަ ކަމަކަށް މަގުފަހިވާ ގޮތަށް ކަމެއް ނުކުރުމާއި، މަޤާމުގެ މަސްއޫލިއްޔަތުގެ ބާރުގެ ބޭނުން ނަހަމަގޮތުގައި ނުހިފުމާއި، އަދި މަޖުބޫރުކޮށްގެން ކަންތައްތައް ކުރަން މަސައްކަތް ނުކުރުމާއި، މަސައްކަތަށް ހުރަސްއެޅޭފަދަ އެއްވެސް ކަމެއް ނުވަތަ ޢަމަލެއް ނުކުރުން.", "ޕްރޮކިއުމަންޓުގައި ބައިވެރިވާ ފަރާތްތަކުގެ (ބީލަންވެރިންގެ) ސިއްރު މަޢުލޫމާތާއި، ބީލަމުގެ އެންމެހައި ސިއްރު މަޢުލޫމާތެއްގެ ސިއްރު ހިފެހެއްޓުން. މިގޮތުން މިނިސްޓަރ އޮފް ފިނޭންސް އެންޑް ޕްލޭނިންގ ނުވަތަ ލިޔުމަކުން އެ ޒިންމާ އުފުލުމަށް މަތިކުރާ ފަރާތަކަށާއި، ދައުލަތުގެ މާލިއްޔަތުގެ ގަވާއިދުން ބާރު ލިބިދޭ ފަރާތްތަކަށާއި، ތަޙުޤީޤީ އިދާރާއަކުން ބަލަމުންދާ މައްސަލައަކާ ގުޅިގެން އެ ތަޙުޤީޤީ މަޖިލީހަކަށާއި ނުވަތަ ޝަރުއީ ކޯޓަކުން ބަލަމުންދާ މައްސަލައަކާ ގުޅިގެން ޝަރީއަތުގެ މަޖިލީހަކަށް މެނުވީ އެ ސިއްރު ހާމަނުކުރުން.", "ޕްރޮކިއުމަންޓުގެ އިވެލުއޭޝަންގެ މަސައްކަތް ކުރާ ފަރާތެއްގެ ގޮތުން ތިރީގައި ބަޔާންކޮށްފައިވާ ބާވަތުގެ ކަމެއް ކޮށްގެން ނުވާނެކަން އެނގި ހުރެ ސޮއިކުރަމެވެ."];
const PR02_SUB = ["ކޮއެސިވް ޕްރެކްޓިސް: ސީދާގޮތުން ނުވަތަ ނުސީދާގޮތުން މީހަކަށް ނުވަތަ ބަޔަކަށް، ނުވަތަ މީހެއްގެ ނުވަތަ ބަޔެއްގެ މުދަލަށް ގެއްލުންދީ، ނުވަތަ ގެއްލުންދޭނެކަމުގެ ބިރުދައްކައިގެން އެ ކޮންޓްރެކްޓެއް ތަންފީޒުކުރުމުގައި އެބަޔަކަށް ހުރަސްއެޅުމަށް މަސައްކަތްކުރުން.", "ކޮލޫސިވް ޕްރެކްޓިސް: ބީލަން އިވެލުއޭޓްކުރާ ފަރާތުން ބީލަމުގައި ބައިވެރިވާ އެހެން ފަރާތެއް ނުވަތަ ފަރާތްތަކާއި ގުޅިގެން ދައުލަތުގެ އޮފީހަކަށް އޮޅުވާލުމަށް މަސައްކަތްކުރުމާއި، އެ ބީލަމެއް ވަކި ފަރާތަކަށް ނިންމުމަށް މަސައްކަތްކުރުން.", "ކޮރަޕްޓް ޕްރެކްޓިސް: ބީލަން އިވެލުއޭޓްކުރާ ފަރާތުން އިވެލުއޭޓް ކުރުމުގައި ޕްރޮކިއުމަންޓުގެ މަރުޙަލާތަކަށް ނުވަތަ ކޮންޓްރެކްޓް ތަންފީޒުކުރުމުގައި، މުވައްޒަފުންގެ މަސައްކަތްތަކަށް ނުފޫޒު ފޯރުވުމުގެ ގޮތުން އަގެއް ހުރި އެއްޗެއް ދިނުމާއި، ދިނުމަށް ހުށަހެޅުމާއި، ލިބިގަތުމާއި، ސީދާގޮތުން ނުވަތަ ނުސީދާގޮތުން އެހީތެރިވެ ދިނުމާއި، ބައިވެރިވުން.", "ފްރޯޑިއުލަންޓް ޕްރެކްޓިސް: ބީލަން އިވެލުއޭޓްކުރާ ފަރާތުން އިވެލުއޭޓް ކުރުމުގައި މަޢުލޫމާތު އޮޅުވާލުމާއި، މަޢުލޫމާތަށް އުނިއިތުރު ގެނައުން.", "އޮބްސްޓްރަކްޓިވް ޕްރެކްޓިސް: ބީލަން އިވެލުއޭޓްކުރާ ފަރާތުން އިވެލުއޭޓް ކުރުމުގައި ގަސްދުގައި ހެއްކެއް ނައްތާލުމާއި، ލިޔުންތަކަށް ބަދަލުގެނައުމާއި، ކަމެއް ފޮރުވުމަށް މަސައްކަތްކުރުމާއި، ތަޙުޤީޤަށް ދޮގުމަޢުލޫމާތު ދިނުމާއި، ހިނގަމުންދާ ތަޙުޤީޤެއް ލަސްވެދާފަދަ ޢަމަލެއް ހިންގުމާއި، ހިންގަން އުޅުމާއި، ކޮރަޕްޝަންފަދަ އެއްވެސް ޢަމަލެއް ހިންގުމާއި، ބިރުދެއްކުމާއި، ރުޅިއެރުވުމާއި، ތަޙުޤީޤު ކުރިޔަށް ގެންދިޔުމަށް ދަތިކުރުން."];
function pr02Pdf(p, view = true) {
  const F = OFF(), E = pdfEsc, mem = (p.committees.eval || []).filter(m => !m.onLeave);
  if (!mem.length) return xt("Add the Evaluation Committee members first", "err");
  const dt = p.evaluation || today(), off = m => m.officeDv || F.memberOfficeDv || F.officeDv || "";
  const ltr = s2 => E(s2).replace(/\(?[A-Za-z0-9][A-Za-z0-9()\/.\-]*[A-Za-z0-9)]/g, x => `<bdi dir="ltr">${x}</bdi>`);
  const srcs = mem.map(m => `<div class="yh"><img src="data:image/png;base64,${EMBLEM_PNG}" alt=""><div class="o1">${E(F.nameDv || F.officeDv)}</div><div class="o2">${E(F.islandDv)}، ${E(F.countryDv)}</div><div class="ttl">ބީލަން/މަޝްރޫޢޫ އިވެލުއޭޓްކުރާ ފަރާތުގެ އިޤުރާރު</div></div>
  <table class="pt2"><tr><th>ބީލަން/މަޝްރޫޢު ނަން:</th><td colspan="3">${E(p.nameDv || p.name || "")}</td></tr>
  <tr><th>ބީލަން/މަޝްރޫޢު ނަންބަރު:</th><td><bdi dir="ltr" class="en">${E(p.ref || "")}</bdi></td><th>އިޢުލާނު ނަންބަރު:</th><td><bdi dir="ltr" class="en">${E(p.advertNo || "")}</bdi></td></tr></table>
  <div class="dc"><b class="u">އިޤުރާރު:</b><p>${ltr(PR02_INTRO)}</p><ul>${PR02_POINTS.map((t, i) => `<li>${ltr(t)}${i === PR02_POINTS.length - 1 ? `<ul class="o">${PR02_SUB.map(x => `<li>${ltr(x)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ul></div>
  <table class="pt2 mb"><tr><td colspan="2" class="g"><b>އިވެލުއޭޓް ކުރާ މެންބަރުގެ:</b></td></tr>
  <tr><td>ނަން: ${E(noTitle(m.nameDv || m.name || ""))}</td><td>އައި.ޑީ ކާޑު ނަންބަރު: <bdi dir="ltr" class="en" data-ed="mem:${p.id}:${p.committees.eval.indexOf(m)}:idCard">${E(m.idCard || "")}</bdi></td></tr>
  <tr><td>އޮފީސް: ${E(off(m))}</td><td>މަޤާމު: <span data-ed="mem:${p.id}:${p.committees.eval.indexOf(m)}:designationDv">${E(m.designationDv || m.designation || "")}</span></td></tr>
  <tr><td>ސޮއި:</td><td>ތާރީޚު: ${E(dvDate(dt))}</td></tr></table>`);
  const foot = `<div class="tag">PR-02</div><div class="ft yft"><span class="pn">ސަފުހާ <b class="pi"></b> - <b class="pt"></b></span><span class="ft2">ބީލަން/މަޝްރޫޢޫ އިވެލުއޭޓްކުރާ ފަރާތުގެ އިޤުރާރު</span></div>`;
  const css = `body{color:#000}.sheet{padding:11mm 11mm 0}
  .tag{position:absolute;top:30mm;left:13mm;border:1.5px solid #c0392b;color:#7f7f7f;font:700 11px Arial,sans-serif;padding:5px 12px}
  .yh{text-align:center;margin-bottom:8px}.yh img{height:42px;display:block;margin:0 auto}.yh .o1{font-size:12.5px;margin-top:2px}.yh .o2{font-size:11.5px;margin-top:2px}.ttl{font-size:15px;font-weight:700;margin-top:8px}
  table{border-collapse:collapse;width:100%}.pt2 th,.pt2 td{border:1px solid #9ca3af;padding:calc(6px * var(--k,1)) 8px;font-size:calc(12px * var(--k,1));text-align:right;vertical-align:middle;line-height:1.7}
  .pt2 th{background:#f2f2f2;font-weight:700;width:20%}.en{font:12.5px Arial,sans-serif}
  .dc{border:1px solid #9ca3af;border-top:0;padding:8px 10px;font-size:calc(11.4px * var(--k,1));line-height:1.9}.dc p{margin:3px 0 4px;text-align:justify}.dc ul{margin:0;padding-right:18px}.dc li{text-align:justify}.dc ul.o{list-style:circle;padding-right:22px}.u{text-decoration:underline}
  .mb{border-top:0}.mb td{width:50%;height:calc(32px * var(--k,1))}.mb td.g{background:#f2f2f2}
  .yft{display:flex;justify-content:space-between;align-items:center;font-size:11px;left:20mm;right:20mm}.yft .pn{margin:0;text-align:right;color:#000;font-size:11px}.yft .pn b{font:700 12px Arial,sans-serif}`;
  pdfPrint({ view, fit: true, title: "PR-02 Declarations — " + p.ref, fname: "PR-02 - Declaration of evaluation committee", srcs, foot, css, toast: "Choose “Save as PDF” in the print window to download the declarations" });
}

// ----- PR-03 Project summary sheet, exactly like the council's form: one per award item of a Bid Committee
// meeting (PR-03 tag, emblem and office, title, meeting / agenda / date, project details and budget by year,
// Iulaan and bids, any earlier Bid Committee decision, recommendation of award, declaration and the prepared /
// checked / approved signatures).
async function pr03Pdf(m, view = true, quiet = false, pid = null) {
  const F = OFF(), E = pdfEsc, d0 = meetingData(m), EV = m.kind === "eval", rows = (d0.projects || []).filter(r => EV || isDec(r)).filter(onlyP(pid));
  if (!rows.length) return xt(EV ? "This meeting has no project" : "This meeting has no award, variation or time extension item", "err");
  const S0 = m.pr03 || {}, prep = DVI(S0.prep || secDefault("eval")), chk = DVI(S0.chk || F.pr03Chk || ""), apr = DVI(S0.apr || F.pr03Apr || "");
  if (!(quiet && m.pr03)) {
    if (!(await form("PR-03 Project summary — " + (m.ref || ""), [["Prepared by (ތައްޔާރުކުރީ)", prep], ["Checked by (ޗެކްކުރީ)", chk], ["Approved for the agenda by (އެޖެންޑާ ކުރުމަށް ހުއްދަ ދެއްވި)", apr]], { top: kbToggle() }))) return;
    save(() => { m.pr03 = { prep: prep.value.trim(), chk: chk.value.trim(), apr: apr.value.trim() }; F.pr03Chk = chk.value.trim(); F.pr03Apr = apr.value.trim(); });
  }
  const S = m.pr03, seq = d0.meeting_seq || "", dsh = iso => isISO(iso) ? iso.slice(8, 10) + "-" + iso.slice(5, 7) + "-" + iso.slice(0, 4) : "-";
  const L = v => `<bdi dir="ltr">${E(v)}</bdi>`, dash = v => v === "" || v == null ? "-" : v;
  const srcs = rows.flatMap(r => { const p = PRJ().find(x => x.ref === r.ref_no) || {}, d = dataFor(p); typeof roundData === "function" && roundData(p, d);
    const bm = EV ? (() => { const M = MEETS().filter(x => x.kind === "bid" && mItems(x).some(it => it.projectId === p.id)).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))[0]; return M ? { seq: mSeq(M), no: mItems(M).findIndex(it => it.projectId === p.id) + 1 } : null; })() : null;
    const AW = EV || r.is_award, w = winner(p) || {}, est = p.estimate, y = Number((p.advertised || m.date || today()).slice(0, 4)), B = p.bidders || [];
    const yrs = [y, y + 1, y + 2].map(Y => [Y, Y === y && est != null ? ht(est) : "-"]);
    return `<div class="yh"><img src="data:image/png;base64,${EMBLEM_PNG}" alt=""><div class="o1">${E(F.nameDv || F.officeDv)}</div><div class="o2">${E(F.islandDv)}، ${E(F.countryDv)}</div><div class="ttl">މައްސަލައިގެ ޚުލާޞާ ކަރުދާސް</div><div class="t2">ޕްރޮޖެކްޓް ޚުލާޞާ ${E(y)}</div></div>
    <table class="ps"><colgroup><col style="width:23%"><col style="width:9%"><col style="width:9%"><col style="width:14%"><col style="width:9%"><col style="width:36%"></colgroup>
    <tr><th>ޖަލްސާ ނަންބަރު:</th><td colspan="2" class="c">${L(EV ? (bm ? Number(bm.seq) || bm.seq : "") : Number(seq) || seq)}</td><th>އެޖެންޑާ ނަންބަރު:</th><td class="c">${L(EV ? (bm && bm.no ? String(bm.no).padStart(2, "0") : "") : String(r.no).padStart(2, "0"))}</td><td>ތާރީޚު: ${L(dsh(p.evaluation || S.date || (EV ? m.date : "")))}</td></tr>
    <tr class="tall"><th>ޕްރޮޖެކްޓް ނަންބަރު:</th><td colspan="2" class="en">${L(p.ref || "")}</td><th>ޕްރޮޖެކްޓުގެ ނަން:</th><td colspan="2">${E(p.nameDv || p.name || "")}</td></tr>
    <tr><th>ކްލަޔަންޓްގެ ނަން:</th><td colspan="5">${E(F.shortDv || F.officeDv || "")}</td></tr>
    <tr><th>ފަންޑިންގ އެޖެންސީ:</th><td colspan="5">${E(p.funding || F.shortDv || F.officeDv || "")}</td></tr>
    <tr><th>މަސައްކަތުގެ ސްކޯޕް (ތަފުސީލުކޮށް):</th><td colspan="5">${E(d.scope_dv || p.nameDv || "")}</td></tr>
    <tr><th>ހަމަޖެހިފައިވާ ޖުމުލަ ބަޖެޓް:</th><td colspan="2">${L(dash(est == null ? "" : ht(est)))}</td><th>ލަފާ ކުރެވޭ ޚަރަދު:</th><td colspan="2">${L(dash(est == null ? "" : ht(est)))}</td></tr>
    </table><table class="ps yr"><colgroup><col style="width:23%"><col style="width:18%"><col style="width:14%"><col style="width:18%"><col style="width:9%"><col style="width:18%"></colgroup><tr>${yrs.map(([Y, v]) => `<th>${Y}:</th><td>${L(v)}</td>`).join("")}</tr></table>
    <table class="ps"><colgroup><col style="width:23%"><col style="width:27%"><col style="width:22%"><col style="width:28%"></colgroup>
    <tr><th>އިޢުލާނު ކުރެވުނު އަދަދު:</th><td>${L(d.iulaan_count || "01")}</td><th>އިޢުލާނު ކުރެވުނު ތާރީޚު:</th><td>${E(dvDate(p.advertised) || "-")}</td></tr>
    <tr><th>ޝައުގުވެރިކަން ފާޅުކުރި އަދަދު:</th><td>${L(String(d.registered_count || 0).padStart(2, "0"))}</td><th>ބީލަން ހުށަހެޅި އަދަދު:</th><td>${L(String(B.length).padStart(2, "0"))}</td></tr>
    <tr><th>ބީލަން ހުށަހެޅި ފަރާތްތައް:</th><td colspan="3">${B.map(b => E(b.vendor || "")).join("<br>")}</td></tr>
    <tr class="tall"><th>އިތުރު ތަފުސީލު:</th><td colspan="3" data-ed="note:${r.no - 1}">${richOr(r.item_note || "", E)}</td></tr></table>
    <div class="cap">މިމަސައްކަތް ކުރިން ބިޑު ކޮމިޓީއަށް ހުށަހަޅާފައިވާނަމަ:</div>
    <table class="ps"><colgroup><col style="width:23%"><col style="width:27%"><col style="width:22%"><col style="width:28%"></colgroup>
    <tr><th>ހުށަހެޅުނު ޖަލްސާގެ ނަންބަރު:</th><td>${L(dash(d.prev_meeting_no))}</td><th>ހުށަހެޅުނު ތާރީޚު:</th><td>${L(dash(d.prev_meeting_date))}</td></tr>
    <tr class="tall"><th>ނިންމުނުގޮތުގެ ތަފުސީލު:</th><td colspan="3">${E(dash(d.prev_decision_dv))}</td></tr></table>
    <div class="cap">ރިކޮމެންޑޭޝަން އޮފް އެވޯޑް:</div>
    <table class="ps"><colgroup><col style="width:40%"><col style="width:60%"></colgroup>
    <tr><th>އިވެލުއޭޝަނުން އެވޯޑް ކުރުމަށް ލަފާއަރުވާ ފަރާތް:</th><td>${E(AW ? vendorOf(p).nameDv || w.vendor || "" : d.contractor_name_dv || p.vendor || "")}</td></tr>
    <tr><th>އެފަރާތުން ޖީ.އެސް.ޓީއާއެކު ހުށަހަޅާ އަގު:</th><td>${AW ? (w.amount == null ? "" : L(ht(w.amount)) + " ދިވެހި ރުފިޔާ") : r.contract_after_variation ? L(r.contract_after_variation) + " ދިވެހި ރުފިޔާ" : ""}</td></tr>
    <tr><th>މަސައްކަތް ނިންމުމަށް ހުށަހަޅާފައިވާ މުއްދަތު:</th><td>${AW ? (w.duration != null && w.duration !== "" ? E(w.duration) + " ދުވަސް" : "") : (r.variation_days || r.item_days) ? E(r.variation_days || r.item_days) + " ދުވަސް" : ""}</td></tr></table>
    @@SPLIT@@<table class="ps sg"><colgroup><col style="width:30%"><col style="width:70%"></colgroup>
    <tr><td colspan="2" class="g"><b>އިޤުރާރު:</b> މި ފޯމާއި އެކު އެއްއުރަކޮށްފައިވާ މަޢުލޫމާތުތަކަކީ ބީލަންވެރިޔާ ނުވަތަ އޮފީހަކުން ނުވަތަ އިވެލުއޭޓުކުރި ފަރާތްތަކުން ހުށަހެޅި ގޮތަށް އުނި އިތުރުކުރުމެއްނެތި ހުށަހަޅާފައިވާ ތެދު އަދި ސައްޙަ މަޢުލޫމަތުތަކެއް ކަމަށް ސޮއިކުރަމެވެ.</td></tr>
    ${[["ތައްޔާރުކުރީ:", S.prep], ["ޗެކްކުރީ:", S.chk], ["އެޖެންޑާ ކުރުމަށް ހުއްދަ ދެއްވި: (ޕްރޮކިޔުމަންޓް ގެ މަސްއޫލިއްޔަތާ ހަވާލުވެ ހުންނަ ފަރާތް)", S.apr]].map(([a, n]) => `<tr class="tall"><th>${a}</th><td><span class="nm">ނަން: ${E(n || "")}</span><span>ސޮއި:</span></td></tr>`).join("")}</table>`.split("@@SPLIT@@"); });
  const foot = `<div class="tag">PR-03</div><div class="ft yft"><span class="pn">ސަފުހާ <b class="pi"></b> - <b class="pt"></b></span><span class="ft2">މައްސަލައިގެ ޚުލާޞާ ކަރުދާސް</span></div>`;
  const css = `body{color:#000}.sheet{padding:13mm 13mm 0}
  .tag{position:absolute;top:6mm;left:12mm;border:1.5px solid #c0392b;color:#7f7f7f;font:700 11px Arial,sans-serif;padding:5px 12px}
  .yh{text-align:center;margin-bottom:6px}.yh img{height:38px;display:block;margin:0 auto}.yh .o1{font-size:12.5px;margin-top:2px}.yh .o2{font-size:11.5px;margin-top:2px}.ttl{font-size:15px;font-weight:700;margin-top:6px}.t2{font-size:13px;margin-top:2px}
  table{border-collapse:collapse;width:100%;margin-bottom:12px}.ps th,.ps td{border:1px solid #9ca3af;padding:calc(4px * var(--k,1)) 7px;font-size:calc(12px * var(--k,1));text-align:right;vertical-align:top;line-height:1.75}
  .ps th{background:#d9d9d9;font-weight:400;font-style:italic}.ps.yr{margin-top:-13px}.ps.yr td,.ps.yr th{border-top:0}.ps td.c{text-align:center}.ps{table-layout:fixed}.en{font:12px Arial,sans-serif;white-space:nowrap;letter-spacing:-.2px}.ps tr.tall td,.ps tr.tall th{height:calc(44px * var(--k,1))}.ps.sg{margin-top:16mm}.ps.sg th,.ps.sg td{font-size:12.5px;padding:6px 8px}.ps.sg tr.tall td,.ps.sg tr.tall th{height:60px}
  .cap{font-size:12px;font-style:italic;margin:4px 0 2px}.sg td.g{background:#d9d9d9}.sg td{display:table-cell}.sg .nm{display:inline-block;min-width:60%}
  .yft{display:flex;justify-content:space-between;align-items:center;font-size:11.5px;left:20mm;right:20mm;border-top:1px solid #000;padding-top:4px}.yft .pn{margin:0;text-align:right;color:#000;font-size:11.5px}.yft .pn b{font:700 12px Arial,sans-serif}`;
  pdfPrint({ view, fit: true, title: "PR-03 Project summary — " + (m.ref || ""), fname: "PR-03 - Project summary sheet" + (rows.length === 1 ? " " + String(rows[0].no).padStart(2, "0") : ""), srcs, foot, css, toast: "Choose “Save as PDF” in the print window to download the project summary" });
}
