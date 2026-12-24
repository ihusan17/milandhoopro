// Live display: the bid-opening TV screen (live-bid.html) with a project's own bids and criteria.
// The console runs on the laptop; "TV window" opens the screen to drag onto the TV (or #tv on another tab).
function livePayload(p) {
  const C = critsOf(p), w = t => Number((C.find(c => c.type === t) || {}).weight) || 0, per = Number((C.find(c => c.type === "experience") || {}).per);
  const f = OFF(), d = p.bidOpening && isISO(p.bidOpening) ? new Date(p.bidOpening + "T12:00:00Z").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "";
  return {
    meta: { ref: p.ref, title: `${p.ref} · ${p.nameEn || p.name || ""}`.trim(), office: f.nameDv, iul: p.advertNo || "", proj: p.nameDv || p.name || "", date: d, time: p.bidOpeningTime || "", place: f.placeDv, sample: false, att: p.infoSession ? regOf(p).filter(r => r.att).length : null, req: !!(p.infoSession && p.infoReq) },
    w: C.length ? { p: w("price"), d: w("duration"), e: w("experience"), m: isFinite(per) && per > 0 ? per : 2 } : { p: 75, d: 15, e: 10, m: 2 },
    bids: [...(p.bidders || []).map(b => ({ name: b.vendor || "", sub: true, ...(p.infoSession ? { att: !regHas(p, b.vendor) || regOf(p).some(r => r.att && docKey(r.name) === docKey(b.vendor)) } : {}), price: b.amount == null ? "" : b.amount / 100, days: b.duration ?? "", docs: b.experience ?? "", ...(b.responsive === false ? { dq: true, dqr: b.remarks || "" } : {}) })), ...regOf(p).filter(r => !(p.bidders || []).some(b => docKey(b.vendor) === docKey(r.name))).map(r => ({ name: r.name, sub: false, price: "", days: "", docs: "", ...(p.infoSession ? { att: !!r.att } : {}) }))].map((b, i) => ({ id: i + 1, ...b }))
  };
}
// Keep an open live display up to date: after a save in the portal, send the project's new bids / criteria to the
// live console and TV window (same browser). Only when the portal's own data for that project changed, so edits
// typed on the live console are not overwritten by unrelated saves.
let LIVE_CH = null;
function livePush() {
  let L = null; try { L = JSON.parse(localStorage.getItem("shmcBidLive") || "null"); } catch (e) {}
  const ref = L && L.meta && L.meta.ref; if (!ref) return;
  const p = PRJ().find(x => x.ref === ref); if (!p) return;
  const d = livePayload(p), sig = JSON.stringify(d);
  let old = null; try { old = localStorage.getItem("shmcBidLive:portalSig"); } catch (e) {}
  if (old === sig) return;
  // The live display already shows these bids (e.g. the change came from the console): just remember it.
  if (Array.isArray(L.bids) && liveKeys(L.bids) === liveKeys(d.bids)) { try { localStorage.setItem("shmcBidLive:portalSig", sig); } catch (e) {} return; }
  try { localStorage.setItem("shmcBidLive:portalSig", sig); localStorage.setItem("shmcBidLive", JSON.stringify({ ...L, meta: d.meta, w: d.w, bids: d.bids })); } catch (e) {}
  try { LIVE_CH = LIVE_CH || new BroadcastChannel("shmc-bid-live"); LIVE_CH.postMessage({ portal: 1, d }); } catch (e) {}
}
const liveUrl = (q = "", h = "") => new URL("live-bid.html" + q + h, location.href).href;
function liveOpen(p) {
  try { const d0 = livePayload(p); localStorage.setItem("shmcBidLive:load", JSON.stringify(d0)); localStorage.setItem("shmcBidLive:portalSig", JSON.stringify(d0)); } catch (e) { return xt("The browser blocked local storage — allow it for this site", "err"); }
  window.open(liveUrl("?load=1"), "shmcBidConsole");
}
function LIVEPAGE(n) {
  // Projects with an Iulaan number (not cancelled / closed): ones with no bid opening date yet come first,
  // then by bid opening date, latest first.
  const L = PRJ().filter(p => String(p.advertNo || "").trim() && !["Cancelled", "Closed"].includes(p.status) && (!isDone(p) || (p.bidders || []).length)).sort((a, b) => (!!a.bidOpening - !!b.bidOpening) || String(b.bidOpening || "").localeCompare(String(a.bidOpening || "")) || String(b.ref).localeCompare(String(a.ref), undefined, { numeric: true }));
  n.append(o("div", { class: "row pcc-head" }, o("h1", { style: { margin: 0 } }, "Live display"), o("div", { class: "grow right pcc-acts" }, btn("Open TV screen", () => window.open(liveUrl("", "#tv"), "shmcBidTv", "width=1280,height=720")), btn("Open with sample data", () => window.open(liveUrl(), "shmcBidConsole")))));
  n.append(o("div", { class: "card pcc-live-intro" }, o("div", { class: "pcc-live-ic" }, "📺"), o("div", {},
    o("b", {}, "Show the bid opening live on a TV"),
    o("p", { class: "muted small", style: { margin: "4px 0 0" } }, "Pick the project below: the console opens on this laptop with its bidders, prices, days, documents and evaluation criteria. Press ", o("b", {}, "TV window"), " in the console and drag that window to the TV (or press TV full screen). Ticks and figures you change in the console show on the TV at once; Announce award shows the winner."))));
  n.append(o("div", { class: "card flush" }, L.length ? tbl(["Project", "Status", "Iulaan", "Bid opening", "Bids", "Criteria", ""], L.map(p => o("tr", {},
    o("td", { style: { minWidth: "220px" } }, o("b", {}, p.ref), o("div", { dir: "auto", class: "small" }, p.nameDv || p.name)), o("td", {}, stChip(p.status)), o("td", { class: "small nowrap" }, p.advertNo || "—"), o("td", { class: "nowrap" }, fd(p.bidOpening)),
    o("td", {}, String((p.bidders || []).length)), o("td", { class: "small" }, critLine(p) || o("span", { class: "muted" }, "not set — 75 · 15 · 10 used")),
    o("td", { class: "pcc-acts" }, btn("Open live console", () => liveOpen(p), "small primary"))))) : o("div", { style: { padding: "18px" } }, empty("No project has an Iulaan number yet — add it in the project's Edit box. You can still open the screen with sample data."))));
}

