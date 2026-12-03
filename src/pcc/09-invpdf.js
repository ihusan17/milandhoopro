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
