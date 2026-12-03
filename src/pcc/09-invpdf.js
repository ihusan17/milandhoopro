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
  const F = OFF(), E = pdfEsc, N = PDF_NAVY, IT = mItems(m), mem = m.members || [];
  if (!IT.length) return xt("Add the projects of this meeting first", "err");
  let lh = "data:image/png;base64," + LETTERHEAD_PNG;
  if (F.letterhead) { try { lh = await u8DataUrl(await fget(F.letterhead), "image/png"); } catch (e) {} }
  const text = m.invText || bcInvDefault(m), d = bcInvDate(m);
  const projT = IT.length > 1 ? `<table class="pj"><thead><tr><th style="width:26px">#</th><th>މަސައްކަތް</th><th style="width:190px">އިޢުލާން</th></tr></thead><tbody>${IT.map((it, i) => { const p = prj(it.projectId) || {}; return `<tr><td class="n">${i + 1}</td><td>${E(p.nameDv || p.name || "")}</td><td><span dir="ltr">${E(p.advertNo || p.ref || "")}</span></td></tr>`; }).join("")}</tbody></table>` : "";
  const rows = (mem.length ? mem : [{}, {}, {}]).map((x, i) => `<tr><td class="n">${i + 1}</td><td>${E(noTitle(x.nameDv || x.name || ""))}</td><td>${E(x.designationDv || x.designation || "")}</td><td></td>${x.onLeave ? `<td colspan="2" class="lv">${E(x.leaveText || LEAVE_TEXTS[0])}</td><td colspan="2" class="lv">${E(x.leaveText || LEAVE_TEXTS[0])}</td>` : "<td></td><td></td><td></td><td></td>"}</tr>`).join("");
  const body = `<div class="lh first"><img src="${lh}" alt=""></div>
  <div class="no"><span>ނަމްބަރު:</span> <b dir="ltr">${E(m.ref || "")}</b></div>
  <div class="to">ބިޑް ކޮމެޓީގެ މެންބަރުންނަށް.</div>
  <p class="sal">ވެދުންސަލާމަށްފަހު ދަންނަވަމެވެ.</p>
  <p class="tx">${E(text).replace(/\(?[A-Za-z0-9][A-Za-z0-9()\/.\-·:,]*[A-Za-z0-9)]|\d/g, x => `<bdi dir="ltr">${x}</bdi>`)}</p>${projT}
  <p class="cl">އިޙްތިރާމް ޤަބޫލުކުރެއްވުން އެދެމެވެ.</p>
  <div class="dt"><div>${E(hijri(d))}</div><div>${E(dvDate(d))}</div></div>
  <div class="sg"><div class="kh">ޚާދިމްކުމް</div><div class="sp"></div><b>${E(m.invSigner || F.headName || "")}</b><span>${E(m.invSignerTitle || F.headTitleDv || "")}</span></div>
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
  const F = OFF(), std = bcInvDefault(m), ta = DVT(m.invText || std), sg = DVI(m.invSigner || F.headName || ""), st = DVI(m.invSignerTitle || F.headTitleDv || ""), dt = D(bcInvDate(m));
  ta.rows = 6; ta.style.width = "100%";
  const reset = btn("↺ Standard wording", () => { ta.value = std; }, "small");
  const go = await Mt("Bid Committee invitation — " + (m.ref || ""), [o("p", { class: "muted small" }, "The standard wording is filled in from the meeting. Change it only for this meeting if needed."), o("label", {}, "Invitation text"), ta, o("div", { style: { margin: "6px 0 10px" } }, reset),
    o("div", { class: "grid2" }, o("div", {}, o("label", {}, "Letter date"), dt), o("div", {}, o("label", {}, "Signed by"), sg), o("div", {}, o("label", {}, "Post"), st))],
    [{ label: "Cancel", value: false }, { label: "👁 View invitation", value: true, primary: true }]);
  if (!go) return;
  save(() => { need("pdocs"); const t = ta.value.trim(); m.invText = t && t !== std ? t : ""; m.invSigner = sg.value.trim() !== (F.headName || "") ? sg.value.trim() : ""; m.invSignerTitle = st.value.trim() !== (F.headTitleDv || "") ? st.value.trim() : ""; m.invDate = dt.value && dt.value !== bcInvDate({ ...m, invDate: "" }) ? dt.value : ""; });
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
  const d = meetingData(m), rows = d.projects || [], mem = m.members || [], pres = mem.filter(x => !x.onLeave), abs = mem.filter(x => x.onLeave);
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
    <tbody>${rows.map((r, i) => `<tr><td class="n">${i + 1}</td><td>${ltr(r.agenda_text_dv || "")}</td><td>${ltr(r.agenda_docs_dv || "")}</td></tr>`).join("")}</tbody></table>`;
  // One small table per item (moves to the next page as a whole); the heading table stays with the first item.
  const dis = `<table class="box ds keep dh"><tr><td colspan="3" class="g c b">މަޝްވަރާކުރެވުނު ކަންތައްތައް</td></tr><tr><td class="b n">#</td><td colspan="2" class="b">ތަފުސީލު</td></tr></table>`
    + rows.map((r, i) => `<table class="box ds di"><tr><td class="n b" rowspan="4">${i + 1}</td><td colspan="2" class="u">އެޖެންޑާ އައިޓަމް/މައްސަލަ</td></tr><tr><td class="dash">-</td><td><span class="u">މަޝްވަރާ ކުރެވުނު ކަންތައް:</span><br>${ltr(r.discussion_dv || "")}</td></tr><tr><td class="dash">-</td><td><span class="u">ނިންމުން:</span><br>${ltr(r.decision_dv || "")}</td></tr><tr class="sp"><td colspan="2"></td></tr></table>`).join("");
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
async function pr05Pdf(m, view = true) {
  const F = OFF(), E = pdfEsc, d0 = meetingData(m), rows = (d0.projects || []).filter(r => r.is_award);
  if (!rows.length) return xt("This meeting has no award item", "err");
  const mem = (m.members || []).filter(x => !x.onLeave), chair = mem.find(x => /chair/i.test(x.role || "")) || {}, sec = d0.meeting_secretary_dv || "";
  const yr = d0.meeting_year || (m.date || "").slice(0, 4), seq = Number(d0.meeting_seq) || "";
  const nm = x => E(noTitle(x.nameDv || x.name || "")), off = x => E(x.officeDv || F.memberOfficeDv || "");
  const ltr = s2 => E(s2).replace(/\(?[A-Za-z0-9][A-Za-z0-9()\/.\-·:,]*[A-Za-z0-9)]|\d/g, x => `<bdi dir="ltr">${x}</bdi>`);
  const dash = s2 => s2 === "" || s2 == null ? "-" : s2;
  const srcs = rows.map(r => { const p = PRJ().find(x => x.ref === r.ref_no) || {}, d = dataFor(p);
    const w = winner(p) || {}, amt = w.amount, est = p.estimate;
    const head = `<div class="yh"><img src="data:image/png;base64,${EMBLEM_PNG}" alt=""><div class="o1">${E(F.nameDv || F.officeDv)}</div><div class="o2">${E(F.islandDv)}، ${E(F.countryDv)}</div>
      <div class="t1">އެވޯޑް ޝީޓް/ ނިންމުން</div><div class="t2">ބިޑު ކޮމިޓީގެ <i>${E(yr)}</i> ވަނަ އަހަރުގެ <i>${E(seq)}</i> ވަނަ ޖަލްސާ</div></div>`;
    const tr = (a, b, c, e2) => c ? `<tr><th>${a}</th><td>${b}</td><th>${c}</th><td>${e2}</td></tr>` : `<tr><th>${a}</th><td colspan="3">${b}</td></tr>`;
    const det = `<table class="aw">${tr("ތާރީޚް:", `<bdi dir="ltr">${E(dash(d0.meeting_date ? d0.meeting_date.replace(/\./g, "-") : ""))}</bdi>`)}
      ${tr("ޖަލްސާ ނަންބަރު:", `<bdi dir="ltr" class="en">${E(m.ref || "")}</bdi>`, "ޕްރޮކިއުމަންޓް/މަޝްރޫޢު ނަންބަރު:", `<bdi dir="ltr" class="en">${E(p.ref || "")}</bdi>`)}
      ${tr("ޕްރޮކިއުމަންޓް/މަޝްރޫޢުގެ ނަން:", E(p.nameDv || p.name || ""))}
      ${tr("މަޝްރޫޢު ހިންގާ އޮފީސް:", E(F.memberOfficeDv || F.officeDv || ""))}
      ${tr("ހަމަޖެހިފައިވާ ޖުމުލަ ބަޖެޓް:", `<bdi dir="ltr">${E(dash(est == null ? "" : ht(est)))}</bdi>`, "ބަޖެޓުގެ ބާކީ:", `<bdi dir="ltr">${E(dash(d.budget_after_award))}</bdi>`)}
      ${tr("އިތުރަށް ބަޖެޓަށް ބޭނުންވާ ޖުމުލަ އަދަދު:", `<bdi dir="ltr">${E(dash(d.budget_extra_needed))}</bdi>`)}
      ${tr("މަސައްކަތް ހަވާލުކުރަން ހުށަހަޅާ ފަރާތް:", E(d.award_bidder || ""))}
      ${tr("މަސައްކަތް ނިންމަން ހުށަހަޅާ އަގު:", `<bdi dir="ltr">${E(dash(amt == null ? "" : ht(amt)))}</bdi>`, "މަސައްކަތް ނިންމަން ހުށަހަޅާ މުއްދަތު:", d.award_duration !== "" ? E(d.award_duration) + " ދުވަސް" : "-")}
      <tr><td colspan="4" class="dc"><b>ނިންމުން:</b> ${ltr(r.decision_dv || "")}</td></tr>
      <tr><td colspan="4" class="ex"><b>އިތުރު ތަފުސީލު:</b> ${ltr(r.item_note || "")}</td></tr></table>`;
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
  .aw td.dc{line-height:1.9}.aw td.ex{height:52px;vertical-align:top}.dl{margin-top:24px}.dl td.g{line-height:1.9}.dl th.s{width:15%;text-align:center}.dl tr.mr td{height:28px}
  .sg{margin-top:22px}.sg td{width:auto}
  .yft{display:flex;justify-content:space-between;align-items:center;font-size:12px;left:24mm;right:24mm}.yft .pn{margin:0;text-align:right;color:#000;font-size:12px}.yft .pn b{font:700 13px Arial,sans-serif}`;
  pdfPrint({ view, title: "PR-05 Award sheet — " + (m.ref || ""), fname: "PR-05 - Award sheet or decision" + (rows.length === 1 ? " - Agenda " + rows[0].no : ""), srcs, foot, css, toast: "Choose “Save as PDF” in the print window to download the award sheet" });
}

// ----- PR-12 Award Data Sheet, like the council's sheet: landscape, emblem and office, green title bar
// "AWARD DATA SHEET <year>", one row per award item of the meeting (project, client, awarded party, currency,
// price, award date, duration).
async function pr12Pdf(m, view = true) {
  const F = OFF(), E = pdfEsc, d0 = meetingData(m), rows = (d0.projects || []).filter(r => r.is_award);
  if (!rows.length) return xt("This meeting has no award item", "err");
  const yr = d0.meeting_year || (m.date || "").slice(0, 4);
  const body = `<div class="yh"><img src="data:image/png;base64,${EMBLEM_PNG}" alt=""><div class="o1">${E(F.nameDv || F.officeDv)}</div></div>
  <table class="ad split" dir="ltr"><thead><tr><th colspan="8" class="tt">AWARD DATA SHEET ${E(yr)}</th></tr>
  <tr><th style="width:34px">#</th><th style="width:22%">PROJECT NAME</th><th style="width:14%">CLIENT</th><th style="width:16%">AWARDED PARTY</th><th style="width:8%">CURRENCY</th><th style="width:12%">AWARDED PRICE</th><th style="width:10%">AWARDED DATE</th><th style="width:8%">DURATION</th></tr></thead>
  <tbody>${rows.map((r, i) => { const p = PRJ().find(x => x.ref === r.ref_no) || {}, w = winner(p) || {}, dt = p.award || m.date;
    return `<tr><td class="c">${i + 1}</td><td class="dv">${E(p.nameDv || p.name || "")}</td><td class="dv">${E(F.shortDv || F.officeDv || "")}</td><td class="dv">${E(vendorOf(p).nameDv || p.vendor || w.vendor || "")}</td><td class="dv c">ރުފިޔާ</td><td class="c n">${w.amount == null ? "" : E(ht(w.amount))}</td><td class="dv c">${E(dvDate(dt))}</td><td class="dv c">${w.duration != null && w.duration !== "" ? E(w.duration) + " ދުވަސް" : ""}</td></tr>`; }).join("")}</tbody></table>`;
  const css = `body{color:#000}.sheet{padding:12mm 10mm 0}.yh{text-align:center;margin:6px 0 10px}.yh img{height:46px;display:block;margin:0 auto}.yh .o1{font-size:13px;margin-top:4px}
  .ad{width:100%;border-collapse:collapse;border:1.5px solid #000}.ad th{background:#d8e4bc;font:700 12px Arial,sans-serif;padding:14px 6px;border:1px solid #000;text-align:center}.ad th.tt{font-size:19px;padding:10px;border-bottom:2px solid #000}
  .ad td{border:1px solid #000;padding:16px 8px;font-size:12.5px;vertical-align:middle}.ad td.dv{direction:rtl;text-align:right}.ad td.c{text-align:center}.ad td.n{font:13px Arial,sans-serif}`;
  pdfPrint({ view, land: true, title: "PR-12 Award Data Sheet — " + (m.ref || ""), fname: "PR-12 Award Data Sheet", srcs: [body], foot: "", css, toast: "Choose “Save as PDF” in the print window to download the award data sheet" });
}
