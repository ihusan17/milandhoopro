// Work Completion Report as a PDF (same style as the bid checklist): council letterhead on page 1, project
// details, timeline, inspection, payment summary, time & retention, items supplied, snag list, council
// statement, inspection team and contractor signatures, QR code, then the photos with captions and dates.
// Built from the project each time, so it is always up to date.
const blobDataUrl = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
const u8DataUrl = (u8, mime) => blobDataUrl(new Blob([u8], { type: mime }));
const wcrPhotosAll = p => (Z().pfiles || []).filter(f => f.projectId === p.id && f.kind === "Photo");
// Photos chosen for the report (in order); none chosen: the latest 6 photos of the project.
function wcrPhotos(p) {
  const all = wcrPhotosAll(p), sel = (p.wcrPhotos || []).map(id => all.find(f => f.id === id)).filter(Boolean);
  return sel.length ? sel : all.slice().sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 6).reverse();
}
// What must be filled in before the report can be made.
function wcrMissing(p) {
  const m = [];
  !p.done && m.push("Completion date (Completion › Mark completed)");
  !p.vendor && m.push("Contractor (Edit project)");
  p.contract == null && m.push("Contract value (Edit project)");
  !(p.inspectors || []).length && m.push("Inspection team (add at least one inspector)");
  !wcrPhotosAll(p).length && m.push("Photos of the finished work (Completion › Photos for the report)");
  return m;
}
const dash = iso => iso && /^\d{4}-\d\d-\d\d/.test(iso) ? iso.slice(8, 10) + "-" + iso.slice(5, 7) + "-" + iso.slice(0, 4) : "";
// "… ފޯރުކޮށްދިނުން" → "… ފޯރުކޮށްދިނުމުގެ"; otherwise add ގެ.
const dvOf = s2 => { s2 = String(s2 || "").trim(); return /ން$/.test(s2) ? s2.replace(/ން$/, "މުގެ") : s2 + "ގެ"; };
// "<contractor> އިން ވަނީ <work>ގެ މަސައްކަތް … ނިންމާފައެވެ." (drops "within the agreement period" when late).
function wcStatement(p, d) {
  const E = pdfEsc, con = d.contractor_name_dv || p.vendor || "", late = p.due && p.done && p.done > p.due;
  return `"${E(con)}" އިން ވަނީ ${E(dvOf(p.nameDv || p.name || ""))} މަސައްކަތް، ދީފައިވާ މަޢުލޫމާތާއި އެއްގޮތަށް މިކައުންސިލުން ޤަބޫލުކުރާ ފެންވަރަށް${late ? "" : "، އެއްބަސްވުމުގެ މުއްދަތު ތެރޭގައި"} ${p.type === "Goods" ? "ފޯރުކޮށްދީ ނިންމާފައެވެ" : "ނިންމާފައެވެ"}.`;
}
async function wcrPdf(p, view = false) {
  const miss = wcrMissing(p);
  if (miss.length) return Mt("Completion report — fill these in first", o("ul", { class: "pcc-miss" }, miss.map(x => o("li", {}, x))), [{ label: "OK", value: true, primary: true }]);
  xt("Preparing the completion report…");
  const d = dataFor(p), F = OFF(), E = pdfEsc, N = PDF_NAVY;
  // Letterhead: Office settings › Letterhead image, else the bundled council letterhead.
  let lh = "data:image/png;base64," + LETTERHEAD_PNG;
  if (F.letterhead) { try { lh = await u8DataUrl(await fget(F.letterhead), "image/png"); } catch (e) {} }
  const work = p.nameDv || p.name || "", con = d.contractor_name_dv || p.vendor || "", reg = d.contractor_reg_no;
  const late = p.due && p.done && p.done > p.due ? dDiff(p.due, p.done) : 0, early = p.due && p.done && p.done < p.due ? dDiff(p.done, p.due) : 0;
  const docRef = code => ((Z().pdocs || []).filter(x => x.projectId === p.id && x.code === code && x.ref).sort((a, b) => String(b.at).localeCompare(String(a.at)))[0] || {}).ref || "";
  const wcrNo = docRef("WCR"), wclNo = p.wclRef || docRef("WCL");
  const refs = [["ރިޕޯޓް ނަންބަރު", wcrNo], ["އިޢުލާން ނަންބަރު", p.advertNo], ["ނިންމިކަމުގެ ސިޓީ", wclNo]].filter(x => x[1]);
  const sec = t => `<div class="sec keep">${t}</div>`;
  const ltr = v => `<span dir="ltr">${E(v)}</span>`;
  // ----- page 1 -----
  const top = `<div class="lh first"><img src="${lh}" alt=""></div><div class="ttl first"><b>މަސައްކަތް ނިންމިކަމުގެ ރިޕޯޓް</b><span>${E(d.completion_date_dv || "")}</span></div>`;
  const refBox = refs.length ? `<div class="refs" style="grid-template-columns:repeat(${refs.length},1fr)">${refs.map(([a, b]) => `<div><small>${a}</small><b>${E(b)}</b></div>`).join("")}</div>` : "";
  const kv = [["މަސައްކަތް", E(work)], ["މަސައްކަތް ހަވާލުކުރި ފަރާތް", E(F.nameDv || F.officeDv)], ["މަސައްކަތް ކުރި ފަރާތް", E(con) + (reg ? " / " + ltr(reg) : "")], d.agreement_no ? ["އެގްރިމެންޓް ނަންބަރު", ltr(d.agreement_no)] : null,
    ["މަސައްކަތުގެ އަގު", ltr(d.contract_value) + (d.contract_value_words_dv ? ` (${E(d.contract_value_words_dv)})` : "")], d.last_invoice_no ? ["އިންވޮއިސް ނަންބަރު", ltr(d.last_invoice_no)] : null].filter(Boolean);
  const kvT = `<table class="kv split"><tbody>${kv.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join("")}</tbody></table>`;
  const tiles = [["ހަވާލުކުރި ތާރީޚް", d.handover_date_dv], ["މުއްދަތު", p.duration ? p.duration + " ދުވަސް" + (d.extension_days ? ` (+${d.extension_days})` : "") : ""], ["ނިންމަން ޖެހޭ ތާރީޚް", d.due_date_dv], ["ނިންމި ތާރީޚް", d.completion_date_dv]].filter(x => x[1]);
  const st = late ? `<div class="bad"><small>ހާލަތު</small><b>${late} ދުވަސް ލަސްވެފައި</b></div>` : `<div class="ok"><small>ހާލަތު</small><b>✓ ${early ? "މުއްދަތުގެ ކުރިން ނިމިފައި" : "މުއްދަތުގައި ނިމިފައި"}</b></div>`;
  const tilesH = `<div class="tiles" style="grid-template-columns:repeat(${tiles.length + 1},1fr)">${tiles.map(([a, b]) => `<div><small>${a}</small><b>${E(b)}</b></div>`).join("")}${st}</div>`;
  const tlPts = [["އިޢުލާން", p.advertised], ["ބިޑް ހުޅުވި", p.bidOpening], ["ހަވާލުކުރި", p.award], ["އެގްރިމެންޓް", p.agreement], ["ސައިޓް ހަވާލުކުރި", p.handover], ["ނިންމި", p.done]].filter(x => x[1]);
  const span = p.handover && p.due ? dDiff(p.handover, p.due) : null, used = p.handover && p.done ? dDiff(p.handover, p.done) : null, pct = span && used != null ? Math.min(100, Math.round(used / span * 100)) : null;
  const tl = tlPts.length > 1 ? sec("މަޝްރޫޢުގެ ތާރީޚުތައް") + `<div class="tl">${tlPts.map(([a, b]) => `<div><i></i>${a}<b>${dash(b)}</b></div>`).join("")}</div>`
    + (pct != null ? `<div class="bar"><div class="tr"><i style="width:${pct}%"></i></div><div class="lb"><span>${used} ދުވަސް ބޭނުންކުރި (${span} ދުވަހުން)</span><span class="${late ? "rd" : "ok2"}">${late ? late + " ދުވަސް ލަސްވެފައި" : early ? early + " ދުވަސް ކުރިން ނިމިފައި" : "މުއްދަތުގައި ނިމިފައި"}</span></div></div>` : "") : "";
  const insp = sec("އިންސްޕެކްޝަން") + `<table class="tb split"><thead><tr><th style="width:110px">ތާރީޚް</th><th>ތަފްޞީލް</th><th style="width:110px">ހާލަތު</th></tr></thead><tbody><tr><td>${ltr(dash(p.done))}</td><td>${E(work)}</td><td><span class="pill pg">ނިމިފައި</span></td></tr></tbody></table>`;
  // ----- money, time and retention -----
  const pt = payTotals(p), m = v => v == null ? "—" : ht(v), ext = (p.eots || []).reduce((a, e) => a + (Number(e.days) || 0), 0);
  const money = `<div>${sec("ފައިސާގެ ޚުލާޞާ")}<table class="mt"><tr><td>އެގްރިމެންޓް އަގު</td><td>${m(p.contract)}</td></tr><tr><td>ދައްކާފައި</td><td>${m(pt.totalPaid)}</td></tr>${retPct(p) ? `<tr><td>ރިޓެންޝަން (${retPct(p)}%)</td><td>${m(pt.retentionHeld || Math.round((p.contract || 0) * retPct(p) / 100))}</td></tr>` : ""}<tr class="t"><td>ދައްކަން ބާކީ</td><td>${m(pt.balance)}</td></tr></table></div>`;
  const timeR = `<div>${sec("މުއްދަތާއި ރިޓެންޝަން")}<table class="mt"><tr><td>މުއްދަތު އިތުރުކުރި</td><td>${ext} ދުވަސް</td></tr><tr><td>ލިކުއިޑޭޓެޑް ޑެމޭޖް</td><td>${d.penalty_amount && d.penalty_amount !== "-" ? E(d.penalty_amount) : "0.00"}</td></tr>${p.done && retPct(p) ? `<tr><td>ރިޓެންޝަން ދޫކުރެވޭނީ</td><td>${dash(mAdd(p.done, RET_MONTHS))}</td></tr>` : ""}</table></div>`;
  const two = `<div class="two">${money}${timeR}</div>`;
  const items = (p.wcrItems || []).filter(x => x.name);
  const itemsH = items.length ? sec("ހަވާލުކުރި ތަކެތި / މަސައްކަތުގެ ބައިތައް") + `<table class="tb2 split"><thead><tr><th style="width:30px">#</th><th>ތަފްޞީލް</th><th style="width:70px">އަދަދު</th><th style="width:90px">ހާލަތު</th></tr></thead><tbody>${items.map((x, i) => `<tr><td class="n">${i + 1}</td><td>${E(x.name)}</td><td class="n">${E(x.qty || "")}</td><td class="ok2">✓ ލިބިއްޖެ</td></tr>`).join("")}</tbody></table>` : "";
  const sn = p.snags || [];
  const snagH = sn.length ? sec("ފާހަގަކުރެވުނު ކަންކަން") + `<table class="tb2 split"><thead><tr><th style="width:30px">#</th><th>ކަންތައް</th><th style="width:110px">ހާލަތު</th></tr></thead><tbody>${sn.map((x, i) => `<tr><td class="n">${i + 1}</td><td>${E(x.text)}</td><td>${x.fixed ? '<span class="ok2">✓ ރަނގަޅުކޮށްފި</span>' : '<span class="rd">ރަނގަޅުކުރަންޖެހޭ</span>'}</td></tr>`).join("")}</tbody></table>` : "";
  // ----- statement and signatures -----
  const stmt = wcStatement(p, d);
  const council = sec("ކައުންސިލްގެ ފަރާތުން") + `<div class="note">${stmt}${p.completionRemarks ? `<div class="rm">${E(p.completionRemarks)}</div>` : ""}</div>`;
  const team = `<div class="two sigs2"><div>${sec("އިންސްޕެކްޝަން ޓީމް")}<table class="tb2"><tbody>${(p.inspectors || []).map(x => `<tr><td>${E(noTitle(x.nameDv || ""))}</td><td>${E(x.designationDv || "")}</td><td class="sl"></td></tr>`).join("")}<tr><td colspan="3" class="dt">ތާރީޚް: ${ltr(dash(p.done))}</td></tr></tbody></table></div>`
    + `<div>${sec("މަސައްކަތްކުރި ފަރާތުން")}<div class="boxes"><div><span>ސޮއި</span></div><div><span>ތައްގަނޑު</span></div></div></div></div>`;
  let qrH = "";
  try { const url = location.origin + location.pathname + "#/project/" + p.id; qrH = `<div class="qr"><img src="${await u8DataUrl(await qrPng(url), "image/png")}" alt=""><div><b>QR ކޯޑު</b><div>ސްކޭން ކުރުމުން ޕޯޓަލްގައި މި މަޝްރޫޢު ހުޅުވޭނެ</div><div class="u" dir="ltr">${E(p.ref)}</div></div></div>`; } catch (e) {}
  // ----- photos (two per row) -----
  const ph = wcrPhotos(p), caps = p.wcrCaps || {}, urls = [];
  for (const f of ph) { try { urls.push([f, await u8DataUrl(await fget(f.fileId), f.mime || "image/jpeg")]); } catch (e) {} }
  const rows = []; for (let i = 0; i < urls.length; i += 2) rows.push(urls.slice(i, i + 2));
  const photos = urls.length ? sec("މަސައްކަތް ނިމިފައިވާ ގޮތުގެ ފޮޓޯތައް") + rows.map((r, k) => `<div class="ph2">${r.map(([f, u], j) => `<figure><img src="${u}" alt=""><span class="num">${k * 2 + j + 1}</span><figcaption><span>${E(caps[f.id] || "")}</span><b>${dash(String(f.at || "").slice(0, 10))}</b></figcaption></figure>`).join("")}</div>`).join("") : "";
  const css = `.lh{margin:-11mm -11mm 0}.lh img{width:100%;display:block}.ttl{text-align:center;margin:4px 0 12px}.ttl b{display:block;font-size:19px;color:${N}}.ttl span{font-size:11.5px;color:#64748b}
  .sec{font-weight:700;color:${N};font-size:13.5px;margin:14px 0 7px;padding-bottom:5px;border-bottom:1px solid ${N}}
  .refs{display:grid;gap:7px;margin-bottom:2px}.refs div{border:1px solid #e2e8f0;border-radius:7px;padding:5px 9px}.refs small{display:block;color:#64748b;font-size:10px}.refs b{font:700 11.5px Arial,sans-serif;direction:ltr;display:block;text-align:right}
  .kv{width:100%;border-collapse:collapse}.kv th{width:190px;text-align:right;color:#64748b;font-weight:400;padding:6px 4px;border-bottom:1px solid #eef2f6;vertical-align:top}.kv td{padding:6px 4px;border-bottom:1px solid #eef2f6;font-weight:700}
  .tiles{display:grid;gap:7px;margin-top:10px}.tiles div{background:#f8fafc;border-radius:7px;padding:7px 9px}.tiles small{display:block;color:#64748b;font-size:10px}.tiles b{font-size:12px}.tiles .ok{background:#e8eef6}.tiles .ok b{color:${N}}.tiles .bad{background:#fdecec}.tiles .bad b{color:#b91c1c}
  .tl{display:flex;align-items:flex-start;margin:6px 0 2px}.tl div{flex:1;text-align:center;position:relative;font-size:10.5px;color:#475569}.tl div::before{content:"";position:absolute;top:7px;left:50%;right:-50%;height:2px;background:#cbd5e1}.tl div:first-child::before{display:none}
  .tl i{display:block;width:14px;height:14px;border-radius:50%;background:${N};margin:0 auto 4px;position:relative;z-index:1;border:2px solid #fff;box-shadow:0 0 0 1px ${N}}.tl b{display:block;font:700 10.5px Arial,sans-serif;color:#1f2937;direction:ltr}
  .bar{margin-top:10px;background:#f8fafc;border-radius:8px;padding:8px 10px}.bar .tr{height:10px;border-radius:6px;background:#e2e8f0;overflow:hidden}.bar .tr i{display:block;height:100%;background:linear-gradient(270deg,${N},#3fb39a);margin-right:0}.bar .lb{display:flex;justify-content:space-between;font-size:10.5px;color:#475569;margin-top:5px}
  .tb,.tb2{width:100%;border-collapse:collapse;border-top:2px solid ${N}}.tb th,.tb2 th{color:${N};text-align:right;padding:6px 5px;border-bottom:1px solid #cbd5e1;font-size:11.5px}.tb td,.tb2 td{padding:7px 5px;border-bottom:1px solid #eef2f6;font-size:12px}td.n{font:700 11.5px Arial,sans-serif;text-align:center}
  .two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.mt{width:100%;border-collapse:collapse}.mt td{padding:6px 4px;border-bottom:1px solid #eef2f6}.mt td:last-child{text-align:left;font:700 12px Arial,sans-serif;direction:ltr}.mt tr.t td{border-top:2px solid ${N};font-weight:700;color:${N}}
  .ok2{color:#15803d;font-weight:700}.rd{color:#b91c1c;font-weight:700}
  .note{background:#f8fafc;border-right:3px solid ${N};padding:10px 12px;line-height:1.9;border-radius:4px}.note .rm{margin-top:6px;color:#475569}
  .sigs2 .sec{margin-top:12px}td.sl{width:90px;border-bottom:1px dashed #94a3b8!important}td.dt{color:#64748b;font-size:11px}
  .boxes{display:grid;grid-template-columns:1fr 1fr;gap:10px}.boxes div{border:1px dashed #cbd5e1;border-radius:8px;height:78px;position:relative}.boxes span{position:absolute;bottom:6px;right:10px;color:#94a3b8;font-size:11px}
  .qr{display:flex;gap:12px;align-items:center;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px;margin-top:12px}.qr img{width:74px;height:74px}.qr b{color:${N}}.qr div div{font-size:11px;color:#64748b}.qr .u{font:600 10.5px Arial,sans-serif}
  .ph2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}.ph2 figure{margin:0;border-radius:8px;overflow:hidden;background:#f1f5f9;position:relative}.ph2 img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block}
  .ph2 figcaption{padding:5px 8px;font-size:11px;display:flex;justify-content:space-between;gap:8px;background:#f8fafc;min-height:24px}.ph2 figcaption b{font:700 10.5px Arial,sans-serif;color:#64748b}.ph2 .num{position:absolute;top:8px;right:8px;width:22px;height:22px;line-height:22px;text-align:center;border-radius:50%;background:${N};color:#fff;font:700 11px Arial,sans-serif}`;
  const body = top + refBox + sec("މަޝްރޫޢުގެ މަޢުލޫމާތު") + kvT + tilesH + tl + insp + two + itemsH + snagH + council + team + qrH + photos;
  pdfPrint({ view, title: "Completion report — " + p.ref, fname: "Completion Report " + (p.ref || ""), srcs: [body], rep: pdfSlimHead("މަސައްކަތް ނިންމިކަމުގެ ރިޕޯޓް", d.completion_date_dv || ""), css, toast: "Choose “Save as PDF” in the print window to download the completion report" });
  audit(p, "Completion report (PDF) made");
}
// Completion tab: choose photos (with captions) and list the items supplied, then make the PDF.
async function wcrPhotoPick(p) {
  const all = wcrPhotosAll(p).sort((a, b) => String(a.at).localeCompare(String(b.at)));
  if (!all.length) return xt("No photos yet — press 📷 Add photos first", "err");
  const cur = new Set(p.wcrPhotos || []), caps = { ...(p.wcrCaps || {}) }, rows = [];
  const grid = o("div", { class: "pcc-wph" }, all.map(f => { const im = o("img", { alt: "" }), cb = o("input", { type: "checkbox", checked: cur.has(f.id) }), cap = o("input", { type: "text", dir: "rtl", lang: "dv", class: "dv", placeholder: "ކެޕްޝަން", value: caps[f.id] || "" });
    fget(f.fileId).then(u => { im.src = URL.createObjectURL(new Blob([u], { type: f.mime || "image/jpeg" })); }).catch(() => {}); rows.push([f, cb, cap]);
    return o("label", { class: "pcc-wph-it" }, im, o("div", { class: "row", style: { gap: "6px", alignItems: "center" } }, cb, o("span", { class: "small muted" }, fd(String(f.at || "").slice(0, 10)))), cap); }));
  if (!(await Mt("Photos for the completion report", [o("p", { class: "muted small" }, "Tick the photos to include, in the order shown, and type a short caption. With none ticked, the latest 6 photos are used."), grid], [{ label: "Cancel", value: false }, { label: "Save", value: true, primary: true }]))) return;
  save(() => { need("projects"); p.wcrPhotos = rows.filter(r => r[1].checked).map(r => r[0].id); const c = {}; rows.forEach(([f, , cap]) => { cap.value.trim() && (c[f.id] = cap.value.trim()); }); p.wcrCaps = c; }, "Photos saved");
}
// Upload photos of the finished work straight from the Completion tab (added to the project's photos and,
// when photos were already chosen for the report, to that choice).
async function wcrAddPhotos(p) {
  const files = await new Promise(res => { const i = o("input", { type: "file", accept: "image/*", multiple: true, style: { display: "none" } }); i.addEventListener("change", () => { res([...i.files]); i.remove(); }); document.body.append(i); i.click(); });
  if (!files.length) return;
  xt("Adding " + files.length + " photo" + (files.length === 1 ? "" : "s") + "…");
  const before = new Set(wcrPhotosAll(p).map(f => f.id)); await addPhotos(p, files);
  const added = wcrPhotosAll(p).filter(f => !before.has(f.id));
  save(() => { need("projects"); (p.wcrPhotos || []).length && (p.wcrPhotos = [...p.wcrPhotos, ...added.map(f => f.id)]); audit(p, added.length + " completion photo(s) added"); }, added.length + " photo" + (added.length === 1 ? "" : "s") + " added");
}
async function wcrItemsEdit(p) {
  const ta = o("textarea", { rows: 10, dir: "rtl", lang: "dv", class: "dv", style: { width: "100%" }, value: (p.wcrItems || []).map(x => x.name + (x.qty ? " | " + x.qty : "")).join("\n") });
  if (!(await Mt("Items supplied / parts of the work", [o("p", { class: "muted small" }, "One item per line. Add the quantity after a |, e.g. ކުނި ފޮށި | 4"), ta], [{ label: "Cancel", value: false }, { label: "Save", value: true, primary: true }]))) return;
  save(() => { need("projects"); p.wcrItems = ta.value.split("\n").map(l => l.split("|")).map(([a, b]) => ({ name: (a || "").trim(), qty: (b || "").trim() })).filter(x => x.name); }, "Items saved");
}
function wcrCard(p) {
  const ed = can("projects"), miss = wcrMissing(p), nPh = wcrPhotos(p).length, nIt = (p.wcrItems || []).length;
  return card("Completion report (PDF)", o("p", { class: "muted small" }, "Made from the project each time — letterhead, details, timeline, inspection, payments, items, snag list, signatures, QR code and photos."),
    miss.length ? o("div", { class: "pcc-miss-box" }, o("b", {}, "Still needed:"), o("ul", {}, miss.map(x => o("li", {}, x)))) : o("p", { class: "small", style: { color: "#15803d", fontWeight: 600 } }, "✓ Ready"),
    o("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", marginTop: "8px" } },
      btn("👁 View report", () => wcrPdf(p, true).catch(e => xt(e.message, "err")), "primary"),
      btn("📄 PDF", () => wcrPdf(p).catch(e => xt(e.message, "err"))),
      ed ? btn("📷 Add photos", () => wcrAddPhotos(p), "small") : null,
      ed ? btn(`🖼 Photos for the report (${nPh})`, () => wcrPhotoPick(p), "small") : null,
      ed ? btn(`☰ Items supplied (${nIt})`, () => wcrItemsEdit(p), "small") : null));
}

