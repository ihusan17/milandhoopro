// Standing committees (the council's usual Bid / Evaluation Committee) and members on leave.
// A member on leave is shown on the attendance row with the reason in one merged cell, shaded light grey,
// in the columns from {leave} to the end of the row; {absent_mark} cells show "-" shaded the same.

const LEAVE_TEXTS = ["ޗުއްޓީ", "ސަފަރު", "ބަލި ޗުއްޓީ", "ރަސްމީ ދަތުރު"];
// The council's Bid Committee (from the list sent on 10.11.2026). Check the spellings under Setup › Standing committees.
const STANDING_BID = [
  { nameDv: "އަލްފާޟިލް މުޙައްމަދު ރަޝީދު", designationDv: "ކައުންސިލް އޮފިސަރ", role: "Chair" },
  { nameDv: "އަލްފާޟިލް އިބްރާހީމް ސަލާމް", designationDv: "ސ. ކައުންސިލް އޮފިސަރ", role: "Member" },
  { nameDv: "އަލްފާޟިލާ މާލާ ޝަފާރް", designationDv: "ސ. ކައުންސިލް އޮފިސަރ", role: "Member" },
  { nameDv: "އަލްފާޟިލް އަޙްމަދު ޝަފާޒް", designationDv: "ސ. ފައިނޭންސް އޮފިސަރ", role: "Member" },
  { nameDv: "އަލްފާޟިލް އަޙްމަދު ސާމް", designationDv: "ފައިނޭންސް އޮފިސަރ", role: "Member" },
];
const STAND = () => (Z().standing = Z().standing && typeof Z().standing === "object" ? Z().standing : { bid: [], eval: [] });
const copyMembers = L2 => (L2 || []).map(m => ({ ...JSON.parse(JSON.stringify(m)), id: uid() + Math.random(), onLeave: false, leaveText: "" }));

// One member as template data (used by projects and meetings).
// Name without the honorific (އަލްފާޟިލް / އަލްފާޟިލާ / ޖަނާބު) for minutes and lists.
const TITLE_RE = /^\s*((?:(?:އަލްފާޟިލް|އަލްފާޟިލާ|ޖަނާބު|ފަޟީލަތުލް|ޑރ\.?|Mr\.?|Ms\.?|Mrs\.?|Dr\.?)\s+)+)/;
const noTitle = s => String(s || "").replace(TITLE_RE, "");
// Titles are kept apart from the name (Setup › Standing committees › Title). Only the invitation prints them.
const TITLES_DV = ["އަލްފާޟިލް", "އަލްފާޟިލާ", "ޑރ.", "ޖަނާބު"];
const titleOf = m => (m && (m.titleDv || ((String(m.nameDv || "").match(TITLE_RE) || [])[1] || "").trim())) || "";
const withTitle = m => [titleOf(m), noTitle(m.nameDv || m.name || "")].filter(Boolean).join(" ");
// One time: names typed with a title ("އަލްފާޟިލް އަޙްމަދު …") are split into title + name, on the standing
// committees, every project's committees and every meeting's members (so they still match each other).
function splitTitles(z) {
  if ((z.titlesV || 0) >= 1) return false;
  const fix = L => (Array.isArray(L) ? L : []).forEach(m => { const t = ((String(m.nameDv || "").match(TITLE_RE) || [])[1] || "").trim(); if (t) { m.titleDv = m.titleDv || t; m.nameDv = noTitle(m.nameDv); } });
  const st = z.standing || {}; fix(st.bid); fix(st.eval);
  (z.projects || PRJ() || []).forEach(p => { p.committees && (fix(p.committees.bid), fix(p.committees.eval)); });
  (z.meetings || []).forEach(m => fix(m.members));
  z.titlesV = 1; return true;
}
function memberData(m, i) {
  const leave = !!m.onLeave, lt = m.leaveText || LEAVE_TEXTS[0];
  return { no: i + 1, member_no: i + 1, member_name: m.name || m.nameDv || "", member_name_dv: m.nameDv || m.name || "", member_short_dv: noTitle(m.nameDv || m.name || ""), member_title_dv: titleOf(m), member_full_dv: withTitle(m), member_id_card: m.idCard || "", member_office_dv: m.officeDv || OFF().memberOfficeDv, member_designation: m.designation || "", member_designation_dv: m.designationDv || m.designation || "", member_role: m.role || "Member", member_role_dv: ROLEDV[m.role || "Member"] || "",
    on_leave: leave ? "Yes" : "", leave_text: leave ? lt : "", leave: leave ? "⟦L⟧" + lt : "", absent_mark: leave ? "⟦G⟧-" : "", present: leave ? "" : "✓", __leave: leave };
}

