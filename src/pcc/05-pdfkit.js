// Shared A4 "PDF" pages printed from a hidden frame: council footer with "page N of M" on every page,
// page breaks worked out in the document itself (so the browser adds no date / link), and a file name.
// Used by the bid checklist and the work completion report.
const PDF_NAVY = "#1e3a5f";
const pdfEsc = s2 => String(s2 ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Thaana font rules copied from the portal so the print window has Faruma.
const pdfFaces = () => [...document.styleSheets].flatMap(sh => { try { return [...sh.cssRules]; } catch (e) { return []; } }).filter(r => r.type === 5 && /Faruma|Thaana/i.test(r.style.getPropertyValue("font-family"))).map(r => r.cssText).join("\n");
function pdfFooter() {
  const F = OFF(), ic = d => `<i class="ic"><svg viewBox="0 0 24 24" width="9" height="9">${d}</svg></i>`, W = 'fill="#fff"', SK = 'fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const IC = {
    fb: `<path ${W} d="M13.5 21v-7h2.4l.4-2.8h-2.8V9.4c0-.8.2-1.4 1.4-1.4h1.5V5.5c-.3 0-1.1-.1-2.2-.1-2.2 0-3.6 1.3-3.6 3.7v2.1H8.2V14h2.4v7z"/>`,
    x: `<path ${W} d="M4.5 4h4.3l3.6 5 4.3-5h2.1l-5.4 6.3L20 20h-4.3l-3.9-5.4L7.2 20H5.1l5.8-6.7z"/>`,
    ig: `<rect ${SK} x="4.5" y="4.5" width="15" height="15" rx="4.5"/><circle ${SK} cx="12" cy="12" r="3.5"/><circle ${W} cx="16.6" cy="7.4" r="1"/>`,
    tg: `<path ${W} d="M3.8 11.4l15.3-5.9c.7-.3 1.3.2 1.1 1.2l-2.6 12.2c-.2.9-.7 1.1-1.4.7l-3.9-2.9-1.9 1.8c-.2.2-.4.4-.8.4l.3-4 7.2-6.5c.3-.3-.1-.4-.5-.2l-8.9 5.6-3.8-1.2c-.8-.3-.8-.8.2-1.2z"/>`,
    ph: `<path ${W} d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/>`,
    ml: `<rect ${SK} x="3.5" y="5.5" width="17" height="13" rx="2"/><path ${SK} d="M4 7l8 6 8-6"/>`,
    wb: `<circle ${SK} cx="12" cy="12" r="8.5"/><path ${SK} d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.5 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.5-3.5-8.5s1-5.9 3.5-8.5z"/>`
  };
  const E = pdfEsc, soc = F.social || "milandhoocouncil", phn = F.phone || "6540063", eml = F.email || "info@milandhoo.gov.mv", web = F.web || "milandhoo.gov.mv";
  return `<div class="ft"><div class="pn">ޞަފްޙާ <span class="pt"></span> ގެ <span class="pi"></span></div><div class="rule"><i></i><i></i><i></i></div><div class="ct" dir="ltr">
    <span>${ic(IC.fb)}${ic(IC.x)}${ic(IC.ig)}${ic(IC.tg)}<b>${E(soc)}</b></span><span>${ic(IC.ph)}<b>${E(phn)}</b></span><span>${ic(IC.ml)}<b>${E(eml)}</b></span><span>${ic(IC.wb)}<b>${E(web)}</b></span></div></div>`;
}
// Slim header: logo, office name, a label box on the left, then the three-colour rule.
function pdfSlimHead(label, sub) {
  const F = OFF(), E = pdfEsc;
  return `<div class="hd"><div class="br"><img class="lg0" src="data:image/png;base64,${LOGO_PNG}" alt=""><div><div class="off">${E(F.officeDv)}</div><div class="ofs">${E(F.islandDv)}، ${E(F.countryDv)}</div></div></div><div class="badge"><b>${E(label)}</b><span>${E(sub || "")}</span></div></div><div class="rule top"><i></i><i></i><i></i></div>`;
}
const pdfBaseCss = (land, N = PDF_NAVY) => `@page{size:A4 ${land ? "landscape" : "portrait"};margin:0}*{box-sizing:border-box}body{font-family:Faruma,"MV Faseyha",sans-serif;color:#1f2937;margin:0;font-size:12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .sheet{position:relative;width:${land ? "297mm" : "210mm"};height:${land ? "210mm" : "297mm"};padding:11mm 11mm 0;overflow:hidden;page-break-after:always;break-after:page}.sheet:last-child{page-break-after:auto;break-after:auto}.src{position:absolute;visibility:hidden;width:${land ? "275mm" : "188mm"}}
  .ft{position:absolute;left:11mm;right:11mm;bottom:7mm}.pn{text-align:right;font-size:11px;color:#334155;margin-bottom:5px}.pn span{font-family:Arial,sans-serif}
  .rule{display:flex;height:3px}.rule i{flex:1;background:#3fb39a}.rule i:nth-child(2){background:#8fd0b8}
  .ct{display:flex;justify-content:center;gap:34px;align-items:center;padding:7px 6px 0;font:500 11px Arial,sans-serif;color:#0b3b32}.ct span{display:flex;align-items:center;gap:3px}.ct b{font-weight:500;margin-left:4px}
  .ic{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border-radius:50%;background:#0b4f3f}
  .hd{display:flex;justify-content:space-between;align-items:center;padding-bottom:8px}.rule.top{margin-bottom:10px}.br{display:flex;align-items:center;gap:12px}.lg0{height:60px;width:auto;flex:none}.off{font-size:19px;font-weight:700;color:${N}}.ofs{font-size:11px;color:#64748b;margin-top:2px}
  .badge{background:#f1f5f9;color:${N};border-radius:8px;padding:7px 14px;text-align:center}.badge b{display:block;font-size:13.5px}.badge span{font-size:11px}
  .pill{display:inline-block;border-radius:999px;padding:2px 9px;font-size:10.5px;font-weight:700}.pill.pg{background:${N};color:#fff}.pill.pr{color:#b91c1c;border:1px solid #b91c1c}
  tr{page-break-inside:avoid}`;
