// Office settings: the office's own name, island, head of office and letterhead. Every built-in
// document, heading and default reads from here, so another office only changes these settings.
const OFFICE_DEFAULTS = {
  nameDv: "މިލަދުންމަޑުލު އުތުރުބުރީ މިލަންދޫ ކައުންސިލްގެ އިދާރާ", officeDv: "މިލަންދޫ ކައުންސިލްގެ އިދާރާ", shortDv: "މިލަންދޫ ކައުންސިލް",
  nameEn: "Milandhoo Council", islandDv: "ށ.މިލަންދޫ", countryDv: "ދިވެހިރާއްޖެ", placeDv: "މިލަންދޫ ކައުންސިލްގެ އިދާރާ",
  memberOfficeDv: "ށ. މިލަންދޫ ކައުންސިލް އިދާރާ", headName: "", headTitleDv: "ކައުންސިލްގެ ރައީސް", secretaryDv: "", secretaryEvDv: "", secretaries: [], phone: "6540063", email: "info@milandhoo.gov.mv", web: "milandhoo.gov.mv", social: "milandhoocouncil", footerDv: "", letterhead: ""
};
const OFF = () => { const z = Z(); z.office = Object.assign({}, OFFICE_DEFAULTS, z.office || {}); return z.office; };
// Swap the built-in Milandhoo wording for this office's own (used by the built-in sheet designs).
const offT = s => { const f = OFF(); return String(s).replace(/މިލަދުންމަޑުލު އުތުރުބުރީ މިލަންދޫ ކައުންސިލްގެ އިދާރާ/g, f.nameDv).replace(/މިލަންދޫ ކައުންސިލްގެ އިދާރާ/g, f.officeDv).replace(/ށ\. ?މިލަންދޫ/g, f.islandDv).replace(/މިލަންދޫ ކައުންސިލް/g, f.shortDv).replace(/ދިވެހިރާއްޖެ/g, f.countryDv); };
// Template fields: {office_name_dv}, {office_dv}, {office_short_dv}, {office_name_en}, {office_island_dv}…
function officeData(d) {
  const f = OFF();
  Object.assign(d, { office_name_dv: f.nameDv, office_dv: f.officeDv, office_short_dv: f.shortDv, office_name_en: f.nameEn, office_island_dv: f.islandDv, office_country_dv: f.countryDv, office_place_dv: f.placeDv,
    office_head_name: f.headName, office_head_title_dv: f.headTitleDv, office_secretary_dv: f.secretaryDv, office_phone: f.phone, office_email: f.email, office_web: f.web, office_footer_dv: f.footerDv });
  return d;
}
async function officeEdit() {
  const f = OFF(), el = {
    nameDv: DVI(f.nameDv), officeDv: DVI(f.officeDv), shortDv: DVI(f.shortDv), nameEn: I(f.nameEn), islandDv: DVI(f.islandDv), countryDv: DVI(f.countryDv), placeDv: DVI(f.placeDv), memberOfficeDv: DVI(f.memberOfficeDv),
    headName: DVI(f.headName), headTitleDv: DVI(f.headTitleDv), secretaryDv: S([], ""), secretaryEvDv: S([], ""), phone: I(f.phone), email: I(f.email), web: I(f.web), social: I(f.social || ""), footerDv: DVI(f.footerDv)
  };
  // Secretaries: one name per line; the defaults are picked from this list.
  const secTa = o("textarea", { rows: 3, dir: "rtl", lang: "dv", class: "dv", placeholder: "One name per line" }); secTa.value = secList().join("\n");
  const secOpts = () => { const L = secTa.value.split("\n").map(x => x.trim()).filter(Boolean); [[el.secretaryDv, f.secretaryDv], [el.secretaryEvDv, f.secretaryEvDv || f.secretaryDv]].forEach(([sel, v0]) => { const cur = sel.value || v0 || ""; sel.replaceChildren(o("option", { value: "" }, "— none —"), ...L.map(n => o("option", { value: n }, n))); sel.value = L.includes(cur) ? cur : ""; }); };
  secTa.addEventListener("input", secOpts); secOpts();
  let lh = f.letterhead || "";
  const lhImg = o("img", { class: "pcc-lh-prev", alt: "" }), lhInfo = o("span", { class: "muted small" });
  const showLh = () => { lhImg.style.display = lh ? "" : "none"; lh ? fget(lh).then(u => { lhImg.src = URL.createObjectURL(new Blob([u])); }).catch(() => {}) : null; lhInfo.textContent = lh ? "" : "No letterhead image: documents written in the portal use the State emblem and the office name above."; };
  const pick = btn("Upload letterhead image…", async () => { const file = await pickFile("image/png,image/jpeg"); if (!file) return; const u8 = new Uint8Array(await file.arrayBuffer()); lh = await fput(u8, { name: file.name, mime: file.type }); showLh(); }, "small");
  const clear = btn("Remove", () => { lh = ""; showLh(); }, "small");
  showLh();
  const ok = await form("Office settings", [
    o("p", { class: "muted small", style: { gridColumn: "1/-1" } }, "Used by documents written in the portal, the built-in evaluation sheets, page headings and defaults. Template fields: {office_name_dv}, {office_dv}, {office_island_dv}, {office_head_name}, {office_head_title_dv}…"),
    ["Office name — full, as on the letterhead", el.nameDv], ["Office name — short", el.officeDv], ["Office — very short", el.shortDv], ["Office name (English)", el.nameEn],
    ["Island", el.islandDv], ["Country", el.countryDv], ["Default meeting place", el.placeDv], ["Default office of committee members", el.memberOfficeDv],
    ["Head of office — name", el.headName], ["Head of office — title", el.headTitleDv], o("div", { style: { gridColumn: "1/-1" } }, o("label", {}, "Secretaries — write the Yaumiyya (one name per line)"), secTa), ["Default secretary — Bid Committee", el.secretaryDv], ["Default secretary — Evaluation Committee", el.secretaryEvDv], ["Phone", el.phone], ["E-mail", el.email], ["Website", el.web], ["Social media name (Facebook, X, Instagram, Telegram)", el.social], ["Footer line (Dhivehi)", el.footerDv],
    o("div", { style: { gridColumn: "1/-1" } }, o("label", {}, "Letterhead image (top of documents written in the portal)"), o("div", { class: "row", style: { gap: "8px", alignItems: "center" } }, pick, clear, lhInfo), lhImg)
  ], { top: kbToggle(), check: () => { if (!el.officeDv.value.trim()) throw err("Type the office name"); } });
  if (!ok) return;
  save(() => { need("templates"); const z = Z(); z.office = Object.assign({}, OFF(), Object.fromEntries(Object.entries(el).map(([k, e]) => [k, e.value.trim()])), { letterhead: lh, secretaries: secTa.value.split("\n").map(x => x.trim()).filter(Boolean) }); }, "Office settings saved");
}