// Numbered placeholders for tables with fixed rows: {bid_m1_name_dv}, {bid_m3_designation_dv}, {eval_m2_leave}…
function numberedMembers(d, k, list) {
  // Present / absent lists (numbered within each list) and side-by-side attendance rows.
  const L = list || [], pres = L.filter(m => !m.__leave).map((m, i) => Object.assign({}, m, { no: i + 1 })), abs = L.filter(m => m.__leave).map((m, i) => Object.assign({}, m, { no: i + 1 }));
  const chair = L.find(m => m.member_role === "Chair") || {};
  Object.assign(d, { [k + "_present"]: pres, [k + "_absent"]: abs, [k + "_present_count"]: pres.length, [k + "_absent_count"]: abs.length, [k + "_chair_dv"]: chair.member_name_dv || "", [k + "_chair_short_dv"]: chair.member_short_dv || "",
    [k + "_attendance"]: Array.from({ length: Math.max(pres.length, abs.length) }, (_, i) => ({ no: i + 1, present_name_dv: (pres[i] || {}).member_short_dv || "", present_full_dv: (pres[i] || {}).member_name_dv || "", absent_name_dv: (abs[i] || {}).member_short_dv || "", absent_full_dv: (abs[i] || {}).member_name_dv || "", absent_reason: (abs[i] || {}).leave_text || "" })) });
  L.forEach((m, i) => { const p = `${k}_m${i + 1}_`; Object.assign(d, { [p + "short_dv"]: m.member_short_dv, [p + "name"]: m.member_name, [p + "name_dv"]: m.member_name_dv, [p + "id_card"]: m.member_id_card, [p + "office_dv"]: m.member_office_dv, [p + "designation"]: m.member_designation, [p + "designation_dv"]: m.member_designation_dv, [p + "role"]: m.member_role, [p + "role_dv"]: m.member_role_dv, [p + "leave"]: m.leave, [p + "absent_mark"]: m.absent_mark, [p + "leave_text"]: m.leave_text }); });
  return d;
}
// Word post-processing for leave rows: merge from the {leave} cell to the end of the row, shade, centre.
function leaveCells(u8, byName = []) {
  const zip = new (LIB().PizZip)(u8); let changed = false;
  const SHD = '<w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/>';
  const shade = tc => tc.replace(/<w:shd [^>]*\/>/g, "").replace(/<w:tcPr>([\s\S]*?)<\/w:tcPr>/, (a, b) => "<w:tcPr>" + (/<w:vAlign/.test(b) ? b.replace(/<w:vAlign/, SHD + "<w:vAlign") : b + SHD) + "</w:tcPr>").replace(/<w:tc>(?!\s*<w:tcPr>)/, "<w:tc><w:tcPr>" + SHD + "</w:tcPr>");
  const span = tc => Number((/<w:gridSpan w:val="(\d+)"/.exec(tc) || [])[1] || 1), width = tc => Number((/<w:tcW w:w="(\d+)"/.exec(tc) || [])[1] || 0);
  const center = tc => tc.replace(/<w:p(\s[^>]*)?>(?!\s*<w:pPr>)/g, m => m + "<w:pPr></w:pPr>").replace(/<w:pPr>/g, '<w:pPr><w:jc w:val="center"/>').replace(/(<w:jc w:val="center"\/>[\s\S]*?)<w:jc w:val="[^"]*"\/>/g, "$1");
  docxParts(zip).forEach(n => {
    const x0 = zip.file(n).asText(), plain = s => decodeEnt(s.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
    // Templates with fixed member rows (no {leave}): find the row with the member's name; after the name and
    // designation cells, the next empty cell gets "-" and the remaining empty cells merge into the reason.
    const x = !byName.length || /⟦L⟧/.test(x0) ? x0 : x0.replace(/<w:tr[ >][\s\S]*?<\/w:tr>/g, tr => {
      const cells = [...tr.matchAll(/<w:tc\b[\s\S]*?<\/w:tc>/g)].map(c => c[0]), txt = cells.map(plain);
      const who = byName.find(b => b.names.some(nm => txt.some(t => t.includes(nm))));
      if (!who) return tr;
      const ni = txt.findIndex(t => who.names.some(nm => t.includes(nm))), rest = [];
      for (let i = ni + 2; i < cells.length; i++) rest.push(i);
      if (rest.length < 2 || rest.some(i => txt[i] !== "" && txt[i] !== "-") || /<w:gridSpan w:val="([2-9]|\d\d)"/.test(cells.slice(ni + 2).join(""))) return tr;
      const run = text => '<w:r><w:rPr><w:rtl/></w:rPr><w:t xml:space="preserve">' + xmlEsc(text) + "</w:t></w:r>";
      const put = (tc, text) => (/<w:p\b[^>]*\/>/.test(tc) && !/<w:p(?:\s[^>]*[^/])?>/.test(tc.replace(/<w:pPr>|<w:p\b[^>]*\/>/g, ""))
        ? tc.replace(/<w:p\b([^>]*)\/>/, (m, a) => "<w:p" + a + ">" + run(text) + "</w:p>")
        : tc.replace(/(<w:p(?:\s[^>]*[^/])?>(?:\s*<w:pPr>[\s\S]*?<\/w:pPr>)?)([\s\S]*?)(<\/w:p>)/, (m, a, b, c) => a + run(text) + c));
      cells[rest[0]] = put(cells[rest[0]].replace(/<w:t[^>]*>-<\/w:t>/, "<w:t></w:t>"), "⟦G⟧-"); cells[rest[1]] = put(cells[rest[1]], "⟦L⟧" + who.text);
      let k = 0; return tr.replace(/<w:tc\b[\s\S]*?<\/w:tc>/g, () => cells[k++]);
    });
    if (!/⟦[LG]⟧/.test(x)) return;
    // Columns under a grouped header (a header cell spanning 2+ columns, e.g. "signature | time").
    const groupsAt = off => {
      const t0 = x.lastIndexOf("<w:tbl>", off); if (t0 < 0) return [];
      const G = [];
      for (const r of x.slice(t0, off).matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)) {
        if (/⟦[LG]⟧/.test(r[0])) break;
        let col = 0;
        for (const c of r[0].matchAll(/<w:tc\b[\s\S]*?<\/w:tc>/g)) { const sp = span(c[0]); sp > 1 && plain(c[0]) && G.push([col, col + sp]); col += sp; }
      }
      return G;
    };
    const y = x.replace(/<w:tr[ >][\s\S]*?<\/w:tr>/g, (tr, off) => {
      if (!/⟦[LG]⟧/.test(tr)) return tr;
      let cells = [...tr.matchAll(/<w:tc\b[\s\S]*?<\/w:tc>/g)]; if (!cells.length) return tr;
      // A leave cell inside a group of columns merges from the group's first empty cell, and over the
      // empty grouped cells right before that group too (all signature/time boxes, not only the last pair).
      const li = cells.findIndex(c => c[0].includes("⟦L⟧")), G = groupsAt(off);
      if (li > 0 && G.length) {
        const colOf = i => cells.slice(0, i).reduce((a, c) => a + span(c[0]), 0), grouped = i => G.some(([a, b]) => colOf(i) >= a && colOf(i) < b);
        let j = li;
        while (j > 0 && grouped(j - 1) && grouped(j) && !plain(cells[j - 1][0]) && !/⟦G⟧/.test(cells[j - 1][0])) j--;
        if (j < li) { const L = cells[li][0], A = cells[j][0]; cells = cells.map((c, i) => i === j ? Object.assign([L], { index: c.index }) : i === li ? Object.assign([A], { index: c.index }) : c); }
      }
      const head = tr.slice(0, cells[0].index), tail = tr.slice(cells[cells.length - 1].index + cells[cells.length - 1][0].length);
      let out = [], merged = false;
      cells.forEach(({ 0: tc }, i) => {
        if (merged) return;
        if (tc.includes("⟦L⟧")) {
          const rest = cells.slice(i).map(c => c[0]), sp = rest.reduce((a, c) => a + span(c), 0), w = rest.reduce((a, c) => a + width(c), 0);
          let c = tc.replace(/⟦L⟧/g, "").replace(/<w:gridSpan [^>]*\/>/g, "");
          c = c.replace(/<w:tcW [^>]*\/>/, w ? `<w:tcW w:w="${w}" w:type="dxa"/><w:gridSpan w:val="${sp}"/>` : `<w:gridSpan w:val="${sp}"/>`);
          if (!/<w:gridSpan/.test(c)) c = c.replace(/<w:tcPr>/, `<w:tcPr><w:gridSpan w:val="${sp}"/>`);
          out.push(center(shade(c))); merged = true; return;
        }
        if (tc.includes("⟦G⟧")) { out.push(center(shade(tc.replace(/⟦G⟧/g, "")))); return; }
        out.push(tc);
      });
      changed = true;
      return head + out.join("") + tail;
    });
    zip.file(n, y);
  });
  return changed ? zip.generate({ type: "uint8array", compression: "DEFLATE" }) : u8;
}

