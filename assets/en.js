/*! FonRota — İngilizce arayüz.
   Sitenin kendi metinleri burada elle çevrilmiştir (cümlenin tamamı, kalın yazı ve bağlantılar korunarak).
   Sözlükte olmayanlar (kurumların resmi metinleri, program adları) Google Çeviri'ye bırakılır.
   Şablonlarda {0}, {1}… öğenin içindeki 0., 1.… alt öğedir (bağlantı, kalın yazı); {0|metin} o alt öğenin yazısını da değiştirir. */
(function () {
  if (!/(?:^|;\s*)googtrans=\/tr\/en/.test(document.cookie)) return;
  const S = window.FR_EN_SOZLUK || {}, K = window.FR_EN_KURAL || [];
  const norm = s => String(s || "").replace(/\s+/g, " ").trim();
  const ATLA = "script,style,svg,textarea,code,[translate=no],.resmi-metin";
  const OZN = ["placeholder", "aria-label", "title", "data-v"];
  function bul(k) {
    if (Object.prototype.hasOwnProperty.call(S, k)) return S[k];
    for (const [re, t] of K) { const m = k.match(re); if (m) { const r = typeof t === "function" ? t(m, bul) : k.replace(re, t); if (r != null) return r; } }
    return null;
  }
  // Öğenin yazısı (açılır listelerin seçenekleri hariç: onlar ayrıca çevrilir)
  function metin(el) {
    if (!el.querySelector("select,textarea")) return el.textContent;
    let t = ""; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest("select,textarea") ? 2 : 1 });
    while (w.nextNode()) t += w.currentNode.nodeValue; return t;
  }
  function ozn(el) {
    for (const a of OZN) {
      const v = el.getAttribute(a); if (!v || (el.__enA && el.__enA[a] === v)) continue;
      const t = bul("@" + norm(v)) ?? bul(norm(v));
      (el.__enA = el.__enA || {})[a] = t != null ? t : v;
      if (t != null) el.setAttribute(a, t);
    }
  }
  function uygula(el, t) {
    const kids = [...el.children];
    if (!/\{\d/.test(t)) {
      if (!kids.length) { el.textContent = t; return true; }
      const dogrudan = [...el.childNodes].filter(n => n.nodeType === 3 && norm(n.nodeValue));
      if (!dogrudan.length) return false;                       // yazı alt öğelerde: onlar ayrı ayrı çevrilir
      if (!kids.some(k => !/^(SELECT|TEXTAREA)$/.test(k.tagName) && norm(metin(k)))) {                      // alt öğeler yazısız (onay kutusu, simge, boş alan): yalnızca düz metin değişir
        dogrudan.forEach((n, i) => { n.nodeValue = i ? "" : (n.previousSibling ? " " : "") + t + (n.nextSibling ? " " : ""); });
        return true;
      }
      // Yazı hem düz metinde hem biçim öğelerinde (b, strong…): biçim gider, cümle tek parça yazılır
      if (kids.some(k => !/^(B|STRONG|EM|I|SPAN|SMALL|BR|U|MARK)$/.test(k.tagName) || k.attributes.length || k.querySelector("*"))) return false;
      el.textContent = t; return true;
    }
    const frag = document.createDocumentFragment();
    for (const p of t.split(/(\{\d+(?:\|[^}]*)?\})/)) {
      const m = p.match(/^\{(\d+)(?:\|([^}]*))?\}$/);
      if (m) { const k = kids[+m[1]]; if (k) { if (m[2] != null) { if (k.querySelector("input,select,textarea,button")) { const y = [...k.children].find(c => !c.matches("input,select,textarea,button") && norm(c.textContent)); if (y) { y.textContent = m[2]; y.__en = norm(m[2]); y.classList.add("notranslate"); } } else { k.textContent = m[2]; k.__en = norm(m[2]); k.classList.add("notranslate"); } } frag.appendChild(k); } }
      else if (p) frag.appendChild(document.createTextNode(p));
    }
    el.replaceChildren(frag); return true;
  }
  function cevir(kok) {
    if (!kok || kok.nodeType !== 1 || (kok.closest && kok.closest(ATLA))) return;
    const yigin = [kok];
    while (yigin.length) {
      const el = yigin.pop();
      if (el.nodeType !== 1) continue;
      if (el.matches(ATLA)) { if (el.matches("textarea")) ozn(el); continue; }
      ozn(el);
      const k = norm(metin(el));
      if (!k) { yigin.push(...el.children); continue; }
      if (el.__en === k) continue;
      const t = /[a-zçğıöşü]/i.test(k) ? bul(k) : null;
      if (t != null && uygula(el, t.replace(/^~/, ""))) { el.__en = norm(metin(el)); if (t[0] !== "~") el.classList.add("notranslate"); yigin.push(...[...el.children].filter(c => c.__en == null)); }
      else yigin.push(...el.children);
    }
  }
  let mesgul = false;
  const mo = new MutationObserver(kayit => {
    if (mesgul) return; mesgul = true;
    const hedef = new Set();
    for (const r of kayit) {
      if (r.type === "attributes") { ozn(r.target); continue; }
      const t = r.type === "characterData" ? r.target.parentElement : r.target;
      if (t) { let e = t; while (e && e.__en == null && e.parentElement && e.parentElement !== document.body) e = e.parentElement; hedef.add(e && e.__en != null ? e : t); }
      r.addedNodes.forEach(n => { if (n.nodeType === 1) hedef.add(n); });
    }
    hedef.forEach(e => {
      if (e.__en != null && norm(metin(e)) !== e.__en) e.__en = null;
      cevir(e);
      // Sayfa parça parça yüklenirken cümlenin tamamı üst öğede olabilir: birkaç üst öğe de denenir
      for (let u = e.parentElement, i = 0; u && i < 4 && u !== document.body; u = u.parentElement, i++) {
        if (u.__en != null || u.matches(ATLA)) break;
        const k = norm(metin(u)), t = k && /[a-zçğıöşü]/i.test(k) ? bul(k) : null;
        if (t != null && uygula(u, t.replace(/^~/, ""))) { u.__en = norm(metin(u)); if (t[0] !== "~") u.classList.add("notranslate"); [...u.children].filter(c => c.__en == null).forEach(cevir); break; }
      }
    });
    mo.takeRecords(); mesgul = false;
  });
  // Sayfa ayrıştırılırken eklenen her öğe hemen çevrilir (betikler çalışmadan ve ekrana çizilmeden önce)
  document.documentElement.lang = "en";
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: OZN });
  document.addEventListener("DOMContentLoaded", () => {
    const bt = bul(norm(document.title)); if (bt) document.title = bt;
    mesgul = true; cevir(document.body); mo.takeRecords(); mesgul = false;
  });
  window.FR_EN = { cevir, bul };
})();
