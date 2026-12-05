// Setup page (design A): a settings menu on the left, one section at a time on the right.
// Committees has three tabs: Bid Committee · Evaluation Committee · PR-03 signers.
let SETUP_S = "com", SETUP_T = "bid";
function SETUPPAGE(n) {
  if (!can("templates")) return n.append(o("div", { class: "alert warn" }, "Only administrators can change the setup."));
  const st = STAND(), F = OFF();
  const NAV = [["com", "👥", "Committees", (st.bid || []).length + (st.eval || []).length], ["num", "#", "Reference numbers"], ["off", "🏛", "Office details"], ["wd", "📝", "Agenda wording"], ["tr", "🌐", "Translations"]];
  const nav = o("div", { class: "pcc-su-nav" }), pane = o("div", { class: "pcc-su-pane" });
  const go = s => { SETUP_S = s; draw(); };
  const head = (t, p, ...acts) => o("div", { class: "pcc-su-hd" }, o("div", { class: "grow" }, o("h2", {}, t), p ? o("p", {}, p) : null), ...acts);
  const kv = (k, v) => o("div", { class: "pcc-su-kv" }, o("span", {}, k), o("b", /[ހ-޿]/.test(String(v || "")) ? { dir: "rtl", lang: "dv" } : {}, v || "—"));
  // ---- Committees
  const members = k => {
    const L = st[k] || [], lab = k === "bid" ? "Bid Committee" : "Evaluation Committee";
    if (!L.length) return o("div", { class: "pcc-su-empty" }, "No members yet — use ＋ Add member.");
    return o("div", { class: "pcc-su-list" }, o("div", { class: "pcc-su-mem h" }, o("span"), o("span", {}, "TITLE"), o("span", {}, "NAME"), o("span", {}, "DESIGNATION"), o("span", {}, "ROLE"), o("span", { title: "Ticked first in every new meeting (when nobody is marked, everyone is ticked)" }, "DEFAULT"), o("span")),
      ...L.map((m, i) => o("div", { class: "pcc-su-mem" }, o("span", { class: "pcc-su-av" }, String(i + 1)),
        o("span", { dir: "rtl", lang: "dv", class: "muted" }, titleOf(m) || "—"),
        o("span", {}, o("b", { dir: "rtl", lang: "dv" }, noTitle(m.nameDv || m.name || "")), m.name && m.nameDv ? o("small", { dir: "ltr" }, m.name) : null),
        o("span", { dir: "rtl", lang: "dv", class: "pcc-su-des" }, m.designationDv || m.designation || ""),
        o("span", {}, o("span", { class: "pcc-su-role" + (/chair/i.test(m.role || "") ? " ch" : "") }, m.role || "Member")),
        o("span", {}, o("input", { type: "checkbox", class: "pcc-sw", checked: !!m.def, title: lab + ": ticked first in new meetings", onchange: e => save(() => { need("templates"); m.def = e.target.checked; }, e.target.checked ? "Ticked first in new meetings" : "Not ticked first") })),
        o("span", { class: "pcc-su-act" }, btn("Edit", () => standEdit(k, m), "small"), i ? btn("↑", () => save(() => { need("templates"); L.splice(i - 1, 0, L.splice(i, 1)[0]); }), "small ghost") : o("span", { class: "pcc-su-sp" }),
          btn("✕", async () => { if (await jt(`Remove ${noTitle(m.nameDv || m.name || "this member")} from the standing ${lab}? Projects and meetings keep their own copy.`, "Remove")) save(() => { need("templates"); L.splice(i, 1); }, "Removed"); }, "small ghost pcc-su-x")))));
  };
  const p3Panel = () => {
    const ta = o("textarea", { rows: 5, dir: "rtl", lang: "dv", class: "dv", placeholder: "One name per line" }); ta.value = p3List().join("\n");
    const sels = P3_ROLES.map(() => S([], ""));
    const fill = () => { const L = ta.value.split("\n").map(x => x.trim()).filter(Boolean); sels.forEach((sel, i) => { const cur = sel.value || p3Default(P3_ROLES[i][0]); sel.replaceChildren(o("option", { value: "" }, "— none —"), ...L.map(x => o("option", { value: x }, x))); sel.value = L.includes(cur) ? cur : ""; }); };
    ta.addEventListener("input", fill); fill();
    return o("div", { class: "pcc-su-p3" }, o("div", { class: "pcc-su-p3n" }, o("label", {}, "Names (one per line)"), ta),
      o("div", { class: "pcc-su-p3d" }, ...P3_ROLES.map(([r, k, en, dv], i) => o("div", { class: "pcc-su-p3r" }, o("label", {}, en, o("small", { dir: "rtl", lang: "dv" }, dv)), sels[i])),
        btn("Save signers", () => save(() => { need("templates"); const z = OFF(); z.pr03Names = ta.value.split("\n").map(x => x.trim()).filter(Boolean); P3_ROLES.forEach(([, k], i) => { z[k] = sels[i].value; }); }, "PR-03 signers saved"), "primary")));
  };
  const comPane = () => {
    const T = [["bid", "Bid Committee", (st.bid || []).length], ["eval", "Evaluation Committee", (st.eval || []).length], ["p3", "PR-03 signers", p3List().length]];
    const k = SETUP_T, lab = k === "bid" ? "Bid Committee" : "Evaluation Committee";
    const acts = k === "p3" ? [] : [btn(`Copy into projects without ${lab} members`, () => save(() => { let c = 0; PRJ().forEach(p => { if (!(p.committees[k] || []).length && (st[k] || []).length) { p.committees[k] = copyMembers(st[k]); audit(p, lab + " set from the standing committee"); c++; } }); xt(c + " project" + (c === 1 ? "" : "s") + " updated"); }), "small"), btn("＋ Add member", () => standEdit(k, null), "small primary")];
    return [head("Committees", k === "p3" ? "Who signs the PR-03 Project summary. The defaults are chosen first in every new meeting; a meeting can still pick another name." : "The council's usual members. Default members are ticked first in every new meeting; new projects start with these members.", ...acts),
      o("div", { class: "pcc-su-seg" }, T.map(([t, l, c]) => o("button", { type: "button", class: t === k ? "on" : "", onclick: () => { SETUP_T = t; draw(); } }, l, o("i", {}, String(c))))),
      k === "p3" ? p3Panel() : members(k), k === "p3" ? null : o("p", { class: "pcc-su-hint" }, "Titles (e.g. އަލްފާޟިލް) are printed on the invitation only. Use ↑ to change the order.")];
  };
  const offPane = () => { const sec = secList();
    return [head("Office details", "The office name, head of office, secretaries, contact details and letterhead used on every paper.", btn("✎ Edit office details", () => officeEdit(), "small primary")),
      o("div", { class: "pcc-su-kvs" }, kv("Office name (full)", F.nameDv), kv("Office name (short)", F.officeDv), kv("Island", F.islandDv), kv("Meeting place", F.placeDv), kv("Head of office", [F.headName, F.headTitleDv].filter(Boolean).join(" · ")),
        kv("Secretaries", sec.join(" · ")), kv("Default secretary — Bid Committee", F.secretaryDv), kv("Default secretary — Evaluation", F.secretaryEvDv || F.secretaryDv), kv("Phone", F.phone), kv("E-mail", F.email), kv("Website", F.web), kv("Social media", F.social), kv("Letterhead", F.letterhead ? "Uploaded" : "Council letterhead (built in)"))]; };
  const wdPane = () => [head("Agenda wording", "The standard Yaumiyya texts for each kind of agenda item (award, variation, time extension, re-tender, cancellation…). A meeting can still change the wording for itself.", btn("✎ Edit agenda wording", () => wordingEdit(), "small primary")),
    o("div", { class: "pcc-su-kvs" }, ...WORD_TYPES.map(([t, l]) => kv(l, Z().agendaWording && Z().agendaWording[t] && Object.keys(Z().agendaWording[t]).length ? "Changed by the office" : "Council standard wording")))];
  const trPane = () => [head("Translations", "The Dhivehi words used in the portal's menus and buttons when the Dhivehi interface is on.", btn("🌐 Edit translations", () => I18N.editor(), "small primary"))];
  const numPane = () => { const box = o("div", { class: "pcc-su-num" }); REFSET(box); const c = box.querySelector(".card"); c && c.querySelector("h3")?.remove();
    return [head("Reference numbers", "Patterns for letters, memos and meeting numbers. Numbers restart each year and are never reused."), box]; };
  const draw = () => {
    nav.replaceChildren(o("h5", {}, "SETUP"), ...NAV.map(([s, ic, l, c]) => o("button", { type: "button", class: "pcc-su-ni" + (s === SETUP_S ? " on" : ""), onclick: () => go(s) }, o("span", { class: "ic" }, ic), o("b", {}, l), c != null ? o("small", {}, String(c)) : null)));
    pane.replaceChildren(...({ com: comPane, num: numPane, off: offPane, wd: wdPane, tr: trPane }[SETUP_S] || comPane)().filter(Boolean));
  };
  draw();
  n.append(o("div", { class: "pcc-su" }, nav, pane));
}