// ----- Work Completion Letter (PDF), same style: letterhead, number, details, how it was completed, dates, signature.
function wclMissing(p) {
  const m = [];
  !p.done && m.push("Completion date (Completion › Mark completed)");
  !p.vendor && m.push("Contractor (Edit project)");
  p.contract == null && m.push("Contract value (Edit project)");
  return m;
}
// Letter number, date and who signs. A number taken from the Letters series is used up (never reused).
async function wclSetup(p) {
  const peek = refPeek("letter", p), F = OFF();
  const ref = I(p.wclRef || peek, { dir: "ltr" }), dt = D(p.wclDate || today()), nm = DVI(p.wclSigner || F.headName || ""), tt = DVI(p.wclSignerTitle || F.headTitleDv || "");
  if (!(await form("Completion letter — number, date and signature", [o("p", { class: "muted small", style: { gridColumn: "1/-1" } }, "The next number in the Letters series is filled in; change it if the letter already has a number."), ["Letter number", ref], ["Letter date", dt], ["Signed by (name)", nm], ["Post", tt]], { top: kbToggle(), check: () => { if (!ref.value.trim()) throw err("Type the letter number"); if (!dt.value) throw err("Choose the date"); } }))) return false;
  save(() => { need("projects"); const r = ref.value.trim(); r === peek && !p.wclRef ? (p.wclRef = refNext("letter", p)) : (p.wclRef = r); p.wclDate = dt.value; p.wclSigner = nm.value.trim(); p.wclSignerTitle = tt.value.trim(); audit(p, "Completion letter number " + p.wclRef); }, "Saved");
  return true;
}
async function wclPdf(p, view = false) {
  const miss = wclMissing(p);
  if (miss.length) return Mt("Completion letter — fill these in first", o("ul", { class: "pcc-miss" }, miss.map(x => o("li", {}, x))), [{ label: "OK", value: true, primary: true }]);
  if (!p.wclRef && !(await wclSetup(p))) return;
  const d = dataFor(p), F = OFF(), E = pdfEsc, N = PDF_NAVY, ltr = v => `<span dir="ltr">${E(v)}</span>`;
  let lh = "data:image/png;base64," + LETTERHEAD_PNG;
  if (F.letterhead) { try { lh = await u8DataUrl(await fget(F.letterhead), "image/png"); } catch (e) {} }
  const reg = d.contractor_reg_no, con = d.contractor_name_dv || p.vendor || "";
  const rows = [["މަސައްކަތް", E(p.nameDv || p.name || "")], ["މަސައްކަތް ކުރި ފަރާތް", E(con) + (reg ? " / " + ltr(reg) : "")], d.agreement_no ? ["އެގްރިމެންޓް ނަންބަރު", ltr(d.agreement_no)] : null,
    ["މަސައްކަތުގެ އަގު", ltr(d.contract_value) + (d.contract_value_words_dv ? ` (${E(d.contract_value_words_dv)})` : "")], d.handover_date_dv ? ["މަސައްކަތް ހަވާލުކުރި ތާރީޚް", E(d.handover_date_dv)] : null,
    p.duration ? ["މަސައްކަތުގެ މުއްދަތު", p.duration + " ދުވަސް (ބަންދު ދުވަސްތައް ހިމަނައިގެން)" + (d.extension_days ? ` + ${d.extension_days} ދުވަސް އިތުރުކުރި` : "")] : null,
    d.due_date_dv ? ["މަސައްކަތް ނިންމަން ޖެހޭ ތާރީޚް", E(d.due_date_dv)] : null, ["މަސައްކަތް ނިންމި ތާރީޚް", E(d.completion_date_dv)], ["މަސައްކަތް ނިންމި ގޮތް", wcStatement(p, d)]].filter(Boolean);
  const ld = p.wclDate || today();
  const body = `<div class="lh first"><img src="${lh}" alt=""></div>
  <div class="no"><span>ނަންބަރު:</span> <b dir="ltr">${E(p.wclRef)}</b></div>
  <div class="ttl"><b>މަސައްކަތް ނިންމިކަމުގެ ލިޔުން</b></div>
  <table class="kv"><tbody>${rows.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join("")}</tbody></table>
  <div class="dt"><div>${E(hijri(ld))}</div><div>${E(dvDate(ld))}</div></div>
  <div class="sg"><div class="sp"></div><b>${E(p.wclSigner || F.headName || "")}</b><span>${E(p.wclSignerTitle || F.headTitleDv || "")}</span></div>`;
  const css = `.lh{margin:-11mm -11mm 0}.lh img{width:100%;display:block}.no{margin:10px 0 4px;font-size:12.5px}.no span{color:#64748b}.no b{font:700 12.5px Arial,sans-serif}
  .ttl{text-align:center;margin:14px 0 14px}.ttl b{display:inline-block;font-size:19px;color:${N};padding-bottom:6px;border-bottom:2px solid ${N}}
  .kv{width:100%;border-collapse:collapse;border-top:2px solid ${N}}.kv th{width:200px;text-align:right;color:#475569;font-weight:400;padding:8px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top;background:#f8fafc}.kv td{padding:8px 8px;border-bottom:1px solid #e2e8f0;font-weight:700;line-height:1.9}
  .dt{margin-top:28px;text-align:center;line-height:1.9;font-size:12.5px}
  .sg{margin-top:20px;width:240px;text-align:center;margin-left:0;margin-right:auto}.sg .sp{height:70px;border-bottom:1px dashed #94a3b8;margin-bottom:6px}.sg b{display:block;font-size:13.5px}.sg span{color:#64748b;font-size:12px}`;
  pdfPrint({ view, title: "Completion letter — " + p.ref, fname: "Completion Letter " + (p.ref || ""), srcs: [body], css, toast: "Choose “Save as PDF” in the print window to download the completion letter" });
  audit(p, "Completion letter (PDF) made");
}
function wclCard(p) {
  const ed = can("projects"), miss = wclMissing(p);
  return card("Completion letter (PDF)", o("p", { class: "muted small" }, p.wclRef ? `Letter ${p.wclRef} · ${fd(p.wclDate)}` : "Gets the next number in the Letters series the first time it is made."),
    miss.length ? o("div", { class: "pcc-miss-box" }, o("b", {}, "Still needed:"), o("ul", {}, miss.map(x => o("li", {}, x)))) : null,
    o("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", marginTop: "8px" } },
      btn("👁 View letter", () => wclPdf(p, true).catch(e => xt(e.message, "err")), "primary"),
      btn("📄 PDF", () => wclPdf(p).catch(e => xt(e.message, "err"))),
      ed ? btn("✎ Number, date & signature", () => wclSetup(p), "small") : null));
}