// Page layout inside the print document (ES5). Each .src holds blocks: ".first" blocks stay at the top of its
// first page; other blocks flow on; a "table.split" breaks between rows (heading row repeats, a ".gh" group row
// goes with the next row); a ".keep" block (section title) moves with the block after it. Later pages start with
// the #rep template when there is one.
const PDF_PAGINATE = `(function(){
  function paginate(){ var d=document, mm=96/25.4, land=document.body.getAttribute("data-land")==="1", H=(land?210:297)*mm, avail=H-11*mm-30*mm, ftT=d.getElementById("ft"), repT=d.getElementById("rep"), c=null;
    function newPage(first){ var pg=d.createElement("div"); pg.className="sheet"; c=d.createElement("div"); pg.appendChild(c); pg.appendChild(ftT.content.cloneNode(true)); d.body.appendChild(pg); if(!first&&repT) c.appendChild(repT.content.cloneNode(true)); return c; }
    function over(){ return c.scrollHeight>avail; }
    // Long text flows like in Word: what does not fit stays in a copy of its box (same look) that goes to the next page.
    function canFlow(b){ return b&&b.nodeType===1&&/^(DIV|P|UL|OL|BLOCKQUOTE|TD)$/.test(b.tagName)&&!b.querySelector("table,img")&&!b.classList.contains("noflow")&&(b.textContent||"").trim().length>40; }
    function cutText(tn,cp){ var w=tn.data.split(/(\\s+)/), tail=[]; while(over()&&w.length>1){ tail.unshift(w.pop()); tn.data=w.join(""); } if(!tail.length) return false; cp.insertBefore(d.createTextNode(tail.join("").replace(/^\\s+/,"")),cp.firstChild); return true; }
    function splitBox(el){ var cp=el.cloneNode(false), moved=false; cp.removeAttribute("id"); if(cp.tagName==="OL") cp.setAttribute("start",(Number(el.getAttribute("start"))||1)+el.children.length);
      while(over()&&el.lastChild){ var last=el.lastChild;
        if(el.childNodes.length>1){ el.removeChild(last); if(!over()){ el.appendChild(last); var part=last.nodeType===3?(cutText(last,cp)?"t":null):(last.nodeType===1&&last.childNodes.length?splitBox(last):null);
            if(part&&part!=="t") cp.insertBefore(part,cp.firstChild); if(!part){ el.removeChild(last); cp.insertBefore(last,cp.firstChild); } moved=true; break; }
          cp.insertBefore(last,cp.firstChild); moved=true; continue; }
        if(last.nodeType===3){ moved=cutText(last,cp)||moved; break; }
        if(last.nodeType===1&&last.childNodes.length){ var inner=splitBox(last); if(inner){ cp.insertBefore(inner,cp.firstChild); moved=true; } }
        break; }
      if(cp.tagName==="OL"&&el.tagName==="OL") cp.setAttribute("start",(Number(el.getAttribute("start"))||1)+el.children.length);
      return moved&&(el.textContent||"").trim()?cp:null; }
    function flowRest(rest,wrap){ newPage(false); c.appendChild(wrap?wrap(rest):rest); var cur=rest; while(over()){ var r2=splitBox(cur); if(!r2) break; newPage(false); c.appendChild(wrap?wrap(r2):r2); cur=r2; } }
    function carryOn(nodes){ var last=c.lastElementChild; while(last&&last.classList.contains("keep")){ last.remove(); nodes.unshift(last); last=c.lastElementChild; } newPage(false); nodes.forEach(function(x){c.appendChild(x)}); }
    function split(T){ var thead=T.tHead, tfoot=T.tFoot, cg=T.querySelector("colgroup"), rows=[].slice.call(T.tBodies[0].rows);
      function mkT(){ var t=T.cloneNode(false); if(cg) t.appendChild(cg.cloneNode(true)); if(thead) t.appendChild(thead.cloneNode(true)); t.appendChild(d.createElement("tbody")); return t; }
      T.remove(); var t=mkT(); c.appendChild(t); var started=false;
      rows.forEach(function(r){ t.tBodies[0].appendChild(r); if(over()){
          if(r.cells.length===1&&canFlow(r.cells[0])){ var restTd=splitBox(r.cells[0]); if(restTd){ var mk=function(td){ var r2=r.cloneNode(false); r2.appendChild(td); var t2=mkT(); t2.tBodies[0].appendChild(r2); t=t2; return t2; };
              var cur=restTd; newPage(false); c.appendChild(mk(cur)); while(over()){ var nx=splitBox(cur); if(!nx) break; newPage(false); c.appendChild(mk(nx)); cur=nx; } return; } }
          var n=t.tBodies[0].rows.length; r.remove(); var carry=[r], prev=t.tBodies[0].lastElementChild; if(prev&&prev.classList.contains("gh")){ prev.remove(); carry.unshift(prev); }
          if(!t.tBodies[0].rows.length){ t.remove(); var nodes=[t]; carryOn(nodes); } else { t=mkT(); newPage(false); c.appendChild(t); } carry.forEach(function(x){t.tBodies[0].appendChild(x)}); } });
      if(tfoot){ t.appendChild(tfoot); if(over()){ tfoot.remove(); t=mkT(); t.tBodies[0].remove(); t.appendChild(tfoot); newPage(false); c.appendChild(t); } } }
    if(d.body.getAttribute("data-fit")==="1") [].slice.call(d.querySelectorAll(".src")).forEach(function(src){ var k=1.15; src.style.setProperty("--k",k); while(src.scrollHeight>avail&&k>0.6){ k-=0.02; src.style.setProperty("--k",k); } });
    [].slice.call(d.querySelectorAll(".src")).forEach(function(src){ newPage(true); var kk=src.style.getPropertyValue("--k"); if(kk) c.style.setProperty("--k",kk);
      [].slice.call(src.children).forEach(function(b){ c.appendChild(b); if(b.classList.contains("first")||!over()) return;
        if(b.tagName==="TABLE"&&b.classList.contains("split")&&b.tBodies[0]&&b.tBodies[0].rows.length>=1){ split(b); return; }
        if(canFlow(b)){ var rest=splitBox(b); if(rest){ flowRest(rest); return; } }
        if(c.children.length<=1) return; b.remove(); carryOn([b]); });
      src.remove(); });
    var P=[].slice.call(d.querySelectorAll(".sheet")); P.forEach(function(pg,i){ var a=pg.querySelector(".pt"), b=pg.querySelector(".pi"), n=pg.querySelector(".pn"); if(a) a.textContent=P.length; if(b) b.textContent=i+1; if(P.length===1&&n) n.style.visibility="hidden"; }); }
  var F=document.fonts, imgs=[].slice.call(document.images).map(function(i){ return i.complete?null:new Promise(function(r){ i.onload=i.onerror=r; }); }).filter(Boolean);
  Promise.all(imgs.concat(F?[F.load("400 13px Faruma","ހ"),F.load("700 13px Faruma","ހ")]:[])).catch(function(){}).then(function(){ return F?F.ready:null; }).then(function(){ setTimeout(function(){ try{paginate()}catch(e){console.error(e)} var fit=function(){ var sh=document.querySelector('.sheet'); if(sh&&document.body.classList.contains('view')) document.body.style.setProperty('--z', Math.min(1,(window.innerWidth-36)/sh.offsetWidth)); }; fit(); window.addEventListener('resize',fit); window.__ready=true; },120); });
})();`;
// Build the document in a hidden frame, lay out the pages, then open the print window ("Save as PDF").
// srcs: array of HTML strings (one per page group); rep: optional header repeated on later pages.
// PDF_CAP: while a set is being put together, papers are collected here instead of shown.
// PDF_MARK: set just before a paper is made from the Documents menu; called when it is printed.
let PDF_CAP = null, PDF_MARK = null;
function pdfPrint(opts) {
  const mark = PDF_MARK; PDF_MARK = null;
  if (PDF_CAP) { PDF_CAP.push({ ...opts, mark }); return null; }
  return pdfShow(pdfHtml(opts), { ...opts, mark });
}
function pdfHtml({ title, fname, land = false, css = "", srcs, rep = "", view = false, foot = null, fit = false }) {
  const E = pdfEsc;
  return `<!doctype html><html dir="rtl" lang="dv"><head><meta charset="utf-8"><title>${E(fname || title)}</title><style>${pdfFaces()}
  ${pdfBaseCss(land)}
  ${css}
  @media screen{body.view{background:#e5e7eb;padding:14px 0}body.view .sheet{zoom:var(--z,1);margin:0 auto 14px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.18)}}</style></head><body data-land="${land ? 1 : 0}" data-fit="${fit ? 1 : 0}"${view ? ' class="view"' : ""}>
  ${srcs.map(s2 => `<div class="src">${s2}</div>`).join("")}<template id="ft">${foot == null ? pdfFooter() : foot}</template>${rep ? `<template id="rep">${rep}</template>` : ""}<script>${PDF_PAGINATE}<\/script>
  </body></html>`;
}
// Show the document (view) or print it straight away. Used for one paper and for a set.
function pdfShow(html, { title, fname, land = false, toast, view = false, mark = null }) {
  // view: show the pages in a window first, with Print / Save as PDF; otherwise print straight away.
  const f = view ? o("iframe", { class: "pcc-pdfview", style: { width: land ? "min(1180px,90vw)" : "min(860px,90vw)", height: "74vh", border: "1px solid #e2e8f0", borderRadius: "8px", background: "#e5e7eb" } })
    : o("iframe", { style: { position: "fixed", left: "-20000px", top: "0", width: "1200px", height: "900px", border: "0", visibility: "hidden" } });
  if (!view) document.body.append(f);
  // The browser names the saved PDF after the page title.
  const name = String(fname || title).trim().replace(/[\\/:*?"<>|]+/g, "-");
  const go = () => { try { mark && mark(); } catch (e) {} const t0 = document.title; document.title = name; try { f.contentDocument.title = name; } catch (e) {}
    const back = () => { document.title = t0; window.removeEventListener("afterprint", back); }; window.addEventListener("afterprint", back); f.contentWindow.addEventListener("afterprint", back);
    try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { xt(e.message, "err"); } setTimeout(back, 120000); setTimeout(() => f.remove(), 60000); };
  const write = () => { f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close(); };
  if (view) {
    const goV = () => { try { mark && mark(); } catch (e) {} const t0 = document.title; document.title = name; try { f.contentDocument.title = name; } catch (e) {} const back = () => { document.title = t0; window.removeEventListener("afterprint", back); }; window.addEventListener("afterprint", back); try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { xt(e.message, "err"); } setTimeout(back, 120000); };
    Mt(title, [f], [{ label: "🖨 Print / Save as PDF", primary: true, value: false, onClick: () => { f.contentWindow && f.contentWindow.__ready ? goV() : xt("Still preparing the pages…"); return false; } }, { label: "Close", value: true }]);
    setTimeout(write, 30); return f;
  }
  write();
  let tries = 0; const wait = () => (f.contentWindow && f.contentWindow.__ready) || ++tries > 80 ? go() : setTimeout(wait, 100); setTimeout(wait, 100);
  xt(toast || "Choose “Save as PDF” in the print window to download it");
  return f;
}

// Lay out one paper in a hidden frame and hand back its style and finished pages.
function pdfRender(opts) {
  return new Promise(res => {
    const f = o("iframe", { style: { position: "fixed", left: "-20000px", top: "0", width: "1200px", height: "900px", border: "0", visibility: "hidden" } });
    document.body.append(f);
    f.contentDocument.open(); f.contentDocument.write(pdfHtml({ ...opts, view: false })); f.contentDocument.close();
    let tries = 0;
    const wait = () => { const w = f.contentWindow; if ((w && w.__ready) || ++tries > 150) { const d = f.contentDocument, st = d.querySelector("style");
      const out = { land: !!opts.land, css: st ? st.textContent.replace(/@font-face\s*{[^}]*}/g, "").replace(/@page\s*{[^}]*}/g, "").replace(/(^|[},\s])body(?=[\s{,])/g, "$1:host") : "", body: [...d.querySelectorAll(".sheet")].map(x => x.outerHTML).join("") };
      f.remove(); res(out); } else setTimeout(wait, 100); };
    setTimeout(wait, 100);
  });
}
// Several papers in one PDF, in the order given. jobs: [{ label, run }] where run() makes the paper as usual
// (it is collected instead of shown). Each paper keeps its own look (kept apart in its own shadow root) and
// its own page numbers; landscape papers get landscape pages.
async function pdfBundle({ title, fname, jobs, view = true, toast }) {
  const got = [];
  for (const j of jobs) {
    PDF_CAP = [];
    try { await j.run(); } catch (e) { xt((j.label ? j.label + ": " : "") + e.message, "err"); }
    const c = PDF_CAP; PDF_CAP = null; got.push(...c);
  }
  if (!got.length) return xt("Nothing to put in the set", "err");
  xt("Putting the set together…");
  const parts = [];
  for (const op of got) parts.push(await pdfRender(op));
  const E = pdfEsc, wide = parts.some(x => x.land);
  const html = `<!doctype html><html dir="rtl" lang="dv"><head><meta charset="utf-8"><title>${E(fname || title)}</title><style>${pdfFaces()}
  @page{size:A4 portrait;margin:0}@page land{size:A4 landscape;margin:0}body{margin:0;font-family:Faruma,"MV Faseyha",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}.part{display:block;font-size:12px;color:#1f2937}.part+.part{break-before:page}.part.l{page:land}
  @media screen{body.view{background:#e5e7eb;padding:14px 0}}</style></head><body${view ? ' class="view"' : ""}>
  ${parts.map((x, i) => `<div class="part ${x.land ? "l" : "p"}" data-i="${i}"></div><template id="t${i}"><style>${x.css}@media screen{.sheet{zoom:var(--z,1);margin:0 auto 14px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.18)}}</style>${x.body}</template>`).join("")}
  <script>(function(){[].slice.call(document.querySelectorAll(".part")).forEach(function(h){var t=document.getElementById("t"+h.getAttribute("data-i"));h.attachShadow({mode:"open"}).appendChild(t.content.cloneNode(true));});
  var fit=function(){ if(document.body.classList.contains("view")) document.body.style.setProperty("--z", Math.min(1,(window.innerWidth-36)/${wide ? 1123 : 794})); }; fit(); window.addEventListener("resize",fit);
  var F=document.fonts; Promise.all(F?[F.load("400 13px Faruma","ހ"),F.load("700 13px Faruma","ހ")]:[]).catch(function(){}).then(function(){return F?F.ready:null}).then(function(){ setTimeout(function(){window.__ready=true},150); });})();<\/script></body></html>`;
  const marks = got.map(x => x.mark).filter(Boolean);
  return pdfShow(html, { title, fname, land: wide, view, toast, mark: marks.length ? () => marks.forEach(fn => { try { fn(); } catch (e) {} }) : null });
}