// Bids typed on the live display and saved back ("Save bids to portal") for this project.
function liveBack(p) { try { const L = JSON.parse(localStorage.getItem("shmcBidLive:back") || "null"); return L && L.ref === p.ref && Array.isArray(L.bids) ? L : null; } catch (e) { return null; } }
// Bids changed on the live console are written straight into the project (no import step).
const liveNum = v => { if (v === "" || v == null) return null; const n = Number(String(v).replace(/,/g, "")); return isFinite(n) ? n : null; };
const liveKeys = bids => bids.map(b => [docKey(b.name || ""), b.sub ? 1 : 0, liveNum(b.price), liveNum(b.days), liveNum(b.docs), b.dq ? 1 : 0].join("|")).sort().join("~");
function liveApply(p, L) {
  if (!L || p.__ro || !can("pdocs") || (p.liveImportedAt && p.liveImportedAt >= L.at)) return false;
  const cur = livePayload(p).bids;
  if (liveKeys(cur) === liveKeys(L.bids)) { p.liveImportedAt = L.at; return false; }
  save(() => {
    const B = p.bidders = p.bidders || [], find = nm => B.find(b => docKey(b.vendor) === docKey(nm));
    L.bids.forEach(lb => {
      const ex = find(lb.name);
      if (!lb.sub) { if (ex) p.bidders = p.bidders.filter(b => b !== ex); return; }
      const pr = liveNum(lb.price), v = { amount: pr == null ? null : Math.round(pr * 100), duration: liveNum(lb.days), experience: liveNum(lb.docs) };
      const b = ex || (p.bidders.push({ id: uid(), vendor: lb.name }), p.bidders[p.bidders.length - 1]);
      Object.assign(b, v);
      if (lb.dq) { b.responsive = false; b.dqLive = true; b.remarks = lb.dqr || b.remarks || "Disqualified"; }
      else if (b.dqLive) { b.responsive = true; delete b.dqLive; }
    });
    p.liveImportedAt = L.at; typeof autoRank === "function" && autoRank(p); audit(p, "Bids updated from the live console");
  }, "Bids updated from the live console");
  return true;
}
// Another window (the live console) saved bids: apply them to the project at once.
window.addEventListener("storage", e => { if (e.key !== "shmcBidLive:back" || !e.newValue) return; try { const L = JSON.parse(e.newValue), p = L && PRJ().find(x => x.ref === L.ref); p && liveApply(p, L); } catch (x) {} });
// Opening the project also picks up anything the console saved while the portal was closed.
function liveBackCard(p) { const L = liveBack(p); L && setTimeout(() => liveApply(p, L), 0); return null; }