// Secretaries list (Office settings) and the default for each committee.
const secList = () => { const f = OFF(), L = Array.isArray(f.secretaries) ? f.secretaries.slice() : []; [f.secretaryDv, f.secretaryEvDv].forEach(x => { x && !L.includes(x) && L.push(x); }); return L; };
const secDefault = k => { const f = OFF(); return (k === "eval" ? f.secretaryEvDv || f.secretaryDv : f.secretaryDv) || ""; };
// Dropdown of names, with "Other…" to type a name not on the list.
function secPick(v, list) {
  const L = list || secList(), sel = S([["", "— none —"], ...L.map(n => [n, n]), ...(v && !L.includes(v) ? [[v, v]] : []), ["@other", "Other… (type a name)"]], v || ""), txt = DVI("");
  const sync = () => { txt.style.display = sel.value === "@other" ? "" : "none"; }; sel.addEventListener("change", () => { sync(); sel.value === "@other" && txt.focus(); }); sync();
  return { el: o("div", { class: "pcc-secpick" }, sel, txt), read: () => sel.value === "@other" ? txt.value.trim() : sel.value };
}

// PR-03 signers: one list of names (Setup › PR-03 signers) and the usual person for each role.
const P3_ROLES = [["prep", "pr03Prep", "Prepared by", "ތައްޔާރުކުރީ"], ["chk", "pr03Chk", "Checked by", "ޗެކްކުރީ"], ["apr", "pr03Apr", "Approved for the agenda by", "އެޖެންޑާ ކުރުމަށް ހުއްދަ ދެއްވި"]];
// The PR-03 signers as people (title, name, designation), kept like committee members. Older setups kept a list of names.
const p3People = () => { const f = OFF(); if (!Array.isArray(f.pr03People)) { const L = Array.isArray(f.pr03Names) ? f.pr03Names.slice() : []; P3_ROLES.forEach(([, k]) => { f[k] && !L.includes(f[k]) && L.push(f[k]); }); f.pr03People = L.map(n => ({ nameDv: n })); } return f.pr03People; };
const p3List = () => { const f = OFF(), L = p3People().map(x => x.nameDv).filter(Boolean); P3_ROLES.forEach(([, k]) => { f[k] && !L.includes(f[k]) && L.push(f[k]); }); return L; };
async function p3Edit(x) {
  const y = x || {}, ttl = DVI(y.titleDv || "", { list: "pcc-titles", placeholder: "e.g. އަލްފާޟިލް" }), nm = DVI(y.nameDv || ""), des = DVI(y.designationDv || "");
  if (!(await form((x ? "Edit" : "Add") + " PR-03 signer", [["Title (Dhivehi)", ttl], ["Name (Dhivehi)", nm], ["Designation (Dhivehi)", des], o("datalist", { id: "pcc-titles" }, TITLES_DV.map(t => o("option", { value: t })))], { top: kbToggle(), check: () => { if (!nm.value.trim()) throw err("Type the name"); } }))) return;
  save(() => { need("templates"); const f = OFF(), L = p3People(), old = y.nameDv, v = { titleDv: ttl.value.trim(), nameDv: noTitle(nm.value.trim()), designationDv: des.value.trim() };
    if (x) { Object.assign(x, v); old && old !== v.nameDv && P3_ROLES.forEach(([, k]) => { f[k] === old && (f[k] = v.nameDv); }); } else L.push(v); }, "Saved");
}
const p3Default = r => { const f = OFF(); return r === "prep" ? f.pr03Prep || secDefault("eval") : r === "chk" ? f.pr03Chk || "" : f.pr03Apr || ""; };
function P3CARD(n) {
  if (!can("templates")) return;
  const f = OFF(), ta = o("textarea", { rows: 4, dir: "rtl", lang: "dv", class: "dv", placeholder: "One name per line" }); ta.value = p3List().join("\n");
  const sels = P3_ROLES.map(([r, k]) => S([], ""));
  const fill = () => { const L = ta.value.split("\n").map(x => x.trim()).filter(Boolean); sels.forEach((sel, i) => { const cur = sel.value || p3Default(P3_ROLES[i][0]); sel.replaceChildren(o("option", { value: "" }, "— none —"), ...L.map(x => o("option", { value: x }, x))); sel.value = L.includes(cur) ? cur : ""; }); };
  ta.addEventListener("input", fill); fill();
  n.append(o("div", { class: "card" }, o("h3", {}, "PR-03 signers"), o("p", { class: "muted small" }, "Names for the PR-03 Project summary (one per line) and who is chosen first in every new meeting. A meeting can still pick another name."),
    o("div", { class: "grid2" }, o("div", { style: { gridColumn: "1/-1" } }, o("label", {}, "Names"), ta), ...P3_ROLES.map(([r, k, en, dv], i) => o("div", {}, o("label", {}, `Default — ${en} (${dv})`), sels[i]))),
    o("div", { class: "row", style: { marginTop: "10px" } }, btn("Save", () => save(() => { need("templates"); const z = OFF(); z.pr03Names = ta.value.split("\n").map(x => x.trim()).filter(Boolean); P3_ROLES.forEach(([, k], i) => { z[k] = sels[i].value; }); }, "PR-03 signers saved"), "primary small"))));
}