// ----- Formatted text typed on a paper (bold, lists, alignment, size…). It is kept with RICH in front; any other
// text is plain. Only simple, safe formatting is kept (no scripts, links or outside styles).
const RICH = "<!--rich-->";
const isRichT = s => typeof s === "string" && s.startsWith(RICH);
const richOr = (s, plain) => isRichT(s) ? richClean(s.slice(RICH.length)) : plain(s ?? "");
function plainOf(s) {
  if (!isRichT(s)) return String(s ?? "");
  const d = document.createElement("div"); d.innerHTML = s.slice(RICH.length).replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|blockquote)>/gi, "\n");
  return d.textContent.replace(/\n{3,}/g, "\n\n").trim();
}
const RICH_TAGS = { B: "b", STRONG: "b", I: "i", EM: "i", U: "u", BR: "br", P: "p", DIV: "div", UL: "ul", OL: "ol", LI: "li", SPAN: "span", BDI: "bdi", BLOCKQUOTE: "blockquote", SUB: "sub", SUP: "sup" };
const RICH_CSS = ["text-align", "margin-left", "margin-right", "margin-top", "margin-bottom", "padding-left", "padding-right", "text-indent", "line-height", "font-weight", "font-style", "text-decoration", "text-decoration-line", "font-size", "color", "background-color", "direction"];
function richClean(html) {
  const t = document.createElement("template"); t.innerHTML = String(html || "");
  const walk = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) return;
    if (c.nodeType !== 1) return c.remove();
    walk(c);
    const tg = RICH_TAGS[c.tagName];
    if (!tg) return c.replaceWith(...c.childNodes);
    const el = document.createElement(tg), st = c.style;
    let css = st ? RICH_CSS.map(k => { const v = st.getPropertyValue(k); return v && /^[\w\s.%#(),-]+$/.test(v) ? k + ":" + v : ""; }).filter(Boolean).join(";") : "";
    const al = c.getAttribute("align"); al && /^(left|right|center|justify)$/i.test(al) && (css += (css ? ";" : "") + "text-align:" + al);
    css && el.setAttribute("style", css); tg === "bdi" && el.setAttribute("dir", "ltr");
    el.append(...c.childNodes); c.replaceWith(el);
  });
  walk(t.content);
  // Empty lines at the start / end are dropped, and a run of empty lines inside keeps just one.
  const isEmpty = c => c && ((c.nodeType === 3 && !c.textContent.trim()) || (c.nodeType === 1 && /^(DIV|P|BR|SPAN|B|I|U)$/.test(c.tagName) && !c.textContent.trim() && !c.querySelector("li,ul,ol")));
  const trim = n => { while (isEmpty(n.lastChild)) n.lastChild.remove(); while (isEmpty(n.firstChild)) n.firstChild.remove();
    [...n.childNodes].forEach(c => { if (c.nodeType === 1 && /^(DIV|P)$/.test(c.tagName) && isEmpty(c)) { const pv = c.previousSibling; pv && pv.nodeType === 1 && /^(DIV|P)$/.test(pv.tagName) && isEmpty(pv) && c.remove(); } }); };
  trim(t.content);
  return t.innerHTML.replace(/(<br>\s*)+$/i, "").trim();
}
// What was typed in an editable part of the page: formatted text when it has any formatting, else plain text.
function richFrom(el) {
  const clean = richClean(el.innerHTML);
  if (/<(?!\/?(bdi|br)\b)[a-z]/i.test(clean) || /style=/.test(clean)) return RICH + clean;
  return el.tagName === "UL" ? [...el.querySelectorAll("li")].map(li => li.innerText.trim()).filter(Boolean).join("\n") : el.innerText;
}