// Templates page card: edit the standing committees.
function STANDCARD(n) {
  if (!can("templates")) return;
  const st = STAND();
  n.append(o("div", { class: "card" }, o("h3", {}, "Standing committees"), o("p", { class: "muted small" }, "The council's usual committees. Tick Default for the members ticked first in every new meeting (e.g. the 3 usual evaluators). New projects start with these members, and “Use the standing committee” copies them into a project. Mark members on leave per project or per meeting."),
    ...[["bid", "Bid Committee"], ["eval", "Evaluation Committee"]].map(([k, l]) => o("div", { style: { marginTop: "12px" } }, o("h4", {}, l), (st[k] || []).length ? tbl(["#", "Title", "Name", "Designation", "Role", "In new meetings", ""], st[k].map((m, i) => o("tr", {}, o("td", {}, i + 1), o("td", { dir: "rtl", lang: "dv", class: "nowrap" }, titleOf(m) || o("span", { class: "muted" }, "—")), o("td", { dir: "rtl", lang: "dv" }, noTitle(m.nameDv || m.name), m.name && m.nameDv ? o("div", { class: "muted small", dir: "ltr" }, m.name) : null), o("td", { dir: "rtl", lang: "dv" }, m.designationDv || m.designation), o("td", {}, m.role || "Member"), o("td", {}, o("label", { class: "pcc-chk", title: "Ticked first when a new meeting is made (when nobody is marked, everyone is ticked)" }, o("input", { type: "checkbox", checked: !!m.def, onchange: e => save(() => { need("templates"); m.def = e.target.checked; }, e.target.checked ? "Ticked in new meetings" : "Not ticked in new meetings") }), " Default")), o("td", { class: "pcc-acts" }, btn("Edit", () => standEdit(k, m), "small"), btn("↑", () => save(() => { i && st[k].splice(i - 1, 0, st[k].splice(i, 1)[0]); }), "small"), btn("Remove", () => save(() => { st[k].splice(i, 1); }, "Removed"), "small"))))) : o("p", { class: "muted" }, "No members."),
      o("div", { class: "row", style: { gap: "8px", marginTop: "8px" } }, btn("Add member", () => standEdit(k, null), "small"), btn(`Copy into every project without ${l} members`, () => save(() => { let c = 0; PRJ().forEach(p => { if (!(p.committees[k] || []).length && (st[k] || []).length) { p.committees[k] = copyMembers(st[k]); audit(p, l + " set from the standing committee"); c++; } }); xt(c + " project" + (c === 1 ? "" : "s") + " updated"); }), "small"))))));
}
async function standEdit(k, m, pre) {
  const x = m || pre || {}, ttl = DVI(titleOf(x), { list: "pcc-titles", placeholder: "e.g. އަލްފާޟިލް" }), nameDv = DVI(noTitle(x.nameDv)), name = I(x.name), desDv = DVI(x.designationDv), des = I(x.designation), idc = I(x.idCard || "", { placeholder: "e.g. A123456" }), off = DVI(x.officeDv || ""), role = S(["Chair", "Member", "Secretary"], x.role || "Member");
  if (!(await form((m ? "Edit" : "Add") + " standing " + (k === "bid" ? "Bid" : "Evaluation") + " Committee " + (/secretary/i.test(x.role || "") ? "secretary" : "member"), [["Title (Dhivehi) — printed on the invitation only", ttl], ["Name (Dhivehi) — without the title", nameDv], ["Name (English)", name], o("datalist", { id: "pcc-titles" }, TITLES_DV.map(t => o("option", { value: t }))), ["Designation (Dhivehi)", desDv], ["Designation (English)", des], ["ID card number", idc], ["Office (Dhivehi) — empty: the default in Office settings", off], ["Role", role]], { top: kbToggle(), check: () => { if (!nameDv.value.trim() && !name.value.trim()) throw err("Type the name"); } }))) return;
  const typed = nameDv.value.trim(), tFound = ((typed.match(TITLE_RE) || [])[1] || "").trim(), v = { titleDv: ttl.value.trim() || tFound, nameDv: noTitle(typed), name: name.value.trim(), designationDv: desDv.value.trim(), designation: des.value.trim(), idCard: idc.value.trim(), officeDv: off.value.trim(), role: role.value };
  // Projects keep their own copy of the members: offer to change this member in every project that lists them.
  const same = y => (x.nameDv && y.nameDv === x.nameDv) || (!x.nameDv && x.name && y.name === x.name);
  const hits = m ? PRJ().filter(p => (p.committees && p.committees[k] || []).some(same)) : [];
  const upd = hits.length && (await Mt("Also change on projects?", o("p", {}, `This member is also on ${hits.length} project${hits.length === 1 ? "" : "s"}. Each project keeps its own copy of the committee, so the change does not reach them by itself.`), [{ label: "Only the standing list", value: false }, { label: `Change on ${hits.length} project${hits.length === 1 ? "" : "s"} too`, value: true, primary: true }]));
  save(() => { need("templates"); const st = STAND(); if (v.role === "Chair") (st[k] || []).forEach(y => { y !== m && y.role === "Chair" && (y.role = "Member"); }); if (upd) hits.forEach(p => { const L = p.committees[k]; L.forEach(y => { if (same(y)) { Object.assign(y, v); } else if (v.role === "Chair" && y.role === "Chair") y.role = "Member"; }); audit(p, (k === "bid" ? "Bid" : "Evaluation") + " Committee member changed from the standing committee", v.nameDv || v.name); }); if (m) Object.assign(m, v); else (st[k] = st[k] || []).push(v); }, upd ? `Saved · ${hits.length} project${hits.length === 1 ? "" : "s"} updated` : "Saved");
}
// Leave toggles used in the member and meeting forms.
function leaveFields(m) {
  const cb = o("input", { type: "checkbox", checked: !!m.onLeave }), txt = o("input", { type: "text", dir: "rtl", lang: "dv", class: "dv", list: "pcc-leave", value: m.onLeave ? m.leaveText || LEAVE_TEXTS[0] : LEAVE_TEXTS[0], style: { maxWidth: "180px" } });
  const sync = () => { txt.style.display = cb.checked ? "" : "none"; }; cb.addEventListener("change", sync); sync();
  return { cb, txt, el: o("span", { class: "pcc-leave" }, o("datalist", { id: "pcc-leave" }, LEAVE_TEXTS.map(t => o("option", { value: t }))), o("label", { class: "pcc-chk" }, cb, " On leave"), txt), read: () => ({ onLeave: cb.checked, leaveText: cb.checked ? txt.value.trim() || LEAVE_TEXTS[0] : "" }) };
}
// First run: set the standing Bid Committee and give it to every project that has no Bid Committee yet.
// Evaluation Committee members as in the council's PR-02 declarations; ID card numbers are typed in the portal.
const STANDING_EVAL = [
  { nameDv: "އަލްފާޟިލް އަޙްމަދު ނަޖީބު", designationDv: "ކައުންސިލް އެގްޒެކެޓިވް", role: "Member" },
  { nameDv: "އަލްފާޟިލް އަޙްމަދު އަތީޤް", designationDv: "ކައުންސިލް އޮފިސަރ", role: "Member" },
  { nameDv: "އަލްފާޟިލް މުޙައްމަދު އިޙުސާން", designationDv: "ސ.ކައުންސިލް އޮފިސަރ", role: "Member" }
];
function seedStanding(z) {
  const v = z.standingV || 0; if (v >= 2) return false;
  const st = STAND(), fill = (k, list, label) => { if (!(st[k] || []).length) st[k] = JSON.parse(JSON.stringify(list)); PRJ().forEach(p => { if (!p.seed && !(p.committees[k] || []).length) { p.committees[k] = copyMembers(st[k]); audit(p, label + " set from the standing committee"); } }); };
  v < 1 && fill("bid", STANDING_BID, "Bid Committee");
  fill("eval", STANDING_EVAL, "Evaluation Committee");
  z.standingV = 2; return true;
}