// Text pasted from Word keeps its look: Word's list paragraphs (bullet / number written as text) become real
// lists, its own markup is dropped, and bold, colour, size, spacing and alignment are kept (see richClean).
function wordClean(html) {
  let h = String(html || ""); const a = h.indexOf("<!--StartFragment-->"), b = h.indexOf("<!--EndFragment-->");
  if (a >= 0 && b > a) h = h.slice(a + 20, b);
  h = h.replace(/<!\[if !supportLists\]>([\s\S]*?)<!\[endif\]>/gi, '<span data-wl="1">$1</span>').replace(/<!--[\s\S]*?-->/g, "").replace(/<\/?o:p>/gi, "").replace(/<(meta|link|style|xml)[\s\S]*?(<\/\1>|\/?>)/gi, "");
  const t = document.createElement("template"); t.innerHTML = h;
  // A Word list paragraph: class MsoListParagraph… or style mso-list; its marker (•, o, §, 1., a)…) is a separate span.
  const isList = p => /^(P|DIV)$/.test(p.tagName) && (/MsoList/i.test(p.className) || /mso-list/i.test(p.getAttribute("style") || ""));
  const marker = p => { const m = p.querySelector('[data-wl], span[style*="mso-list:Ignore"], span[style*="mso-list: Ignore"]'); const tx = m ? m.textContent.replace(/\s+/g, "") : ""; m && m.remove(); return tx; };
  const walk = n => { let list = null, kind = "";
    [...n.children].forEach(p => { if (isList(p)) { const mk = marker(p), k = /^[\dIVXivx]+[.)]$|^[a-zA-Z][.)]$/.test(mk) ? "ol" : "ul";
        if (!list || kind !== k) { list = document.createElement(k); kind = k; p.before(list); }
        const li = document.createElement("li"); li.innerHTML = p.innerHTML; const st = p.getAttribute("style") || ""; const al = (st.match(/text-align:\s*(\w+)/i) || [])[1]; al && (li.style.textAlign = al); list.append(li); p.remove(); }
      else { list = null; p.children.length && walk(p); } }); };
  walk(t.content);
  t.content.querySelectorAll("[data-wl]").forEach(x => x.remove());
  // Word puts colour / size on <font> as attributes: carry them over as styles before cleaning.
  t.content.querySelectorAll("font").forEach(fn => { const sp = document.createElement("span"); fn.getAttribute("color") && (sp.style.color = fn.getAttribute("color")); sp.append(...fn.childNodes); fn.replaceWith(sp); });
  return richClean(t.innerHTML);
}
