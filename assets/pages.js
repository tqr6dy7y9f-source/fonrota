/*! FonRota — © 2026 FonRota proje ekibi. Tüm hakları saklıdır. İzinsiz kopyalanamaz ve dağıtılamaz. */
/* FonRota – sayfalar */
(function () {
const D = window.DB; let ROOT = document;
const $ = (s, r) => (r || ROOT).querySelector(s) || (r ? null : document.querySelector(s));
const $$ = (s, r) => [...(r || ROOT).querySelectorAll(s)];
const { esc, tl, short, num, sfx, toast, link, go, params, Store, OLCEK, SEKTOR, AMAC, TUR, ALANLAR, ILLER, SIRKET, LEVEL_TAG, C } = D;

/* ---------- Üst menü ve alt bilgi ---------- */
async function layout(page) {
  const top = $("#top"); if (!top) return;
  const u = await Store.user();
  const cur = p => p === page ? ' aria-current="page"' : "";
  top.innerHTML = `<div class="wrap">
    <a class="brand" ${link("index")}><i aria-hidden="true"></i><span>${esc(C.SITE_ADI)}</span></a>
    <nav class="nav" aria-label="Ana menü">
      <a ${link("nasil")}${cur("nasil")} class="hide-m hide-l">Nasıl çalışır?</a>
      <a ${link("destekler")}${cur("destekler")} class="hide-s">Tüm destekler</a>
      <a ${link("bul")}${cur("bul")} class="hide-m">Uygunluk testi</a>
      <div class="nav-arac hide-m"><button type="button" class="arac-btn" id="arac-btn" aria-expanded="false" aria-controls="arac-menu"${["eklenti", "hesaplayici"].includes(page) ? ' data-aktif=""' : ""}>Araçlar <span class="ok" aria-hidden="true"></span></button>
        <div class="arac-menu" id="arac-menu" hidden>
          <a ${link("eklenti")}${cur("eklenti")}><b><svg class="ai" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3h7z"/></svg>Tarayıcı eklentisi</b><small>Kurumların başvuru formlarını bilgilerinizle doldurur</small></a>
          <a ${link("hesaplayici")}${cur("hesaplayici")}><b><svg class="ai" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M16 12v5M8 16h2M12 16h2"/></svg>Hibe ve yatırım hesaplayıcı</b><small>Hibe, öz kaynak ve nakit ihtiyacınızı hesaplar</small></a>
        </div></div>
      <a ${link("iletisim")}${cur("iletisim")} class="hide-m hide-l">Bize ulaşın</a>
      ${u ? `<a ${link("hesap")}${cur("hesap")} id="nav-hesap">Hesabım</a>`
          : `<a ${link("hesap", "sekme=giris")}${cur("hesap")} id="nav-hesap" class="hide-xs">Giriş yap</a><a class="btn sm seal nav-cta" ${link("hesap", "sekme=kayit")}><span class="uzun">Ücretsiz hesap aç</span><span class="kisa">Hesap aç</span></a>`}
      <button type="button" class="lang" id="lang" translate="no" aria-label="${D.lang() === "en" ? "Türkçeye geç" : "Switch to English"}">${D.lang() === "en" ? "TR" : "EN"}</button>
      <button type="button" class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="mobil-menu" aria-label="Menüyü aç"><span aria-hidden="true"></span></button>
    </nav></div>
    <nav class="mobil-menu" id="mobil-menu" aria-label="Menü" hidden><div class="wrap">
      <a ${link("index")}${cur("index")}>Ana sayfa</a>
      <a ${link("nasil")}${cur("nasil")}>Nasıl çalışır?</a>
      <a ${link("destekler")}${cur("destekler")}>Tüm destekler</a>
      <a ${link("bul")}${cur("bul")}>Uygunluk testi</a>
      <p class="mm-baslik">Araçlar</p>
      <a ${link("eklenti")}${cur("eklenti")}>Tarayıcı eklentisi</a>
      <a ${link("hesaplayici")}${cur("hesaplayici")}>Hibe ve yatırım hesaplayıcı</a>
      <a ${link("iletisim")}${cur("iletisim")}>Bize ulaşın</a>
      ${u ? "" : `<a ${link("hesap", "sekme=giris")}>Giriş yap</a>`}
    </div></nav>`;
  $("#lang").onclick = () => D.setLang(D.lang() === "en" ? "tr" : "en");
  // Araçlar menüsü: tıklayınca ya da fareyle üstüne gelince açılır; dışarı tıklayınca ya da Esc ile kapanır
  const ab = $("#arac-btn"), am = $("#arac-menu"), ak = ab && ab.parentElement;
  if (ab) {
    let z;
    const ac = v => { clearTimeout(z); if (v) { am.hidden = false; requestAnimationFrame(() => am.classList.add("acik")); } else { am.classList.remove("acik"); z = setTimeout(() => { am.hidden = true; }, 180); } ab.setAttribute("aria-expanded", String(v)); };
    ab.onclick = () => ac(ab.getAttribute("aria-expanded") !== "true");
    if (matchMedia("(hover: hover)").matches) { ak.addEventListener("mouseenter", () => ac(true)); ak.addEventListener("mouseleave", () => { z = setTimeout(() => ac(false), 150); }); }
    document.addEventListener("click", e => { if (!ak.contains(e.target) && ab.getAttribute("aria-expanded") === "true") ac(false); });
    ak.addEventListener("keydown", e => { if (e.key === "Escape") { ac(false); ab.focus(); } });
    ak.addEventListener("focusout", e => { if (!ak.contains(e.relatedTarget)) ac(false); });
  }
  // Telefon menüsü: dar ekranda gizlenen bağlantılar burada
  const mb = $("#menu-btn"), mm = $("#mobil-menu");
  const menuKapat = () => { mm.hidden = true; mb.setAttribute("aria-expanded", "false"); mb.setAttribute("aria-label", "Menüyü aç"); };
  mb.onclick = () => { const ac = mm.hidden; mm.hidden = !ac; mb.setAttribute("aria-expanded", String(ac)); mb.setAttribute("aria-label", ac ? "Menüyü kapat" : "Menüyü aç"); };
  mm.addEventListener("click", e => { if (e.target.closest("a")) menuKapat(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !mm.hidden) { menuKapat(); mb.focus(); } });
  karsBar();
  // Bildirim sayısı sunucudan gelir; sayfa onu beklemeden çizilir, sayı gelince menüye eklenir
  D.checkNew().then(n => { const h = $("#nav-hesap"); if (n && h && !$(".badge", h)) h.insertAdjacentHTML("beforeend", `<span class="badge" aria-label="${n} yeni bildirim">${n}</span>`); }).catch(() => {});
  const ft = $("#footer");
  if (ft) { const d = await D.data(); ft.innerHTML = `<div class="wrap"><span>Destek listesi son güncelleme: ${new Date(d.guncelleme).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}</span>
      <p class="alt-baglanti"><a ${link("iletisim")}>Bize ulaşın</a> · <a ${link("gizlilik")}>Gizlilik ve KVKK</a></p>
      <p class="proje-notu">Bu web sitesi bir bitirme/ders projesi kapsamında geliştirilmiş prototiptir. Destek bilgileri gerçektir; T.C. Sanayi ve Teknoloji Bakanlığı Destekler Platformu’ndan ve kurumların resmi sitelerinden her hafta otomatik olarak çekilir. Sitenin resmi bir devlet kurumu bağı yoktur.</p>
      <p class="telif">© ${new Date().getFullYear()} ${esc(C.SITE_ADI)}${C.SAHIP && !/^\[/.test(C.SAHIP) ? " · " + esc(C.SAHIP) : ""}. Tüm hakları saklıdır.</p></div>`; }
}
// Sürüm numarası: sayfadaki script bağlantısının ?v= değeri (tools/surum.py yeniler)
function surum() { const m = [...document.scripts].map(x => x.src.match(/pages\.js\?v=(\d+)/)).find(Boolean); return m ? m[1] : ""; }
function sampleNotice(d) { return d.ornek ? `<div class="notice">Şu an örnek veri gösteriliyor. Haftalık güncelleme çalıştığında kurumların sitelerindeki güncel ilanlar burada yer alır.</div>` : ""; }
// Üst limit metni: TL ise kısa tutar, döviz ise metinden gelen ifade ("en fazla 25 milyon ABD doları")
function limitMetni(x, uzun) {
  if (x.ust_limit) return (uzun ? tl(x.ust_limit) : short(x.ust_limit) + "’ye kadar") + (uzun && x.ust_limit_not ? ` (${x.ust_limit_not})` : "");
  if (x.ust_limit_metin) return "en fazla " + x.ust_limit_metin + (uzun && x.ust_limit_not ? ` (${x.ust_limit_not})` : "");
  return "";
}
function money(x) { return limitMetni(x) ? `<span class="money">${limitMetni(x)}</span>` : x.destek_orani ? `<span class="money">%${x.destek_orani} destek</span>` : ""; }
// Destekler Platformu "sürekli açık" programlar için 30.12.2030 gibi uzak bir yer tutucu tarih kullanıyor
const tarihli = x => x.son_basvuru && x.son_basvuru < "2030-01-01";
const sonTarih = x => tarihli(x) ? x.son_basvuru : "9999";  // sıralama için: yer tutucu (2030) tarihler "sürekli" sayılır
// Son başvuru tarihi olmayan destekler için tek tip ifade
const trTarih = t => new Date(t).toLocaleDateString("tr-TR");
function tarihYok(x) { return x.son_basvuru ? "Son başvuru: " + trTarih(x.son_basvuru) : x.surekli ? "Yıl boyunca başvurulabilir" : x.sayfa ? "Başvuru tarihi kurumun duyurusunda" : "Başvuru tarihi belirtilmemiş"; }
// Destek türü: düzeltmede özel metin varsa o (ör. "Hibe ve geri ödemeli destek")
function turMetni(x) { return x.tur_metin || TUR[x.tur] || x.tur; }
// Özet: programın adını tekrar ediyorsa resmi açıklamadan; yarıda kesilmişse kelime sonunda "…" ile
function ozetMetni(x) {
  if (x.kisa_ozet) return x.kisa_ozet;   // elle yazılmış 1-2 cümlelik özet
  const n = t => D.low(String(t || "")).replace(/[^a-zçğıöşü0-9]+/g, " ").trim();
  let o = String(x.ozet || "").trim();
  // Özet boşsa, adın tekrarıysa, bir başlık/madde girişi gibiyse ("Destek Kapsamı", "Yasal Dayanak: …", "…:" ile bitiyorsa)
  // ya da tek başına anlamsız kalacak kadar kısaysa resmi açıklamadan alınır
  const zayif = !o || n(o) === n(x.ad) || /[:;,]$/.test(o) || /^yasal dayanak/i.test(o) || o.length < 70;
  if (zayif) {
    const b = (x.resmi?.bolumler || []).find(k => /^(Program açıklaması|Desteklenen|Destek kapsamı|Amaç)/i.test(k.baslik));
    // Kaynak metnin satırlarından başlık/giriş gibi duranları atla, anlamlı ilk cümleleri al
    const kotu = t => !t || t.length < 40 || /[:;,]$/.test(t) || /^yasal dayanak/i.test(t) || n(t) === n(o);
    let y = "";
    for (const l of String((b && b.metin) || x.sade?.amac || "").split("\n")) {
      const t = l.replace(/^[•–\-\s]+/, "").replace(/\s+/g, " ").trim();
      if (kotu(t)) continue;
      y = y ? y + " " + t : t;
      if (y.length >= 120) break;
    }
    y = tamCumle(y, 300);
    if (y.length > o.length || n(o) === n(x.ad) || /[:;,]$/.test(o)) o = y;
  }
  // Kısa tut (en çok 2 cümle, ~220 harf); kaynakta yarıda kesilmiş metin kelime ortasında bitmesin
  o = tamCumle(o, 220);
  if (o.length > 220 || !/[.!?…)]$/.test(o)) { o = o.slice(0, 220).replace(/[\s,;:–-]+\S*$/, "").replace(/[\s,;:–-]+$/, ""); o += "…"; }
  return o;
}
// Metni tam cümlelerle kısaltır: sığan cümleler alınır, ilk cümle uzun olsa da yarıda kesilmez
function tamCumle(s, n = 260) {
  s = String(s || "").replace(/\s+/g, " ").trim();
  if (s.length <= n) return s;
  // "16.000.000" ya da "eteydeb.tubitak.gov.tr" içindeki nokta cümle sonu sayılmaz; yalnızca ardından boşluk gelen nokta cümleyi bitirir.
  const c = s.match(/(?:[^.!?]|[.!?](?!\s|$))+(?:[.!?]+(?=\s|$)|$)/g) || [s];
  let out = "";
  for (const k of c) { if (out && (out + k).length > n) break; out += k; }
  return out.trim();
}
function due(x) { const d = D.daysLeft(x.son_basvuru); return tarihli(x) ? `<span class="due ${d <= 21 ? "soon" : ""}">Son başvuru: ${d <= 0 ? "bugün" : d + " gün kaldı"}</span>` : `<span class="due">${tarihYok(x)}</span>`; }
/* Sesli anlatım: tarayıcının konuşma tanıması (Chrome, Edge, Safari) konuşulanı kutuya yazar; susunca analiz başlar.
   Desteklemeyen tarayıcıda (Firefox) düğme görünmez. Ses bizim sunucumuza gelmez; tarayıcı kendi servisine gönderir. */
function sesliAnlatim(dug, kutu, durum, bitince) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR || !dug) return;
  dug.hidden = false;
  let rec = null, sessiz = null, kesin = [], taban = "", hata = false;
  const yaz = (m, goster = true) => { durum.textContent = m; durum.hidden = !goster; };
  const duzelt = t => { t = t.trim().replace(/\s+/g, " "); if (!t) return t; t = t[0].toLocaleUpperCase("tr") + t.slice(1); return /[.!?]$/.test(t) ? t : t + "."; };
  const bitir = () => { if (rec) rec.stop(); };
  dug.onclick = () => {
    if (rec) { bitir(); return; }
    rec = new SR(); rec.lang = "tr-TR"; rec.continuous = true; rec.interimResults = true;
    taban = kutu.value.trim(); kesin = []; hata = false;
    rec.onstart = () => { dug.classList.add("dinliyor"); dug.setAttribute("aria-pressed", "true"); dug.textContent = "⏹ Durdur"; yaz("Dinliyorum… İşinizi ve ne yapmak istediğinizi anlatın; susunca kendiliğinden analiz ederiz."); };
    rec.onresult = e => {
      let ara = "";
      for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) { if (i >= kesin.length) kesin[i] = r[0].transcript; } else ara += r[0].transcript; }
      kutu.value = [taban, ...kesin.filter(Boolean).map(duzelt), ara.trim()].filter(Boolean).join(" ");
      clearTimeout(sessiz); sessiz = setTimeout(bitir, 2500);   // 2,5 saniye sessizlikte biter
    };
    rec.onerror = e => {
      hata = true;
      if (e.error === "not-allowed" || e.error === "service-not-allowed") toast("Mikrofon izni verilmedi. Tarayıcının adres çubuğundaki mikrofon simgesinden izin verebilir ya da yazarak anlatabilirsiniz.");
      else if (e.error === "no-speech") toast("Ses algılanmadı. Tekrar deneyin ya da yazarak anlatın.");
      else if (e.error !== "aborted") toast("Sesli anlatım şu an çalışmıyor. Yazarak anlatabilirsiniz.");
    };
    rec.onend = () => {
      clearTimeout(sessiz); rec = null;
      dug.classList.remove("dinliyor"); dug.setAttribute("aria-pressed", "false"); dug.textContent = "🎤 Sesli anlatın";
      // Konuşmadaki her duraklama ayrı cümle olur (analiz ve NACE önerisi ilk cümleye bakar)
      const yeni = kesin.filter(Boolean).map(duzelt).join(" ");
      if (yeni) kutu.value = [taban, yeni].filter(Boolean).join(" ");
      if (yeni && kutu.value.trim().length >= 15) { yaz("Anlattıklarınızı yazıya döktük; yanlış anlaşılan bir kelime varsa kutuda düzeltebilirsiniz."); bitince(); }
      else yaz("", false);
      if (!yeni && !hata) toast("Ses algılanmadı. Tekrar deneyin ya da yazarak anlatın.");
    };
    try { rec.start(); } catch { rec = null; toast("Sesli anlatım şu an çalışmıyor. Yazarak anlatabilirsiniz."); }
  };
}

/* Geri bildirim: bir destekte yanlış ya da eksik bilgi görülürse bildirilir */
const gbDugme = x => `<button type="button" class="gb-dug" data-gb="${esc(x.id)}" title="Bu destekte yanlış ya da eksik bir bilgi mi var? Bize bildirin.">💬 Geri bildirim</button>`;
const GB_KONU = ["Son başvuru tarihi yanlış", "Şartlar ya da tutar yanlış", "Başvuru bağlantısı çalışmıyor", "Program kapanmış", "Başka bir şey"];
async function geriBildirimAc(id) {
  // "eksik": listede olmayan bir desteği bildirme
  const eksik = id === "eksik";
  const x = eksik ? { id: "eksik-destek", ad: "", kurum: "" } : await D.byId(id); if (!x) return;
  let dl = document.getElementById("gb-dlg");
  if (!dl) { dl = Object.assign(document.createElement("dialog"), { id: "gb-dlg" }); document.body.append(dl);
    dl.onclick = e => { if (e.target === dl) dl.close(); }; }
  dl.innerHTML = `<form class="gb-form" method="dialog">
    <button type="button" class="g-kapat" aria-label="Kapat">×</button>
    ${eksik ? `<h2>Eksik destek bildirin</h2>
    <p class="small muted">Listemizde olmayan bir hibe, kredi ya da teşvik biliyorsanız bize gönderin; kontrol edip siteye ekleyelim.</p>
    <input type="hidden" name="konu" value="Eksik destek">
    <label class="field"><span>Desteğin adı</span><input class="input" name="ad" required maxlength="200" placeholder="ör. Kadın Girişimci Destek Programı"></label>
    <label class="field"><span>Veren kurum (biliyorsanız)</span><input class="input" name="kurum" maxlength="200" placeholder="ör. ilinizdeki kalkınma ajansı"></label>
    <label class="field"><span>Bağlantı (biliyorsanız)</span><input class="input" name="link" type="url" maxlength="500" placeholder="https://"></label>
    <label class="field"><span>Not (isteğe bağlı)</span><textarea class="input" name="mesaj" rows="3" maxlength="3500" placeholder="Nerede gördünüz, kimlere yönelik?"></textarea></label>` : `<h2>Geri bildirim</h2>
    <p class="small muted"><b>${esc(x.ad)}</b> (${esc(x.kurum)}). Bir bilgiyi yanlış ya da eksik yazdıysak bize bildirin, kontrol edip düzeltelim.</p>
    <fieldset><legend>Sorun ne?</legend>${GB_KONU.map((k, i) => `<label class="check"><input type="radio" name="konu" value="${esc(k)}"${i ? "" : " checked"}> ${esc(k)}</label>`).join("")}</fieldset>
    <label class="field"><span>Açıklama</span><textarea class="input" name="mesaj" rows="4" required maxlength="3500" placeholder="Örneğin: Kurumun sitesinde son başvuru tarihi 15 Mart yazıyor."></textarea></label>`}
    <label class="field"><span>E-posta (isteğe bağlı, size dönüş yapabilmemiz için)</span><input class="input" type="email" name="eposta" autocomplete="email" maxlength="200"></label>
    <label class="gb-tuzak" aria-hidden="true">Bu alanı boş bırakın<input name="web_adresi" tabindex="-1" autocomplete="off"></label>
    <div class="actions"><button type="submit" class="btn seal">Gönder</button><button type="button" class="btn ghost" data-kapat>Vazgeç</button></div>
    <p class="gb-durum small" role="status"></p></form>`;
  const f = $("form", dl), durum = $(".gb-durum", dl), acilis = Date.now();
  $$(".g-kapat,[data-kapat]", dl).forEach(b => b.onclick = () => dl.close());
  const tesekkur = () => { f.innerHTML = `<button type="button" class="g-kapat" aria-label="Kapat">×</button><h2>Teşekkürler</h2><p>Geri bildiriminiz bize ulaştı. Kontrol edip gerekiyorsa düzelteceğiz.</p><div class="actions"><button type="button" class="btn seal" data-kapat>Kapat</button></div>`;
    $$(".g-kapat,[data-kapat]", dl).forEach(b => b.onclick = () => dl.close()); };
  f.onsubmit = async e => {
    e.preventDefault();
    // Spam koruması: gizli alanı dolduran ya da formu 3 saniyeden kısa sürede gönderen bot sayılır (hiçbir yere gönderilmez);
    // aynı tarayıcıdan bir dakika içinde ikinci bildirim gönderilemez
    if (f.web_adresi.value || Date.now() - acilis < 3000) return tesekkur();
    const gecen = Date.now() - (D.LS.get("gbSon", 0) || 0);
    if (gecen < 60000) { durum.textContent = "Az önce bir bildirim gönderdiniz. Bir dakika sonra tekrar deneyin."; return; }
    const v = { program_id: x.id, program_ad: x.ad, konu: f.konu.value, mesaj: f.mesaj.value.trim(), eposta: f.eposta.value.trim() || null, sayfa: location.href.slice(0, 500) };
    if (eksik) {
      const ad = f.ad.value.trim(); if (!ad) { f.ad.focus(); return; }
      v.program_ad = ad; v.mesaj = [`Kurum: ${f.kurum.value.trim() || "-"}`, `Bağlantı: ${f.link.value.trim() || "-"}`, v.mesaj].filter(Boolean).join("\n");
      x.ad = ad; x.kurum = f.kurum.value.trim() || "kurum belirtilmedi";
    } else if (!v.mesaj) { f.mesaj.focus(); return; }
    const btn = $("[type=submit]", f); btn.disabled = true; btn.textContent = "Gönderiliyor…";
    let tamam = false;
    // Bildirim hem veritabanına yazılır hem ekibin e-postasına gider; biri başarılıysa ulaşmış sayılır
    const kayit = (async () => { try { const sb = await D.supa(); if (!sb) return false; const { error } = await sb.from("geri_bildirimler").insert(v); return !error; } catch { return false; } })();
    const posta = D.ekibeGonder({ _subject: `FonRota ${eksik ? "eksik destek" : "geri bildirim"}: ${x.ad}`, ...(v.eposta ? { _replyto: v.eposta } : {}),
      "Tür": eksik ? "Eksik destek bildirimi" : "Geri bildirim", "Destek": `${x.ad} (${x.kurum})`, "Kimlik": x.id, "Konu": v.konu, "Mesaj": v.mesaj, "Gönderen e-posta": v.eposta || "-", "Sayfa": v.sayfa });
    tamam = (await Promise.all([kayit, posta])).some(Boolean);
    if (tamam) { D.LS.set("gbSon", Date.now()); return tesekkur(); }
    durum.textContent = "Bildiriminiz gönderilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.";
    btn.disabled = false; btn.textContent = "Gönder";
  };
  dl.showModal(); (eksik ? f.ad : f.mesaj).focus();
}
document.addEventListener("click", e => { const b = e.target.closest("[data-gb]"); if (!b) return; e.preventDefault(); e.stopPropagation(); geriBildirimAc(b.dataset.gb); }, true);

function itemRow(x, c) {
  return `<li class="item"><a ${link("destek", "id=" + x.id)}>
    <h3>${esc(x.ad)}</h3><span class="meta">${esc(x.kurum)}, ${D.low(turMetni(x))}</span>
    <span class="ozet">${esc(ozetMetni(x))}</span>
    <span class="side">${money(x)}${LEVEL_TAG[c.level]}${due(x)}</span></a>${gbDugme(x)}</li>`;
}
function fieldHTML(k, v, opt = {}) {
  const a = ALANLAR[k] || { e: k }; const id = (opt.pre || "f-") + k; const req = (opt.req ? " required" : "") + (a.ac ? ` autocomplete="${a.ac}"` : "");
  let input;
  if (a.sec) input = `<select class="input" id="${id}" name="${k}"${req}><option value="">Seç</option>${a.sec.map(s => `<option${s === v ? " selected" : ""}${k === "il" ? ' translate="no"' : ""}>${esc(s)}</option>`).join("")}</select>`;
  else if (a.uzun) input = `<textarea class="input" id="${id}" name="${k}"${req}>${esc(v)}</textarea>`;
  else input = `<input class="input" id="${id}" name="${k}" type="${a.t || "text"}" value="${esc(v)}" ${a.ph ? `placeholder="${esc(a.ph)}"` : ""}${a.t === "number" ? ' inputmode="numeric" min="0"' : ""}${req}>`;
  const label = `<label class="field" for="${id}"><span>${esc(a.e)}</span>${input}${a.yardim ? `<small>${esc(a.yardim)}</small>` : ""}</label>`;
  // "Nereden bulurum?": tıklayınca açılan kısa açıklama (etiketin dışında; tıklamak alana odaklanmaz)
  return a.nerede ? `<div class="alan">${label}<details class="nereden"><summary>Nereden bulurum?</summary><p>${D.terim(a.nerede)}</p></details>${k === "naceKodu" && !opt.naceYok ? naceBulucuHTML(id) : ""}</div>` : label;
}
/* ---------- Sade anlatım: resmi özet bilgi formundan kurallarla çıkarılır (resmi metin aynen ayrı sekmede) ---------- */
const UNLU = "aıoueiöü";
const uyum = kok => { const v = [...kok].reverse().find(c => UNLU.includes(c)) || "a"; return { a: "ır", ı: "ır", o: "ur", u: "ur", e: "ir", i: "ir", ö: "ür", ü: "ür" }[v]; };
function sadeCumle(t) {
  return String(t)
    // "-mektedir/-maktadır" -> geniş zaman (yalnızca güvenli kökler: edilgen -l/-n, gerek, et, ol)
    .replace(/([a-zçğıöşüâîû]+)(makta|mekte)(dır|dir)\b/gi, (m, kok) => /^(et)$/i.test(kok) ? "eder" : /^gerek$/i.test(kok) ? "gerekir" : /[ln]$/i.test(kok) ? kok + uyum(kok.toLowerCase()) : m)
    .replace(/([a-zçğıöşü]+)(mamakta|memekte)(dır|dir)\b/gi, (m, kok) => kok + (/[aıou]/.test([...kok].reverse().find(c => UNLU.includes(c)) || "a") ? "maz" : "mez"))
    .replace(/(\d+)\s?(inci|ıncı|uncu|üncü|nci|ncı|ncu|ncü)(?=[\s:.,;)]|$)/gi, "$1.")
    .replace(/TL\s?\/\s?da(?=[\s,.;)]|$)/g, "TL/dekar")
    .replace(/\bLink:\s*/g, "")
    .replace(/\bBu kapsamda[;:,]?\s*/gi, "").replace(/\s+/g, " ").trim();
}
// Uzun il listelerini kısalt: "Adana, Adıyaman, ... (52 il)"
function ilListesi(t) {
  const iller = D.ILLER.filter(i => new RegExp(`(^|[\\s,;(])${i}([\\s,;.)]|$)`).test(t));
  return iller.length >= 8 ? iller : null;
}
function maddeler(t) { return String(t).split(/\n|•/).map(s => s.trim().replace(/^[-–]\s+/, "")).filter(s => s.length > 2); }
/* Kurum sitesinden alınan serbest metni bölümlere ayır: soru-cevap başlıkları ve anahtar kelimelerle */
function kurumParcala(metin) {
  const satir = String(metin).split(/\n|•/).map(s => s.trim()).filter(Boolean)
    .filter(s => !(/(Formu|Taahhütnamesi|Tablosu|Listesi|Rehberi|Kılavuzu)\b/.test(s) && !/[.:;]$/.test(s) && s.split(" ").length < 25));  // dosya adı listeleri
  const cumle = satir.flatMap(s => s.split(/(?<=[.?!])\s+(?=[A-ZÇĞİÖŞÜ0-9“"])/)).map(s => s.trim()).filter(s => s.length > 2);
  const P = { kim: [], des: [], donem: [], yer: [], amac: [] }; let alan = null, hepsi = false;
  const tur = s => /hangi (işletme|firma|kurum)|kimler|kim başvur|yararlan(abilir|ma koşul|ma şart)|başvuru (şart|koşul)/i.test(s) ? "kim"
    : /nereden|nasıl başvur|başvuru (nere|yeri|süreci|nasıl)|e-devlet|bilgi sistemi/i.test(s) ? "yer"
    : /ne zaman|son başvuru|başvuru (tarih|dönem|süre)|tarihleri arasında|tarihine kadar/i.test(s) ? "donem"
    : /tutar|limit|faiz|komisyon|vade|geri ödeme|oran|ne kadar|%|\bTL\b|avro|dolar|hibe|destek miktar|karşılan/i.test(s) ? "des" : null;
  for (const s of cumle) {
    if (s.endsWith("?")) { alan = tur(s); continue; }  // soru başlığı: sonraki cevaplar o bölüme
    const t = alan || tur(s) || (P.amac.length ? null : "amac");
    if (!t) continue;
    if (t === "kim") {
      if (/gerek(ir|mektedir)|zorunlu|şartları taşı/i.test(s)) hepsi = true;
      const [, sonra] = s.split(/:\s*/, 2);
      (sonra && /,/.test(sonra) ? sonra.split(/,\s*(?=[A-ZÇĞİÖŞÜ])|,\s+(?=\S+\s+\S+.*(?:olması|bulunması|sahibi))/).map(x => x.replace(/\.$/, "")) : [s]).forEach(x => x.length > 3 && P.kim.push(x));
    } else P[t].push(s);
    if (alan && /\.$/.test(s) && t !== "kim" && t !== "des") alan = alan;  // soru bölümünde kal
  }
  return { ...P, hepsi };
}
function kurumSade(x, p) {
  const s = x.sade; if (!s) return "";  // kurum metinleri düzensiz: yalnızca elle hazırlanmış, kaynağı doğrulanmış sade anlatım gösterilir
  return sadeHTML(x, p, { amac: s.amac ? [s.amac] : [], kim: s.kim || [], des: s.tutar || [], donem: s.ne_zaman ? [s.ne_zaman] : [], yer: s.nerede ? [s.nerede] : [], hepsi: !!s.hepsi, el: true, not: s.not, ilMetin: s.il_metin });
}
function sadeHTML(x, p, parca) {
  const B = baslik => (x.resmi.bolumler.find(b => b.baslik.startsWith(baslik)) || {}).metin || "";
  const { kim, des, donem, yer, amac: amacK, hepsi, el, not, ilMetin } = parca || { kim: maddeler(B("Kimler")), des: maddeler(B("Desteklenen") || B("Program açıklaması")), donem: maddeler(B("Başvuru dönemi")), yer: maddeler(B("Başvuru yeri")) };
  if (!kim.length && !des.length) return "";
  const kisalt = (s, n = 260) => tamCumle(s, n);
  const il = ilListesi(des.join(" ") + " " + kim.join(" "));
  const sayili = s => /(\d|%|TL|avro|euro|dolar|milyon|bin\b|oran|limit|kadar|süre|yıl|ay\b)/i.test(s);
  const amac = (amacK && amacK[0]) || des.find(s => /amaç|amacı|amacıyla|yönelik/i.test(s)) || des[0] || "";
  const neler = el ? des : des.filter(s => s !== amac && sayili(s) && !(il && ilListesi(s))).slice(0, 5);
  const tutar = x.oran_metin || (x.destek_orani ? "%" + x.destek_orani : "");
  const li = a => a.map(s => `<li>${D.terim(sadeCumle(kisalt(s)))}</li>`).join("");
  const linkli = s => esc(sadeCumle(kisalt(s, 200))).replace(/(https?:\/\/[^\s<]+)/g, u => `<a href="${u.replace(/[.,;)]+$/, "")}" target="_blank" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]} ↗</a>`);
  return `<div class="sade">
    ${not ? `<div class="sade-kutu sade-not">ℹ️ ${esc(not)}</div>` : ""}
    ${amac ? `<div class="sade-kutu"><h3>🎯 Bu destek ne için?</h3><p>${D.terim(sadeCumle(kisalt(amac, 320)))}</p></div>` : ""}
    <div class="sade-kutu"><h3>👥 Kimler başvurabilir?</h3>${kim.length ? `<ul>${li(kim.slice(0, 6))}</ul>${kim.length > 6 ? `<p class="small muted">ve ${kim.length - 6} madde daha (resmi metinde).</p>` : ""}${kim.length > 1 ? (hepsi ? `<p class="small muted">Kurum bu şartların <b>hepsinin</b> taşınmasını istiyor.</p>` : parca ? "" : `<p class="small muted">Bu maddelerden birine uymanız yeterli olabilir; zorunlu şartlar resmi metinde “zorunlu/gerekir” diye yazar.</p>`) : ""}` : `<p class="muted">Resmi metinde belirtilmemiş.</p>`}</div>
    <div class="sade-kutu"><h3>💰 Ne kadar destek?</h3><p><b>${esc(turMetni(x))}</b>${x.tur === "hibe" && !x.tur_metin ? " (geri ödemesiz)" : x.geri_odemeli ? " (geri ödemeli)" : x.tur === "kredi" ? " (geri ödenir)" : ""}${tutar ? ` · ${esc(tutar)}` : ""}${x.ust_limit ? ` · en fazla ${esc(tl(x.ust_limit))}` : ""}</p>${neler.length ? `<ul>${li(neler)}</ul>` : ""}${neler.some(s => /TL\s?\/\s?da/.test(s)) ? `<p class="small muted">TL/dekar: her dekar (1.000 m²) arazi için ödenen tutar.</p>` : ""}</div>
    ${ilMetin ? `<div class="sade-kutu"><h3>📍 Hangi illerde?</h3><p>${esc(ilMetin)}${p && p.il ? (x.il.includes(p.il) ? ` <span class="sade-ok">✓ ${`<span translate="no">${esc(p.il)}</span>`} kapsamda.</span>` : ` <span class="sade-no">✗ ${`<span translate="no">${esc(p.il)}</span>`} kapsamda değil.</span>`) : ""}</p></div>` : ""}
    ${il ? `<div class="sade-kutu"><h3>📍 Hangi illerde?</h3><p><b>${il.length} ilde</b> geçerli.${p && p.il ? (il.includes(p.il) ? ` <span class="sade-ok">✓ ${`<span translate="no">${esc(p.il)}</span>`} listede.</span>` : ` <span class="sade-no">✗ ${`<span translate="no">${esc(p.il)}</span>`} listede yok.</span>`) : ""}</p><details><summary class="small">İlleri göster</summary><p class="small">${esc(il.join(", "))}</p></details></div>` : ""}
    ${donem.length || yer.length ? `<div class="sade-kutu"><h3>📅 Ne zaman, nereye?</h3><ul>${donem.length ? `<li><b>Başvuru dönemi:</b> ${D.terim(sadeCumle(kisalt(donem[0], 160)))}</li>` : ""}${yer.length ? `<li><b>Başvuru yeri:</b> ${linkli(yer.join(" "))}</li>` : ""}</ul></div>` : ""}
    <p class="small muted">${el && !x.sayfa?.metin ? `Kaynak: <a href="${esc(x.sayfa?.url || x.url)}" target="_blank" rel="noopener">${esc(x.sayfa?.kaynak || x.kurum)}</a> ve kurumun duyuruları.${x.sayfa?.kontrol ? ` Son kontrol: ${new Date(x.sayfa.kontrol).toLocaleDateString("tr-TR")}.` : ""}`
      : `${el ? "Bu sade anlatım kurumun sayfasındaki metne bakılarak hazırlandı; kurum metni değişirse kendiliğinden kaldırılır." : "Bu sade anlatım resmi metinden otomatik çıkarıldı; bazı ayrıntılar kısaltıldı."} Kesin bilgi için <a href="#" data-gorunum="resmi">${parca ? "Kurumun metni" : "Resmi metin"}</a> sekmesine bakın.`}</p>
  </div>`;
}

/* ---------- Başvuru adım takibi (Hesap › Başvurularım) ---------- */
const DURUMLAR = ["Hazırlanıyor", "Form hazır", "Başvurdum", "Sonuçlandı"];
const durumSira = d => Math.max(0, DURUMLAR.indexOf(d || "Hazırlanıyor"));
// Adımlar: ön koşullar (hazırlık listesiyle ortak), temel belgeler, form, kurumun resmi adımları, başvuru, sonuç
function takipAdimlari(x, a, p) {
  const h = (p && p.hazirlik) || {}, b = (p && p.belgeler) || {}, el = ((p && p.adimlar) || {})[x.id] || {}, ds = durumSira(a.durum);
  const liste = x.basvuru?.hazirlik?.belgeler || D.TEMEL_BELGE, ozel = !!x.basvuru?.hazirlik;
  const belgeHazir = liste.filter(t => b[t]).length;
  return [
    ...D.onKosullar(x).map(id => ({ k: "hz:" + id, t: D.ON_KOSUL[id].ad, ok: !!h[id] })),
    { k: "belge", t: `${ozel ? "Programın istediği belgeler" : "Temel belgeler"} hazır (${belgeHazir}/${liste.length})`, ok: belgeHazir === liste.length || !!el.belge },
    { k: "form", t: x.basvuru.form ? "Kurumun resmi formu dolduruldu" : "Başvuru hazırlık formu indirildi", ok: ds >= 1 || !!el.form },
    ...(x.basvuru.adimlar || []).map((t, i) => ({ k: "r" + i, t, ok: !!el["r" + i], resmi: true })),
    { k: "basvur", t: `${x.kurum} sistemine başvuru yapıldı`, ok: ds >= 2 },
    { k: "sonuc", t: "Sonuç geldi", ok: ds >= 3 }
  ];
}
function takipHTML(x, a, p) {
  const ad = takipAdimlari(x, a, p), n = ad.filter(s => s.ok).length, yuzde = Math.round(n / ad.length * 100);
  return `<article class="takip-kart" data-app="${esc(x.id)}">
    <div class="takip-ust"><div><a ${link("destek", "id=" + x.id)}><b>${esc(x.ad)}</b></a><span class="small muted">${esc(x.kurum)} · son işlem ${new Date(a.tarih).toLocaleDateString("tr-TR")}${tarihli(x) ? ` · <strong>${D.daysLeft(x.son_basvuru)} gün kaldı</strong>` : ""}</span></div>
      <label class="small"><span class="sr-only">Durum</span><select class="input" data-durum>${DURUMLAR.map(s => `<option${s === (a.durum || "Hazırlanıyor") ? " selected" : ""}>${s}</option>`).join("")}</select></label></div>
    <div class="takip-ilerleme" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${yuzde}" aria-label="İlerleme"><i style="width:${yuzde}%"></i></div>
    <details class="takip-adim"${a.acik ? " open" : ""}><summary>${n}/${ad.length} adım tamam</summary>
      <ul>${ad.map(s => `<li${s.ok ? ' class="ok"' : ""}><label><input type="checkbox" data-adim="${esc(s.k)}"${s.ok ? " checked" : ""}> <span>${s.resmi ? "<small>Kurumun adımı:</small> " : ""}${D.terim(s.t)}</span></label></li>`).join("")}</ul>
      <a class="btn ghost sm" ${link("basvuru", "id=" + x.id)}>Başvuru sayfasına git</a></details>
  </article>`;
}
function takipBagla(tab, d, apps) {
  tab.addEventListener("change", async e => {
    const kart = e.target.closest(".takip-kart"); if (!kart) return;
    const x = d.destekler.find(z => z.id === kart.dataset.app), a = apps.find(z => z.id === x.id);
    const yaz = async ds => { a.durum = DURUMLAR[ds]; await Store.saveApp({ id: x.id, durum: a.durum, values: a.values || {} }); };
    try {
      if (e.target.matches("[data-durum]")) await yaz(DURUMLAR.indexOf(e.target.value));
      const k = e.target.dataset.adim;
      if (k) {
        const on = e.target.checked, pr = await Store.profile() || {};
        if (k.startsWith("hz:")) await Store.saveProfile({ hazirlik: { ...(pr.hazirlik || {}), [k.slice(3)]: on } });
        else if (k === "basvur") await yaz(on ? Math.max(2, durumSira(a.durum)) : 1);
        else if (k === "sonuc") await yaz(on ? 3 : 2);
        else if (k === "form" && !on && durumSira(a.durum) >= 1) await yaz(0);
        else { const el = { ...(pr.adimlar || {}) }; el[x.id] = { ...(el[x.id] || {}), [k]: on }; await Store.saveProfile({ adimlar: el }); }
      }
      a.acik = true; kart.outerHTML = takipHTML(x, a, await Store.profile());
    } catch (err) { toast(err.message || "Kaydedilemedi."); }
  });
}
/* Kapanışı yaklaşan, size uygun destekler (90 gün içinde) */
function yaklasanHTML(d, p, apps = []) {
  const takip = new Set(apps.map(a => a.id));
  const L = d.destekler.filter(x => tarihli(x) && D.daysLeft(x.son_basvuru) >= 0 && D.daysLeft(x.son_basvuru) <= 90)
    .filter(x => takip.has(x.id) || (p && D.check(x, p).level !== "no" && (!(p.amaclar || []).length || (x.amac || []).some(a2 => p.amaclar.includes(a2)))))
    .sort((a, b) => a.son_basvuru.localeCompare(b.son_basvuru));
  return `<section class="yaklasan"><h3>⏰ Kapanışı yaklaşan, size uygun destekler</h3>${L.length
    ? `<ul>${L.map(x => { const g = D.daysLeft(x.son_basvuru); return `<li><a ${link("destek", "id=" + x.id)}>${esc(x.ad)}</a><span class="due ${g <= 21 ? "soon" : ""}">${g <= 0 ? "Bugün kapanıyor" : g + " gün kaldı"} · ${new Date(x.son_basvuru).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}</span><button type="button" class="btn ghost sm" data-takvim="${esc(x.id)}">📅 Takvime ekle</button></li>`; }).join("")}</ul>`
    : `<p class="small muted">Önümüzdeki 90 günde kapanacak, profilinize uyan destek yok. Desteklerin çoğu sürekli açık ya da çağrıya bağlı.</p>`}</section>`;
}

/* NACE kodu bulucu: alanın altında açılan arama; seçilen kod alana yazılır */
const ilkCumle = t => (String(t).split(/(?<=[.!?])\s/)[0] || "").trim();
function naceBulucuHTML(id) {
  return `<div class="nace-bul" data-hedef="${id}"><button type="button" class="nace-ac" aria-expanded="false">🔎 NACE kodumu bul</button>
    <div class="nace-panel" hidden><label class="small" for="${id}-q">İşinizi birkaç kelimeyle yazın</label><input class="input" id="${id}-q" type="search" autocomplete="off" placeholder="ör. ahşap mobilya imalatı, yazılım geliştirme">
    <ul class="nace-liste" aria-live="polite"></ul><p class="small muted">Kaynak: Ticaret Bakanlığı’nın TÜİK NACE Rev.2.1 listesi. Bu bir öneridir; kesin kodunuz vergi levhanızda yazar.</p></div></div>`;
}
document.addEventListener("click", async e => {
  const ac = e.target.closest(".nace-ac"), sec = e.target.closest("[data-nace]");
  if (ac) {
    const kutu = ac.closest(".nace-bul"), pnl = $(".nace-panel", kutu), q = $("input", pnl);
    pnl.hidden = !pnl.hidden; ac.setAttribute("aria-expanded", !pnl.hidden); if (pnl.hidden) return;
    if (!q.value) { const pr = await Store.profile().catch(() => null); q.value = ilkCumle((pr && pr.isTanimi) || ""); }
    q.focus(); naceListele(kutu);
  }
  if (sec) {
    const kutu = sec.closest(".nace-bul"), hedef = document.getElementById(kutu.dataset.hedef);
    hedef.value = sec.dataset.nace; hedef.dispatchEvent(new Event("input", { bubbles: true })); hedef.dispatchEvent(new Event("change", { bubbles: true }));
    $(".nace-panel", kutu).hidden = true; $(".nace-ac", kutu).setAttribute("aria-expanded", "false"); toast(`NACE kodu yazıldı: ${sec.dataset.nace}`);
  }
});
let naceZ;
document.addEventListener("input", e => { const k = e.target.closest(".nace-panel input"); if (k) { clearTimeout(naceZ); naceZ = setTimeout(() => naceListele(k.closest(".nace-bul")), 200); } });
async function naceListele(kutu) {
  const q = $(".nace-panel input", kutu).value.trim(), ul = $(".nace-liste", kutu);
  if (q.length < 3) { ul.innerHTML = `<li class="muted small">Ne yaptığınızı yazın: ör. “mobilya imalatı”, “oto tamiri”, “yazılım”.</li>`; return; }
  let r = []; try { r = await D.naceAra(q); } catch { ul.innerHTML = `<li class="missing small">Liste yüklenemedi. İnternet bağlantınızı kontrol edin.</li>`; return; }
  ul.innerHTML = r.length ? r.map(x => `<li><button type="button" data-nace="${esc(x.k)}"><b>${esc(x.k)}</b><span>${esc(x.t)}</span></button></li>`).join("")
    : `<li class="muted small">Eşleşen kod bulunamadı. Başka bir kelimeyle deneyin (ör. “üretim” yerine ürünün adı).</li>`;
}
const formValues = form => Object.fromEntries([...new FormData(form).entries()].map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]));

/* ---------- Tanıtım videosu (60 sn, kendi kendine oynayan animasyon) ---------- */
function player(el, { autoplay = false, dongu = false, sahneler = null, sure = 10 } = {}) {
  const tabs = ["KOSGEB", "TÜBİTAK", "Kalkınma ajansı", "Ticaret Bakanlığı", "TKDK", "SGK teşvikleri", "Eximbank", "Sanayi Bakanlığı", "KGF", "İŞKUR", "AB fonları", "Teşvik belgesi"];
  const pos = tabs.map((_, i) => [(i % 4) * 23 + (i * 7) % 6, 4 + Math.floor(i / 4) * 31 + (i * 5) % 4 * 2]);
  const typed = "Samsun’da 12 kişiyle mobilya üretiyoruz. CNC makinesi almak ve ihracata başlamak istiyoruz.";
  const S = [
    { cap: "Onlarca kurum, yüzlerce sayfa, her birinin kuralı farklı.", html: `<div class="t1">Devlet desteği çok. Bulmak zor.</div><div class="v-tabs">${tabs.map((t, i) => `<span class="v-tab" style="left:${pos[i][0]}%;top:${pos[i][1]}%;opacity:0">${t}</span>`).join("")}</div>`,
      tick(e, t) { $$(".v-tab", e).forEach((x, i) => { const on = t > 1 + i * .55; x.style.opacity = on ? 1 : 0; x.style.transform = on ? `rotate(${(i % 5) - 2}deg)` : "scale(.6)"; }); } },
    { cap: "Yapay zekâ sektörünüzü ve neye ihtiyacınız olduğunu çıkarır.", html: `<div class="t1">Önce işinizi anlatın.</div><div class="v-type"></div>`,
      tick(e, t) { $(".v-type", e).textContent = typed.slice(0, Math.max(0, Math.floor((t - .8) * 14))); } },
    { cap: "Ölçeğinizi güncel KOBİ yönetmeliğine göre biz belirleriz.", html: `<div class="t1">Çalışan sayınızı girin.</div><div class="v-count">0</div><div><span class="v-pill">Küçük işletme</span></div>`,
      tick(e, t) { $(".v-count", e).textContent = Math.min(12, Math.floor(t * 4)); $(".v-pill", e).classList.toggle("on", t > 4); } },
    { cap: "Hibe, kredi ve teşvikler kurum kurum. Size uymayanlar elenir.", html: `<div class="t1">Size uyanlar kurum kurum.</div><div class="v-kolon">${[["KOSGEB", ["Yapay Zekâ Kredisi", "Stratejik Ürün Desteği"]], ["TÜBİTAK", ["1702 Patent Tabanlı", "1831 Yeşil İnovasyon"]], ["Ticaret Bak.", ["Pazara Giriş Belgesi", "Fuar Desteği"]]].map(([k, l]) => `<div><b>${k}</b>${l.map(t => `<span class="vk">${t}</span>`).join("")}</div>`).join("")}</div>`,
      tick(e, t) { $$(".vk", e).forEach((n, i) => n.classList.toggle("on", t > 1 + i * .6)); } },
    { cap: "Her destek için bilgilerinizle doldurulmuş başvuru hazırlık formu; resmi form varsa o doldurulur.", html: `<div class="t1">Formunuz hazır.</div><div class="v-form">${["Firma unvanı", "Vergi no", "Çalışan sayısı", "İşletme ölçeği", "Proje adı"].map(k => `<div><span>${k}</span><b>✓ dolduruldu</b></div>`).join("")}</div>`,
      tick(e, t) { $$(".v-form b", e).forEach((b, i) => b.classList.toggle("on", t > 1.2 + i * .9)); } },
    { cap: "Ücretsiz hesap açın, size uygun destekleri kaçırmayın.", html: `<div class="v-iki"><div><div class="t1">Yeni destek çıkınca ilk siz öğrenin.</div><div class="t2">${esc(C.SITE_ADI)}</div></div><div class="v-note"><b>Size uygun yeni destek</b>Mali Destek Programı yayımlandı. Profilinize uyuyor.</div></div>`,
      tick(e, t) { $(".v-note", e).classList.toggle("on", t > 1.5); } }
  ];
  if (sahneler) S.splice(0, S.length, ...sahneler);
  const DUR = sahneler ? sure : 10, TOTAL = S.length * DUR, sn = x => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`;
  el.innerHTML = `<div class="time" aria-hidden="true"></div>${S.map(s => `<div class="scene">${s.html}</div>`).join("")}<div class="cap" aria-live="polite"></div><div class="bar"></div><button class="pause" type="button" hidden aria-label="Videoyu durdur"><span aria-hidden="true">❚❚</span></button><button class="ctrl" type="button" aria-label="Tanıtım videosunu oynat"><span aria-hidden="true">▶</span></button>`;
  const scenes = $$(".scene", el); let t = 0, last = 0, playing = false, raf, cur = -1;
  const capEl = $(".cap", el), capH = () => el.style.setProperty("--cap", capEl.offsetHeight + "px");
  if (window.ResizeObserver) new ResizeObserver(capH).observe(capEl);
  const draw = () => {
    const i = Math.min(S.length - 1, Math.floor(t / DUR)); const lt = t - i * DUR;
    if (i !== cur) { scenes.forEach((s, j) => s.classList.toggle("on", j === i)); capEl.textContent = S[i].cap; cur = i; capH(); }
    S[i].tick(scenes[i], lt); $(".bar", el).style.width = (t / TOTAL * 100) + "%";
    $(".time", el).textContent = `${sn(t)} / ${sn(TOTAL)}`;
  };
  const loop = now => { if (!playing) return; t += Math.max(0, now - last) / 1000; last = now; if (t >= TOTAL) { if (dongu) { t = 0; cur = -1; } else { t = TOTAL - .01; draw(); stop(true); return; } } draw(); raf = requestAnimationFrame(loop); };
  const start = () => { if (t >= TOTAL - .1) { t = 0; cur = -1; } playing = true; last = performance.now(); $(".ctrl", el).hidden = true; $(".pause", el).hidden = false; raf = requestAnimationFrame(loop); };
  const stop = end => { playing = false; cancelAnimationFrame(raf); $(".ctrl", el).hidden = false; $(".pause", el).hidden = true; $(".ctrl span", el).textContent = end ? "↺" : "▶"; };
  $(".ctrl", el).onclick = start; $(".pause", el).onclick = () => stop(false);
  draw(); if (autoplay) start();
  return { start, seek: s => { t = s; draw(); } };
}

// Öneri çeşitliliği: puan sırasını koruyarak kurumları sırayla dağıtır (ilk sıralar tek bir kurumla dolmasın)
function cesitlendir(rows) {
  const g = new Map(); rows.forEach(r => { const k = r.x.kurum; if (!g.has(k)) g.set(k, []); g.get(k).push(r); });
  const out = []; let kalan = rows.length;
  while (kalan) for (const l of g.values()) if (l.length) { out.push(l.shift()); kalan--; }
  return out;
}

/* ---------- Ana sayfa ---------- */
const P = {};
P.index = async () => {
  // Giriş yapmış kullanıcı eklenti düğmesiyle doğrudan kurulum sayfasına gider
  // Veriye dayalı bölümler önce: giriş kütüphanesi (CDN) yüklenemese de dolsunlar
  const d = await D.data(); const kurum = new Set(d.destekler.map(x => x.kurum)).size;
  try { oneCikanlar(d, kurum); } catch (e) { console.warn("öne çıkanlar", e); }
  try { analizKartlari(d); } catch (e) { console.warn("analiz kartları", e); }
  try { if (await Store.user()) { const e = $("#eklenti-cta"); if (e) e.href = D.href ? D.href("eklenti") : "eklenti.html"; } } catch { /* giriş kütüphanesi yok */ }
  $("#stat").textContent = `${d.destekler.length} destek programı, ${kurum} kurum`;
  // Ana video site açılır açılmaz kendiliğinden başlar ve sonsuz döngüde döner; durdurma düğmesi yok.
  // Ana video site açılınca kendiliğinden başlar ve sürekli döner (işletim sistemi animasyon ayarından bağımsız)
  if ($("#video")) { const pl = player($("#video"), { autoplay: true, dongu: true }); window.__player = pl; }
  kurBolumu();
};

/* Ana sayfa analiz kartları: sitenin kendi analizi örnek cümleye uygulanır, uygunluk kontrolü gerçek veriyle yapılır */
function analizKartlari(d) {
  // Analiz bölümü sayfada olmasa da hesap yapılır: ilk ekran ve "Nasıl çalışır?" sayıları buradan gelir
  const cumle = ($("#an-cumle") || {}).textContent || "Samsun’da 12 kişiyle mobilya üretiyoruz. CNC makinesi almak ve ihracata başlamak istiyoruz.";
  const yok = {};
  // Örnek işletmenin profili: cümleden analizle çıkanlar + örnek kayıt bilgileri (unvan, NACE, işletme türü, ciro)
  const a = D.ruleAnalyze(cumle), b = D.metinBilgi(cumle) || {};
  const ORNEK = { firmaUnvani: "Örnek Mobilya Ltd. Şti.", naceKodu: "31.02", isletmeTuru: "Bağımsız işletme", ciro: 18000000 };
  const ol = b.calisan != null ? D.classify(b.calisan, ORNEK.ciro) : null;
  const p = { sektorler: a.sektorler || [], amaclar: a.amaclar || [], il: b.il || "", calisan: b.calisan, ciro: ORNEK.ciro, olcek: ol && ol.olcek, ihracat: b.ihracat };
  const satir = (k, v) => v ? `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>` : "";
  ($("#an-profil") || yok).innerHTML = satir("Sektör · NACE", [p.sektorler.map(s => D.SEKTOR[s] || s).join(", "), ORNEK.naceKodu].filter(Boolean).join(" · "))
    + satir("İşletme türü", ORNEK.isletmeTuru) + satir("KOBİ ölçeği", p.olcek ? (D.OLCEK[p.olcek] || p.olcek) : "")
    + satir("Çalışan", b.calisan != null ? b.calisan + " kişi" : "") + satir("Yıllık net satış", tl(ORNEK.ciro)) + satir("İl", p.il);
  if (ol && ol.neden && $("#an-olcek")) ($("#an-olcek") || yok).textContent = "KOBİ ölçeği: " + ol.neden;
  ($("#an-ihtiyac") || yok).innerHTML = [...p.amaclar.map(x => D.AMAC[x] || x), ...(b.ihracat && !p.amaclar.includes("ihracat") ? ["İhracat"] : [])].map(x => `<i>${esc(x)}</i>`).join("");
  // Sonuçlar sayfasıyla aynı hesap
  const rows = d.destekler.map(x => ({ x, c: D.check(x, p) }));
  const hedef = r => !p.amaclar.length || (r.x.amac || []).some(m => p.amaclar.includes(m));
  const uygun = rows.filter(r => ["ok", "mid", "kontrol"].includes(r.c.level) && hedef(r));
  ($("#an-sayi") || yok).textContent = uygun.length; ($("#an-taranan") || yok).textContent = d.destekler.length;
  const ds = document.querySelector("#nasil .d-say"); if (ds) { ds.dataset.hedef = uygun.length; if (ds.textContent !== "0") ds.textContent = uygun.length; }
  const a3 = document.querySelector("#hd .hx-say"); if (a3) { a3.dataset.hedef = uygun.length; a3.textContent = uygun.length; }
  const h4 = document.querySelector("#h4 .h4-say"); if (h4) { h4.dataset.hedef = uygun.length; h4.textContent = uygun.length; }
  const tur = x => (TUR[x.tur] || x.tur || "").toLocaleLowerCase("tr");
  const gerekce = r => { const t = (r.c.r || []).filter(q => q.hard && q.ok).map(q => q.t.split(":")[0].toLocaleLowerCase("tr")); return t.length ? t.join(", ").replace(/^./, c => c.toLocaleUpperCase("tr")) + " şartları uyuyor." : "Temel şartlar uyuyor."; };
  const once = ["kosgeb-kapasite-gelistirme", "yd-a99207fc", "yd-10ccb0b2"];
  const sec = [...once.map(id => uygun.find(r => r.x.id === id && r.c.level === "ok")).filter(Boolean), ...uygun.filter(r => r.c.level === "ok" && !once.includes(r.x.id))].slice(0, 3);
  ($("#an-eslesen") || yok).innerHTML = sec.map(r => `<li><div><b><a ${link("destek", "id=" + r.x.id)}>${esc(r.x.ad)}</a></b><small>${esc(r.x.kurum)} · ${esc(tur(r.x))}</small></div><em>Uygun olabilir</em><p>${esc(gerekce(r))}</p></li>`).join("");
  // Elenenler: hangi kesin şartın uymadığı, okunur cümleyle
  const neden = r => { const q = (r.c.r || []).find(q => q.hard && !q.ok); if (!q) return "Şartlar uymuyor."; const [k, v] = [q.t.split(":")[0], (q.t.split(":")[1] || "").trim()];
    if (/bölge/i.test(k)) return `${p.il}, programın illeri arasında değil.`; if (/sektör/i.test(k)) return `Yalnızca ${v.toLocaleLowerCase("tr")} sektörü için.`; if (/ölçek/i.test(k)) return `Yalnızca ${v.toLocaleLowerCase("tr")} için.`; return q.t; };
  const elenen = rows.filter(r => r.c.level === "no");
  const el = [...["yd-87175d4c", "oka-bolgesel-destek"].map(id => elenen.find(r => r.x.id === id)).filter(Boolean), ...elenen].filter((r, i, a) => a.indexOf(r) === i).slice(0, 2);
  ($("#an-elenen") || yok).innerHTML = el.map(r => `<li><b>${esc(r.x.ad)}</b><small>${esc(r.x.kurum)} · ${esc(tur(r.x))}</small><p>${esc(neden(r))}</p></li>`).join("");
}
/* Ana sayfa: son başvurusu en yakın 3 açık destek (veriden, her hafta kendiliğinden yenilenir) */
function oneCikanlar(d, kurum) {
  const ul = $("#oc-liste"); if (!ul) return;
  const t = new Date(), bugun = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  const acik = d.destekler.filter(x => x.son_basvuru && x.son_basvuru >= bugun).sort((a, b) => a.son_basvuru.localeCompare(b.son_basvuru)).slice(0, 3);
  const gun = s => Math.max(0, Math.round((new Date(s + "T00:00:00") - new Date(bugun + "T00:00:00")) / 864e5));
  ul.innerHTML = acik.map(x => `<li><a class="oc-kart" ${link("destek", "id=" + x.id)}>
      <span class="oc-kurum">${esc(x.kurum)}</span>
      <b>${esc(x.ad)}</b>
      <span class="oc-alt">${esc(turMetni(x))}${x.ust_limit ? " · en fazla " + esc(short(x.ust_limit)) : ""}</span>
      <span class="oc-son"><em>${gun(x.son_basvuru) ? gun(x.son_basvuru) + " gün kaldı" : "Bugün son gün"}</em> · son başvuru ${new Date(x.son_basvuru + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}</span>
    </a></li>`).join("");
  const h = $("#oc-haber");
  if (h && d.guncelleme) h.textContent = `Destek listesi ${new Date(d.guncelleme).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })} tarihinde resmi kaynaklardan güncellendi · ${d.destekler.length} destek, ${kurum} kurum.`;
  if (!acik.length) { const s = $("#one-cikan"); if (s) s.hidden = true; }
}
/* Telefona kurulum: Android/Chrome'da yükleme penceresi, iPhone'da Paylaş › Ana Ekrana Ekle yönergesi; masaüstünde QR kod */
let kurIstemi = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); kurIstemi = e; const b = document.getElementById("kur-btn"); if (b) b.hidden = false; });
function kurBolumu() {
  const kutu = $("#kur"); if (!kutu) return;
  const kurulu = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (kurulu) { kutu.hidden = true; return; }
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const telefon = ios || android || matchMedia("(max-width: 700px)").matches;
  const qr = $("#kur-qr"); if (qr) qr.hidden = true;
  $("#kur-adim").innerHTML = (ios ? ["Safari’de alttaki <b>Paylaş</b> düğmesine (kare ve yukarı ok) dokunun.", "Listeden <b>Ana Ekrana Ekle</b>’yi seçin.", "Sağ üstteki <b>Ekle</b>’ye dokunun; FonRota simgesi ana ekranınıza gelir."]
    : android ? ["Aşağıdaki <b>Uygulamayı yükle</b> düğmesine dokunun.", "Düğme görünmüyorsa Chrome’da sağ üstteki <b>⋮</b> menüsünden <b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>’yi seçin."]
    : ["Bu sayfayı telefonunuzun tarayıcısında açın.", "iPhone’da Safari’nin <b>Paylaş</b> menüsünden, Android’de Chrome’un <b>⋮</b> menüsünden <b>Ana Ekrana Ekle</b>’yi seçin.", "Bilgisayarınıza da kurmak isterseniz Chrome veya Edge’de adres çubuğundaki yükleme simgesine tıklayın."]).map(t => `<li>${t}</li>`).join("");
  $("#kur-btn").hidden = !kurIstemi;
  $("#kur-btn").onclick = async () => { if (!kurIstemi) return; kurIstemi.prompt(); const r = await kurIstemi.userChoice.catch(() => null); kurIstemi = null; $("#kur-btn").hidden = true; if (r && r.outcome === "accepted") toast("FonRota ana ekranınıza eklendi."); };
}
addEventListener("appinstalled", () => { const k = document.getElementById("kur"); if (k) k.hidden = true; });

// Uzun listeler: ilk N destek görünür, en altta "Daha fazla göster" ile N'er N'er açılır
function dahaFazla(ul, n = 12) {
  if (!ul) return;
  const eski = ul.nextElementSibling; if (eski && eski.classList.contains("daha-fazla")) eski.outerHTML = "";
  const li = [...ul.children].filter(e => e.tagName === "LI" && !e.classList.contains("empty"));
  if (li.length <= n) return;
  let acik = n;
  const btn = Object.assign(document.createElement("button"), { type: "button", className: "btn ghost daha-fazla" });
  const ciz = () => {
    li.forEach((e, i) => e.hidden = i >= acik);
    const kalan = li.length - acik;
    btn.textContent = `Daha fazla göster (${kalan} destek daha)`;
    btn.hidden = kalan <= 0;
  };
  btn.onclick = () => { const ilkYeni = li[acik]; acik += n; ciz(); const h = ilkYeni && ilkYeni.querySelector("a,button"); if (h) h.focus({ preventScroll: true }); };
  ul.after(btn); ciz();
}

/* ---------- Tüm destekler ---------- */
P.destekler = async () => {
  const d = await D.data(); const prof = await Store.profile(); const girisli = !!(await Store.user());
  $("#notice").innerHTML = sampleNotice(d);
  // Test yapılmadıysa "en uygun" sıralamanın dayanağı yok: son başvurusu yakın olan önce gelir
  const st = { tur: "", kurum: "", il: prof?.il || "", olcek: prof?.olcek || "", q: "", sort: prof ? "uygun" : "tarih" };
  if (!prof) { const o = $("#f-sort option[value=uygun]"); if (o) o.remove(); $("#f-sort").value = "tarih"; }
  const kurumSay = {}; d.destekler.forEach(x => kurumSay[x.kurum] = (kurumSay[x.kurum] || 0) + 1);
  $("#f-kurum").innerHTML = `<option value="">Tüm kurumlar</option>` + Object.keys(kurumSay).sort((a, b) => a.localeCompare(b, "tr")).map(k => `<option value="${esc(k)}">${esc(k)} (${kurumSay[k]})</option>`).join("");
  $("#f-il").innerHTML = `<option value="">Tüm iller</option>` + ILLER.map(i => `<option${i === st.il ? " selected" : ""} translate="no">${i}</option>`).join("");
  $("#f-olcek").innerHTML = `<option value="">Tüm ölçekler</option>` + Object.entries(OLCEK).map(([k, v]) => `<option value="${k}"${k === st.olcek ? " selected" : ""}>${v}</option>`).join("");
  const render = () => {
    const p = st.il || st.olcek ? { ...(prof || {}), il: st.il, olcek: st.olcek } : prof;
    let rows = d.destekler.map(x => ({ x, c: D.check(x, p) })).filter(({ x }) => (!st.tur || x.tur === st.tur) && (!st.kurum || x.kurum === st.kurum) && (!st.q || D.low(x.ad + " " + x.kurum + " " + x.ozet).includes(D.low(st.q))));
    rows.sort((a, b) => st.sort === "tarih" ? sonTarih(a.x).localeCompare(sonTarih(b.x)) : st.sort === "tutar" ? (b.x.ust_limit || 0) - (a.x.ust_limit || 0) : b.c.score - a.c.score);
    const hedefe = r => !(prof?.amaclar || []).length || (prof?.amaclar || []).some(a => (r.x.amac || []).includes(a));
    $("#count").innerHTML = (rows.length < d.destekler.length ? `${d.destekler.length} destekten ${rows.length} tanesi listeleniyor.` : `${rows.length} destek listeleniyor.`) + (p ? (() => { const uy = rows.filter(r => hedefe(r) && ["ok", "kontrol", "mid"].includes(r.c.level)); const kn = uy.filter(r => r.c.level !== "ok").length; return ` Uygunluk testindeki bilgilerinize göre <strong>${uy.length}</strong> tanesi hedefinize uyuyor${kn ? ` (${kn} tanesinde kontrol etmeniz gereken bir şart var)` : ""}. Kesin şartlar her desteğin resmi metninde.${girisli ? "" : ` <a href="#" id="profil-sil">Test bilgilerimi sil</a>`}`; })() : "");
    const ps = $("#profil-sil"); if (ps) ps.onclick = async e => { e.preventDefault(); D.LS.del("profile"); D.LS.del("draft"); D.LS.del("mmFiltre"); toast("Test bilgileriniz bu tarayıcıdan silindi."); setTimeout(() => location.reload(), 600); };
    $("#list").innerHTML = rows.length ? rows.map(r => itemRow(r.x, r.c)).join("") : `<li class="empty">Bu filtrelerle eşleşen destek yok.</li>`;
    dahaFazla($("#list"), 15);
  };
  $$("#f-tur .chip").forEach(b => b.onclick = () => { $$("#f-tur .chip").forEach(c => c.setAttribute("aria-pressed", c === b)); st.tur = b.dataset.v; render(); });
  $("#f-kurum").onchange = e => { st.kurum = e.target.value; render(); };
  $("#f-il").onchange = e => { st.il = e.target.value; render(); };
  $("#f-olcek").onchange = e => { st.olcek = e.target.value; render(); };
  $("#f-q").oninput = e => { st.q = e.target.value; render(); };
  $("#f-sort").onchange = e => { st.sort = e.target.value; render(); };
  if (!prof) $("#cta-test").hidden = false;
  render();
};

// Testte seçilen aralıkların okunur adı (rapor ve profil için)
const ARALIK_AD = { "0": "Çalışan yok", "1-9": "1–9 Kişi", "10-49": "10–49 Kişi", "50-249": "50–249 Kişi", "250+": "250 Kişi ve Üzeri",
  "0-10m": "10 Milyon TL’ye Kadar", "10m-100m": "10 – 100 milyon TL", "100m-1b": "100 Milyon – 1 Milyar TL", "1b+": "1 Milyar TL Üzeri" };
/* ---------- Uygunluk testi (4 adım: alan, büyüklük, iş tanımı, son bilgiler) ---------- */
P.bul = async () => {
  const adim = Math.min(4, Math.max(1, +params().get("adim") || 1));
  const draft = { ...(await Store.profile() || {}), ...D.LS.get("draft", {}) };
  const save = v => D.LS.set("draft", { ...D.LS.get("draft", {}), ...v });
  $$(".progress i").forEach((i, n) => i.classList.toggle("on", n < adim));
  $("#adim-no").textContent = `Adım ${adim} / 4`;
  const box = $("#wizard");
  if (adim === 1) {
    const IKON = {
      imalat: '<path d="M3 21V10l5 3V10l5 3V6l8 4v11z"/><path d="M7 17h2M12 17h2M17 17h1"/>',
      tarim: '<path d="M12 21V9"/><path d="M12 13c-4 0-6-3-6-6 4 0 6 2 6 6zM12 11c0-4 3-6 6-6 0 4-2 6-6 6z"/><path d="M5 21h14"/>',
      bilisim: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 9l-2 2 2 2M15 9l2 2-2 2M8 20h8"/>',
      turizm: '<path d="M3 20h18"/><path d="M5 20V9l7-5 7 5v11"/><path d="M10 20v-5h4v5"/>',
      enerji: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
      saglik: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>',
      ticaret: '<path d="M4 9h16l-1.5 11h-13z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/>',
      hizmet: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21a7 7 0 0 1 14 0"/><path d="M15.5 12.5l2 1.5"/>',
      insaat: '<path d="M2 20h20"/><path d="M5 20V8h6v12M11 12h8v8"/><path d="M5 8l3-4 3 4"/>',
      lojistik: '<rect x="2" y="7" width="12" height="10" rx="1"/><path d="M14 10h4l3 3v4h-7"/><circle cx="6.5" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>'
    };
    const ACIK = { imalat: "Fabrika, atölye, üretim.", tarim: "Tarım, hayvancılık, gıda işleme.", bilisim: "Yazılım, uygulama, BT hizmeti.", turizm: "Otel, restoran, seyahat.",
      enerji: "Güneş, rüzgâr, enerji verimliliği.", saglik: "Klinik, medikal ürün, ilaç.", ticaret: "Mağaza, toptan, e-ticaret.", hizmet: "Danışmanlık, eğitim, tasarım.",
      insaat: "Yapı, taahhüt, yapı malzemesi.", lojistik: "Nakliye, depolama, kargo." };
    const secS = draft.sektorler || [];
    box.innerHTML = `<h1>Hangi alanda çalışıyorsunuz?</h1>
      <p class="muted">En yakın olanı seçin; iki alanda çalışıyorsanız ikisini de seçebilirsiniz.</p>
      <div class="secim-kartlar" role="group" aria-label="Çalıştığınız alan">${Object.entries(SEKTOR).filter(([k]) => k !== "tumu").map(([k, v]) => `<button type="button" class="secim-kart" data-v="${k}" aria-pressed="${secS.includes(k)}">
        <span class="sk-ikon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IKON[k] || ""}</svg></span>
        <span class="sk-metin"><b>${v}</b><small>${ACIK[k] || ""}</small></span><span class="sk-tik" aria-hidden="true"></span></button>`).join("")}
        <button type="button" class="secim-kart" data-v="diger" aria-pressed="${!!draft.alanDiger}">
        <span class="sk-ikon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/></svg></span>
        <span class="sk-metin"><b>Listede yok / Diğer</b><small>Alanınızı kendiniz yazın.</small></span><span class="sk-tik" aria-hidden="true"></span></button></div>
      <label class="field alan-diger" for="alan-diger" ${draft.alanDiger ? "" : "hidden"}><span>Hangi alanda çalışıyorsunuz?</span><input class="input" id="alan-diger" value="${esc(draft.alanDiger || "")}" placeholder="ör. matbaa, kuyumculuk, oto servis, eğitim kursu"><small>Uygunluğu bu bilgiyle değerlendiririz; 3. adımda işinizi biraz daha anlatabilirsiniz.</small></label>
      <p class="small muted secim-say" id="secim-say" aria-live="polite"></p>
      <div class="nav-btns"><span></span><button class="btn seal" type="button" id="ileri">Devam et</button></div>`;
    const say = () => { const n = $$(".secim-kart[aria-pressed=true]").length;
      $("#secim-say").textContent = n ? `${n} alan seçildi.` : "Emin değilseniz seçmeden de devam edebilirsiniz."; };
    $$(".secim-kart").forEach(b => b.onclick = () => {
      const ac = b.getAttribute("aria-pressed") !== "true";
      // En fazla iki alan: üçüncüsü seçilince en eski seçim kalkar
      if (ac) { const secili = $$(".secim-kart[aria-pressed=true]"); if (secili.length >= 2) secili[0].setAttribute("aria-pressed", "false"); }
      b.setAttribute("aria-pressed", String(ac));
      const diger = $(".secim-kart[data-v=diger]").getAttribute("aria-pressed") === "true";
      $(".alan-diger").hidden = !diger; if (diger && b.dataset.v === "diger") $("#alan-diger").focus();
      say(); });
    say();
    $("#ileri").onclick = () => {
      const diger = $(".secim-kart[data-v=diger]").getAttribute("aria-pressed") === "true", alan = diger ? $("#alan-diger").value.trim() : "";
      if (diger && !alan) { toast("Hangi alanda çalıştığınızı yazın."); $("#alan-diger").focus(); return; }
      // Listede olmayan alan: yazılan metinden bilinen bir sektör çıkıyorsa o da işaretlenir; metin 2. adımdaki iş tanımına taşınır
      const secS2 = $$(".secim-kart[aria-pressed=true]").map(c => c.dataset.v).filter(v => v !== "diger");
      const cikan = alan ? (D.ruleAnalyze(alan).sektorler || []).filter(k => SEKTOR[k]) : [];
      const ek = alan && !(draft.isTanimi || "").trim() ? { isTanimi: `${alan[0].toLocaleUpperCase("tr")}${alan.slice(1)} alanında çalışıyoruz.` } : {};
      save({ sektorler: [...new Set([...secS2, ...cikan])].slice(0, 2), alanDiger: alan, ...ek }); go("bul", "adim=2"); };
  }
  if (adim === 3) {  // ölçek (ana sayfadaki sırayla: 1 alan, 2 işinizi anlatın, 3 ölçek, 4 son bilgiler)
    const CAL = [["0", "Yalnızca Ben", "Çalışanım yok.", 0], ["1-9", "1–9 Kişi", "", 5], ["10-49", "10–49 Kişi", "", 25], ["50-249", "50–249 Kişi", "", 100], ["250+", "250 Kişi ve Üzeri", "", 300]];
    const CIRO = [["0-10m", "10 Milyon TL’ye Kadar", "", 5e6], ["10m-100m", "10–100 Milyon TL", "", 5e7], ["100m-1b", "100 Milyon – 1 Milyar TL", "", 5e8], ["1b+", "1 Milyar TL Üzeri", "", 2e9], ["bilmiyorum", "Bilmiyorum", "", null]];
    // Daha önce tam rakam girildiyse ilgili aralık seçili gelir
    const calA = draft.calisanAralik || (num(draft.calisan) == null ? "" : (n => n === 0 ? "0" : n < 10 ? "1-9" : n < 50 ? "10-49" : n < 250 ? "50-249" : "250+")(num(draft.calisan)));
    const ciroA = draft.ciroAralik || (num(draft.ciro) == null ? "" : (n => n <= 1e7 ? "0-10m" : n <= 1e8 ? "10m-100m" : n <= 1e9 ? "100m-1b" : "1b+")(num(draft.ciro)));
    const kart = (grup, [k, ad, alt], sec) => `<button type="button" class="aralik${k === "bilmiyorum" ? " ortala" : ""}" role="radio" data-grup="${grup}" data-v="${k}" aria-checked="${k === sec}"><b>${ad}</b>${alt ? `<small>${alt}</small>` : ""}</button>`;
    box.innerHTML = `<h1>İşletmeniz ne büyüklükte?</h1>
      <p class="muted">İki kısa soru. Ölçeğinizi (mikro, küçük, orta) güncel KOBİ yönetmeliğine göre biz belirleriz.</p>
      <h2 class="secim-baslik ilk">Kaç kişi çalışıyor?</h2>
      <p class="small muted secim-not">Siz dahil değil; SGK’lı çalışan sayısı.</p>
      <details class="nereden secim-nereden"><summary>Nereden bulurum?</summary><p>${D.terim(ALANLAR.calisan.nerede)}</p></details>
      <div class="araliklar" role="radiogroup" aria-label="Çalışan sayısı">${CAL.map(c => kart("cal", c, calA)).join("")}</div>
      <h2 class="secim-baslik">Yıllık satışınız (ciro) ne kadar?</h2>
      <p class="small muted secim-not">Son kapanan yılın net satışı. Bilmiyorsanız “Bilmiyorum” deyin.</p>
      <details class="nereden secim-nereden"><summary>Nereden bulurum?</summary><p>${D.terim(ALANLAR.ciro.nerede)}</p></details>
      <div class="araliklar" role="radiogroup" aria-label="Yıllık net satış">${CIRO.map(c => kart("ciro", c, ciroA)).join("")}</div>
      <details class="tam-rakam"><summary>Tam rakamları girmek istiyorum</summary>
        <p class="small muted">Girerseniz başvuru formlarınız da bu rakamlarla dolar.</p>
        <div class="row">${fieldHTML("calisan", draft.calisanAralik ? "" : draft.calisan)}${fieldHTML("ciro", draft.ciroAralik ? "" : draft.ciro)}</div>
        <label class="field" for="f-bilanco"><span>Yıllık bilanço toplamı (TL, isteğe bağlı)</span><input class="input" id="f-bilanco" type="number" inputmode="numeric" min="0" value="${esc(draft.bilanco)}"></label>
      </details>
      <div id="olcek" aria-live="polite"></div>
      <div class="nav-btns"><a class="btn ghost" ${link("bul", "adim=2")}>Geri</a><button class="btn seal" type="button" id="ileri">Devam et</button></div>`;
    const secili = g => $(`.aralik[data-grup=${g}][aria-checked=true]`)?.dataset.v || "";
    const deger = () => {
      const tc = num($("#f-calisan").value), tr = num($("#f-ciro").value), tb = num($("#f-bilanco").value);
      const c = CAL.find(x => x[0] === secili("cal")), r = CIRO.find(x => x[0] === secili("ciro"));
      return { tam: tc != null, calisan: tc != null ? tc : c ? c[3] : null, ciro: tr != null ? tr : r ? r[3] : null, bilanco: tb };
    };
    const upd = () => { const v = deger(), c = D.classify(v.calisan, v.ciro, v.bilanco);
      $("#olcek").innerHTML = c ? `<div class="size-result"><span class="small muted">Ölçeğiniz</span><strong>${OLCEK[c.olcek]}</strong><span class="small">${esc(c.neden)}</span></div>` : ""; };
    $$(".aralik").forEach(b => b.onclick = () => { $$(`.aralik[data-grup=${b.dataset.grup}]`).forEach(x => x.setAttribute("aria-checked", String(x === b))); upd(); });
    $$("#wizard input").forEach(i => i.oninput = () => {
      // Tam rakam yazılınca kartlar da ona göre işaretlensin
      const n = num($("#f-calisan").value); if (n != null) { const k = n === 0 ? "0" : n < 10 ? "1-9" : n < 50 ? "10-49" : n < 250 ? "50-249" : "250+"; $$(".aralik[data-grup=cal]").forEach(x => x.setAttribute("aria-checked", String(x.dataset.v === k))); }
      upd(); });
    upd();
    $("#ileri").onclick = () => {
      const v = deger();
      if (v.calisan == null) { toast("Kaç kişi çalıştığını seçin."); $(".aralik[data-grup=cal]").focus(); return; }
      const c = D.classify(v.calisan, v.ciro, v.bilanco);
      const tamCiro = num($("#f-ciro").value) != null;
      save({ calisan: v.tam ? $("#f-calisan").value : "", calisanAralik: v.tam ? "" : secili("cal"),
        ciro: tamCiro ? $("#f-ciro").value : "", ciroAralik: tamCiro ? "" : secili("ciro"), bilanco: $("#f-bilanco").value,
        ...(c ? { olcek: c.olcek, olcekAdi: OLCEK[c.olcek] } : {}) });
      go("bul", "adim=4");
    };
  }
  if (adim === 2) {
    // Alan (1. adım) ve ihtiyaçlar burada tekrar sorulmaz; analiz yalnızca yeni önerileri gösterir
    const secA = draft.amaclar || [], secS = draft.sektorler || [];
    const birles = (a, b) => [...new Set([...(a || []), ...(b || [])])];
    box.innerHTML = `<h1>İşinizi birkaç cümleyle anlatın</h1>
      <p class="muted">İsterseniz ne ürettiğinizi veya sattığınızı ve ne yapmak istediğinizi yazın; gözden kaçan bir ihtiyaç varsa ekleyelim, faaliyet kodunuzu (NACE) önerelim.</p>
      <label class="field" for="metin"><span>İşiniz ve hedefiniz <em class="opsiyonel">(zorunlu değil)</em></span><textarea class="input" id="metin" rows="5" aria-describedby="metin-not" placeholder="ör. Samsun’da 12 kişiyle mobilya üretiyoruz. CNC makinesi almak ve ihracata başlamak istiyoruz.">${esc(draft.isTanimi)}</textarea>
        <small id="metin-not">Yazmak zorunda değilsiniz; boş bırakıp <strong>Devam et</strong>’e basabilirsiniz. Yazarsanız ya da sesli anlatırsanız sonuçları size göre daha iyi daraltırız.</small></label>
      <div class="actions"><button class="btn ghost ses-dug" type="button" id="ses" hidden aria-pressed="false">🎤 Sesli anlatın</button><button class="btn seal" type="button" id="analiz">İşimi analiz et</button></div>
      <p class="small ses-durum" id="ses-durum" aria-live="polite" hidden></p>
      <div id="sonuc" aria-live="polite"></div>
      <div class="nav-btns"><a class="btn ghost" ${link("bul", "adim=1")}>Geri</a><button class="btn" type="button" id="ileri">Devam et</button></div>`;
    let oneri = null;
    const goster = r => {
      oneri = r;
      const yS = (r.sektorler || []).filter(k => SEKTOR[k] && !secS.includes(k)), yA = (r.amaclar || []).filter(k => AMAC[k] && !secA.includes(k));
      const cip = (k, t, tur) => `<button type="button" class="chip" data-tur="${tur}" data-v="${k}" aria-pressed="true">${esc(t)}</button>`;
      $("#sonuc").innerHTML = `<div class="ai-box">
        ${r.ozet ? `<h3>Anladığımız kadarıyla</h3><p>${esc(r.ozet)}</p>` : ""}
        ${yS.length || yA.length ? `<p class="small" style="margin-top:10px">Yazdıklarınıza göre bunları da <strong>ekledik</strong>. İstemediğinize dokunup çıkarabilirsiniz:</p>
          <div class="chips" id="oneriler">${yS.map(k => cip(k, SEKTOR[k], "s")).join("")}${yA.map(k => cip(k, AMAC[k], "a")).join("")}</div>`
          : `<p class="small" style="margin:10px 0 0">Seçtikleriniz yazdıklarınızla uyumlu; eklenecek yeni bir şey bulamadık.</p>`}
        ${bilgiOzet($("#metin").value)}
        ${r.nace_onerisi ? `<p class="small" style="margin-top:12px">Olası faaliyet kodu: <strong>${esc(r.nace_onerisi)}</strong> <span class="muted">(öneri; kesin kodunuz vergi levhanızda yazar)</span></p>` : ""}</div>`;
      $$("#oneriler .chip").forEach(c => c.onclick = () => c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true"));
    };
    $("#analiz").onclick = async () => {
      const metin = $("#metin").value.trim(); if (metin.length < 15) { toast("Biraz daha ayrıntı yazın: en az bir cümle."); $("#metin").focus(); return; }
      const b = $("#analiz"); b.disabled = true; b.textContent = "Analiz ediliyor…";
      let r = null; try { if (await D.aiAvailable()) r = await D.ai("analiz", { metin }); } catch {}
      if (!r) r = D.ruleAnalyze(metin);
      if (!r.nace_onerisi) { const n = await D.naceAra(ilkCumle(metin), 1).catch(() => []); if (n[0]) r.nace_onerisi = `${n[0].k} ${n[0].t}`; }
      goster(r);
      b.disabled = false; b.textContent = "Tekrar analiz et";
    };
    sesliAnlatim($("#ses"), $("#metin"), $("#ses-durum"), () => $("#analiz").click());
    $("#ileri").onclick = () => {
      const metin = $("#metin").value.trim();
      // Analiz edilmeden yazılıp geçilirse metin kurallarla okunur, öneriler yine eklenir
      if (metin.length >= 15 && !oneri) goster(D.ruleAnalyze(metin));
      const ek = t => $$(`#oneriler .chip[data-tur=${t}][aria-pressed=true]`).map(c => c.dataset.v);
      save({ isTanimi: metin, sektorler: birles(secS, ek("s")), amaclar: birles(secA, ek("a")),
        ...(oneri ? { isOzet: oneri.ozet, naceOneri: oneri.nace_onerisi } : {}), ...metindenTaslak(metin, draft) });
      go("bul", "adim=3");
    };
  }
  if (adim === 4) {
    box.innerHTML = `<h1>Son birkaç bilgi</h1>
      <div class="son4"><div class="row">${fieldHTML("il", draft.il, { req: true })}${fieldHTML("kurulusYili", draft.kurulusYili, { req: true })}</div>
      ${fieldHTML("sirketTuru", draft.sirketTuru)}
      <label class="field" for="f-tip"><span>Başvuruyu kim yapacak?</span><select class="input" id="f-tip">${[["sirket", "Şirket veya şahıs işletmesi"], ["ciftci", "Çiftçi / tarımsal üretici (ÇKS kayıtlı)"], ["kooperatif", "Kooperatif veya üretici birliği"], ["isbirligi", "Oda, borsa, ihracatçı birliği, OSB veya sektör derneği"], ["kamu", "Kamu kurumu, üniversite, dernek veya vakıf"]].map(([v, t]) => `<option value="${v}"${(draft.isletmeTipi || "sirket") === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      <label class="check"><input type="checkbox" id="ihracat" ${draft.ihracat ? "checked" : ""}> İhracat yapıyoruz veya bu yıl başlayacağız</label>
      <p class="son4-soru">Sizde hangileri var? (varsa işaretleyin)</p>
      <div class="chips" id="ozel">${[["kadin", "Kadın girişimciyiz (sahibi, ortaklarının yarısı ya da yöneticisi kadın)"], ["serbest", "Serbest bölgede faaliyet"], ["argemerkezi", "Ar-Ge/tasarım merkezi veya teknoparktayız"], ["turizm", "Turizm belgeli işletme"], ["medya", "Film, medya, yayıncılık veya kültür"], ["muteahhit", "Yurt dışında müteahhitlik"], ["lojistik", "Uluslararası nakliyat/lojistik"], ["gemi", "Gemi/yat inşa"], ["dts", "Dış ticaret şirketiyiz (DTSŞ/SDTŞ)"]].map(([v, t]) => `<button type="button" class="chip" data-v="${v}" aria-pressed="${(draft.ozelDurum || []).includes(v)}">${t}</button>`).join("")}</div>
      <label class="check"><input type="checkbox" id="borcYok" ${draft.borcYok !== false ? "checked" : ""}> Vergi ve SGK borcumuz yok (veya yapılandırılmış)</label>
      </div>
      <div class="nav-btns"><a class="btn ghost" ${link("bul", "adim=3")}>Geri</a><button class="btn seal" type="button" id="bitir">Uygun destekleri göster</button></div>`;
    $$("#ozel .chip").forEach(c => c.onclick = () => c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true"));
    { // Kuruluş yılı: 1900'den önceki ya da gelecekteki yıl yazılınca ekranın altında uyarı çıkar
      const ky = $("#f-kurulusYili"); ky.min = "1900"; ky.max = String(new Date().getFullYear()); let son = "";
      const yaz = () => { const v = ky.value.trim(), y = num(v);
        const m = v.length >= 4 && y < 1900 ? "1900’den önceki bir yıl yazılamaz." : y > new Date().getFullYear() ? "Gelecekteki bir yıl yazılamaz." : "";
        ky.classList.toggle("hatali", !!m); ky.setAttribute("aria-invalid", m ? "true" : "false");
        if (m && v !== son) toast(m); son = m ? v : ""; };
      ky.addEventListener("input", yaz); ky.addEventListener("blur", () => { const v = ky.value.trim(); if (v && v.length < 4) { ky.classList.add("hatali"); toast("1900’den önceki bir yıl yazılamaz."); } }); }
    if ((draft.metindenAlinan || []).length) $("#wizard h1").insertAdjacentHTML("afterend", `<p class="small metin-not">✓ Anlattıklarınızdan bildiklerimizi seçtik; kontrol edip eksikleri tamamlayın.</p>`);
    $("#bitir").onclick = async () => {
      if (!$("#f-il").value) { toast("İlinizi seçin."); $("#f-il").focus(); return; }
      // Kuruluş yılı zorunlu: firma yaşı şartı olan destekler (en fazla / en az kaç yıllık) bununla kontrol edilir
      const ky = num($("#f-kurulusYili").value), buYil = new Date().getFullYear();
      if (!ky) { toast("İşletmenizin kuruluş yılını yazın (ör. 2018)."); $("#f-kurulusYili").focus(); return; }
      if (ky < 1900 || ky > buYil) { toast(`Kuruluş yılı 1900 ile ${buYil} arasında olmalı.`); $("#f-kurulusYili").focus(); return; }
      save({ il: $("#f-il").value, kurulusYili: $("#f-kurulusYili").value, sirketTuru: $("#f-sirketTuru").value, ihracat: $("#ihracat").checked, borcYok: $("#borcYok").checked,
        isletmeTipi: $("#f-tip").value, ozelDurum: $$("#ozel .chip[aria-pressed=true]").map(c => c.dataset.v) });
      await Store.saveProfile(D.LS.get("draft")); D.LS.del("draft"); go("sonuclar");
    };
  }
};

/* Uygunluk testi: 2. adımda yazılan metinden sonraki adımların seçimleri (çalışan, ciro, il, kuruluş yılı...) */
const yilMetni = ky => { const y = new Date().getFullYear() - num(ky); return !num(ky) || y < 0 ? "" : y === 0 ? "Bu yıl kurulmuş" : `${y} yıldır faaliyette`; };
function metindenTaslak(metin, draft) {
  const b = D.metinBilgi(metin), t = {};
  if (b.calisan === 0) Object.assign(t, { calisan: "", calisanAralik: "0" });
  else if (b.calisan != null) Object.assign(t, { calisan: String(b.calisan), calisanAralik: "" });
  if (b.ciro != null) Object.assign(t, { ciro: String(b.ciro), ciroAralik: "" });
  for (const k of ["il", "sirketTuru", "isletmeTipi"]) if (b[k]) t[k] = b[k];
  if (b.kurulusYili) t.kurulusYili = String(b.kurulusYili);
  if (b.ihracat) t.ihracat = true;
  if (b.kadin) t.ozelDurum = [...new Set([...(draft.ozelDurum || []), "kadin"])];
  if (Object.keys(t).length) t.metindenAlinan = Object.keys(t).filter(k => !/Aralik$/.test(k) || t[k]);
  return t;
}
function bilgiOzet(metin) {
  const b = D.metinBilgi(metin), p = [];
  if (b.calisan === 0) p.push("Çalışan: yalnızca siz"); else if (b.calisan != null) p.push(`Çalışan: ${b.calisan} kişi`);
  if (b.kurulusYili) p.push(`Kuruluş: ${b.kurulusYili} (${yilMetni(b.kurulusYili).toLocaleLowerCase("tr")})`);
  if (b.il) p.push(`İl: ${b.il}`);
  if (b.ciro != null) p.push(`Yıllık ciro: ${D.tl(b.ciro)}`);
  if (b.sirketTuru) p.push(`Şirket türü: ${b.sirketTuru}`);
  if (b.isletmeTipi === "kooperatif") p.push("Başvuran: kooperatif"); else if (b.isletmeTipi === "ciftci") p.push("Başvuran: çiftçi");
  if (b.ihracat) p.push("İhracat: var / başlayacak");
  if (b.kadin) p.push("Kadın girişimci");
  return p.length ? `<p class="small" style="margin-top:12px">Yazdıklarınızdan sonraki adımlar için <strong>şunları seçtik</strong>; ilerleyince değiştirebilirsiniz:</p><ul class="metin-bilgi">${p.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
}

/* ---------- Sonuçlar: kurumlara göre sütunlar ---------- */
function amount(x, butce) {
  const ad = x.tur === "kredi" ? "kredi" : x.tur === "vergi" ? "avantaj" : "hibe";
  if (butce > 0 && x.destek_orani && x.tur !== "vergi") { const n = Math.min(butce * x.destek_orani / 100, x.ust_limit || Infinity); return `${short(Math.round(n))} ${ad} (%${x.destek_orani})`; }
  if (x.ust_limit || x.ust_limit_metin) return limitMetni(x) + (x.oran_metin ? ` · ${x.oran_metin}` : x.destek_orani ? ` · %${x.destek_orani}` : "");
  if (x.oran_metin) return `${x.oran_metin} ${x.geri_odemeli ? "geri ödemeli destek" : ad}`;
  if (x.destek_orani) return `%${x.destek_orani} ${x.geri_odemeli ? "geri ödemeli destek" : ad}`;
  if (x.kredi) return x.kredi.faiz_yillik === 0 ? `Faizsiz kredi · ${x.kredi.vade_ay} ay vade` : `Kredi · ${x.kredi.vade_ay} ay vade`;
  return TUR[x.tur] || "Tutar ilanda";
}
/* Kurumlara göre sütunlar: her sütun bir kurum, kartlar fırsatlar. Uzun sütunlar ilk 5 kartla başlar. */
function kolonlar(root, goal, groups, butce, acik, kilit = new Set()) {
  const total = groups.reduce((a, g) => a + g.items.length, 0);
  if (!total) return `<div class="empty"><h2>Bu filtreyle destek kalmadı.</h2><p>Filtrelerden birini kapatınca sütunlar yeniden dolar.</p></div>`;
  const col = { ok: "var(--ok)", kontrol: "var(--seal)", mid: "var(--mid)", none: "var(--line)", no: "var(--no)" };
  const ILK = 5;
  return `<div class="k-ozet"><b>${esc(root)}</b><span>${esc(goal)}</span><span>${total} fırsat · ${groups.length} kurum</span></div>
    <div class="kolon-ipucu" aria-live="polite"><span class="ki-say"></span><span class="ki-yol">Yana kaydırın ya da tutup sürükleyin</span></div>
    <div class="kolon-kap">
    <button type="button" class="kolon-ok sol" aria-label="Önceki kurumlar" hidden>‹</button>
    <button type="button" class="kolon-ok sag" aria-label="Sonraki kurumlar" hidden>›</button>
    <div class="kolonlar mm-anim" role="list">${groups.map((g, gi) => {
      const hepsi = acik.includes(g.k), gor = hepsi ? g.items : g.items.slice(0, ILK);
      return `<section class="kolon" role="listitem" style="--d:${gi}" aria-label="${esc(g.k)}">
        <h3>${esc(g.k)} <small>${g.items.length}</small></h3>
        ${gor.map(({ x, c }) => kilit.has(x.id) ? `<button type="button" class="kart kilitli" data-kilit="1" aria-label="Kilitli destek: görmek için ücretsiz hesap aç">
          <span class="k-ad" aria-hidden="true">${esc(x.ad)}</span><span class="k-tutar" aria-hidden="true">${esc(amount(x, butce))}</span>
          <span class="k-kilit">🔒 Hesap açınca görünür</span></button>` : `<button type="button" class="kart" data-id="${esc(x.id)}" style="border-left-color:${col[c.level]}">
          <span class="k-ad">${esc(x.ad)}</span><span class="k-tutar">${esc(amount(x, butce))}</span>
          <span class="k-alt">${x.resmi ? "Resmi özet var" : x.sayfa ? "Kurum sayfasından" : ""}${tarihli(x) ? ` · ${D.daysLeft(x.son_basvuru)} gün kaldı` : x.son_basvuru ? ` · Son başvuru ${trTarih(x.son_basvuru)}` : x.resmi ? " · Sürekli açık" : ""}</span></button>`).join("")}
        ${g.items.length > ILK ? `<button type="button" class="k-daha" data-k="${esc(g.k)}">${hepsi ? "Daha az göster" : `+${g.items.length - ILK} tane daha`}</button>` : ""}
      </section>`; }).join("")}</div></div>`;
}

/* Kurum sütunları: yana kaydırmayı görünür kılar (oklar, kenar gölgesi, "1–4 / 10 kurum" ipucu) ve fareyle tutup sürüklemeyi açar */
function kolonKaydirma(kok, onceki = 0) {
  const kap = kok && $(".kolon-kap", kok), ray = kap && $(".kolonlar", kap);
  if (!ray) return;
  const sol = $(".kolon-ok.sol", kap), sag = $(".kolon-ok.sag", kap), ipucu = $(".kolon-ipucu", kok);
  const sutunlar = [...ray.children];
  const guncelle = () => {
    const max = ray.scrollWidth - ray.clientWidth, x = ray.scrollLeft;
    const tasma = max > 4;
    sol.hidden = !tasma || x <= 4; sag.hidden = !tasma || x >= max - 4;
    kap.classList.toggle("sol-var", tasma && x > 4); kap.classList.toggle("sag-var", tasma && x < max - 4);
    if (ipucu) {
      ipucu.hidden = !tasma;
      const r = ray.getBoundingClientRect();
      const gor = sutunlar.map((c, i) => { const b = c.getBoundingClientRect(); return b.right > r.left + 40 && b.left < r.right - 40 ? i : -1; }).filter(i => i >= 0);
      if (gor.length) $(".ki-say", ipucu).textContent = `${gor[0] + 1}–${gor[gor.length - 1] + 1} / ${sutunlar.length} kurum görünüyor`;
    }
  };
  const adim = () => Math.max(260, (sutunlar[0]?.offsetWidth || 300) + 12);
  sol.onclick = () => ray.scrollBy({ left: -adim(), behavior: "smooth" });
  sag.onclick = () => ray.scrollBy({ left: adim(), behavior: "smooth" });
  ray.addEventListener("scroll", guncelle, { passive: true });
  kolonKaydirma.guncelle = guncelle;               // pencere boyutu değişince yalnızca son çizilen şerit güncellenir
  if (!kolonKaydirma.dinliyor) { kolonKaydirma.dinliyor = true; addEventListener("resize", () => kolonKaydirma.guncelle && kolonKaydirma.guncelle()); }
  // Fareyle tutup sürükleme (dokunmatikte tarayıcının kendi kaydırması kullanılır)
  let basX = 0, basS = 0, basildi = false, surukledi = false;
  ray.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0 || ray.scrollWidth <= ray.clientWidth) return;
    basildi = true; surukledi = false; basX = e.clientX; basS = ray.scrollLeft;
  });
  ray.addEventListener("pointermove", e => {
    if (!basildi) return;
    const dx = e.clientX - basX;
    if (!surukledi && Math.abs(dx) > 6) { surukledi = true; ray.classList.add("surukleniyor"); try { ray.setPointerCapture(e.pointerId); } catch {} }
    if (surukledi) { ray.scrollLeft = basS - dx; e.preventDefault(); }
  });
  const birak = () => { if (!basildi) return; basildi = false; ray.classList.remove("surukleniyor"); };
  ray.addEventListener("pointerup", birak); ray.addEventListener("pointercancel", birak); ray.addEventListener("lostpointercapture", birak);
  // Sürükleme bittiğinde bırakılan karttaki tıklama destek penceresini açmasın
  ray.addEventListener("click", e => { if (surukledi) { e.stopPropagation(); e.preventDefault(); surukledi = false; } }, true);
  ray.addEventListener("dragstart", e => e.preventDefault());
  if (onceki) ray.scrollLeft = onceki;
  requestAnimationFrame(guncelle); setTimeout(guncelle, 400);
}

/* Başvuruda istenebilecek bilgi ve belgeler: formda girilecek bilgiler + programın metninde adı geçen belgeler */
function istenenlerHTML(x) {
  const belge = D.istenenBelgeler(x), oz = x.basvuru?.hazirlik;
  const bilgi = (x.alanlar || []).map(k => ALANLAR[k]?.e).filter(Boolean);
  return `<section class="sec istenen"><h2>📋 Başvuruda istenebilecek bilgi ve belgeler</h2>
    <div class="istenen-izgara">
      <div class="istenen-kutu"><h3>Gireceğiniz bilgiler</h3><ul class="istenen-liste iki-sutun">${bilgi.map(b => `<li>${esc(b)}</li>`).join("")}</ul>
        <p class="small muted">Bu bilgilerle başvuru hazırlık formunuz otomatik dolar.</p></div>
      <div class="istenen-kutu"><h3>${oz ? "Bu programın istediği belgeler" : "Hazırlamanız gerekebilecek belgeler"}</h3>
        ${oz ? `<p>${esc(oz.kaynak.ad)} bu program için <strong>${oz.belgeler.length} belge</strong> istiyor${oz.adimlar?.length ? " ve başvurunun nasıl yapılacağını adım adım anlatıyor" : ""}.</p><p><a href="#hazir-kutu">Hazırlık listesine gidin ve hazır olanları işaretleyin</a></p>${kaynakSatiri(oz)}`
        : belge.length ? `<ul class="istenen-liste">${belge.map(b => `<li><details><summary>${esc(b.ad)} <span class="istenen-kaynak">metinde nasıl geçiyor?</span></summary><p class="small muted">“${esc(b.cumle)}”</p></details></li>`).join("")}</ul>
          <p class="small muted">Programın ${x.resmi ? "resmi metninde" : "kurum sayfasında"} adı geçen belgeler. Kesin evrak listesi için kurumun duyurusuna bakın.</p>`
        : `<ul class="istenen-liste">${D.TEMEL_BELGE.map(b => `<li>${esc(b)}</li>`).join("")}</ul>
          <p class="small muted">Bu programın metninde belge listesi yok; yukarıdakiler çoğu başvuruda istenen temel belgelerdir.</p>`}</div>
    </div></section>`;
}

/* Başvurmadan önce hazır olması gerekenler (KOBİ beyannamesi, DYS, PRODİS, KAYS, ÇKS...): işaretlenince profile kaydedilir */
const kaynakSatiri = oz => `<p class="small muted hz-kaynak">Kaynak: <a href="${esc(oz.kaynak.url)}" target="_blank" rel="noopener">${esc(oz.kaynak.ad)} ↗</a>${(oz.ek_kaynak || []).map(k => ` · <a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.ad)} ↗</a>`).join("")}</p>`;
function hazirlikHTML(x, p) {
  const oz = x.basvuru?.hazirlik;
  if (oz) return ozelHazirlikHTML(x, p, oz);
  const ids = D.onKosullar(x); const h = (p && p.hazirlik) || {};
  const n = ids.filter(id => h[id]).length;
  return `<section class="sec hazir" data-hazir="${esc(x.id)}"><h3>Başvurmadan önce hazır olması gerekenler ${ids.length ? `<small>${n}/${ids.length} hazır</small>` : ""}</h3>
    ${ids.map(id => { const k = D.ON_KOSUL[id]; return `<details class="hz${h[id] ? " ok" : ""}"><summary><label><input type="checkbox" data-hz="${id}"${h[id] ? " checked" : ""}> ${esc(k.ad)}</label></summary><p>${D.terim(k.nasil)}${k.link ? ` <a href="${esc(k.link)}" target="_blank" rel="noopener">Resmi sayfa ↗</a>` : ""}</p></details>`; }).join("")}
    <details class="hz belge"><summary>Temel belgeler <small>${D.TEMEL_BELGE.filter(b => ((p && p.belgeler) || {})[b]).length}/${D.TEMEL_BELGE.length} hazır</small></summary>
      <div class="belge-liste">${D.TEMEL_BELGE.map(b => `<label><input type="checkbox" data-belge="${esc(b)}"${((p && p.belgeler) || {})[b] ? " checked" : ""}> ${esc(b)}</label>`).join("")}</div>
      <p>Çoğu başvuruda istenir. Kesin liste her desteğin resmi belgelerinde (evrak listesi, genelge) yazar.</p></details></section>`;
}
/* Programın kendi resmi belgesinden doğrulanmış liste: ne yapılacağı (adımlar) + hazırlanacak belgeler (işaretlenince kaydedilir) */
function ozelHazirlikHTML(x, p, oz) {
  const ids = D.onKosullar(x), h = (p && p.hazirlik) || {}, bel = (p && p.belgeler) || {};
  const hazir = ids.filter(id => h[id]).length + oz.belgeler.filter(b => bel[b]).length, top = ids.length + oz.belgeler.length;
  return `<section class="sec hazir ozel" data-hazir="${esc(x.id)}"><h3>Başvurmadan önce hazır olması gerekenler <small>${hazir}/${top} hazır</small></h3>
    ${ids.map(id => { const k = D.ON_KOSUL[id]; return `<details class="hz${h[id] ? " ok" : ""}"><summary><label><input type="checkbox" data-hz="${id}"${h[id] ? " checked" : ""}> ${esc(k.ad)}</label></summary><p>${D.terim(k.nasil)}${k.link ? ` <a href="${esc(k.link)}" target="_blank" rel="noopener">Resmi sayfa ↗</a>` : ""}</p></details>`; }).join("")}
    ${oz.adimlar?.length ? `<h4 class="hz-alt">Başvuru nasıl yapılır?</h4><ol class="hz-adim">${oz.adimlar.map(a => `<li>${D.terim(a)}</li>`).join("")}</ol>` : ""}
    <h4 class="hz-alt">Hazırlayacağınız belgeler</h4>
    <div class="belge-liste ozel">${oz.belgeler.map(b => `<label><input type="checkbox" data-belge="${esc(b)}"${bel[b] ? " checked" : ""}> <span>${D.terim(b)}</span></label>`).join("")}</div>
    ${oz.not ? `<p class="small hz-not">${D.terim(oz.not)}</p>` : ""}
    ${oz.ek_grup ? `<details class="hz-ek"><summary>${esc(oz.ek_grup.baslik)} <small>${oz.ek_grup.belgeler.filter(b => bel[b]).length}/${oz.ek_grup.belgeler.length}</small></summary>
      <div class="belge-liste ozel">${oz.ek_grup.belgeler.map(b => `<label><input type="checkbox" data-belge="${esc(b)}"${bel[b] ? " checked" : ""}> <span>${D.terim(b)}</span></label>`).join("")}</div>
      <p class="small muted hz-kaynak">Kaynak: <a href="${esc(oz.ek_grup.kaynak.url)}" target="_blank" rel="noopener">${esc(oz.ek_grup.kaynak.ad)} ↗</a></p></details>` : ""}
    ${oz.formlar?.length ? `<h4 class="hz-alt">Kurumun resmi formları</h4><ul class="hz-form">${oz.formlar.map(f => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.ad)} ↗</a></li>`).join("")}</ul>` : ""}
    ${kaynakSatiri(oz)}</section>`;
}
function hazirlikBagla(kutu, x, yenile) {
  $$("[data-belge]", kutu).forEach(i => i.onchange = async () => { const pr = await Store.profile() || {}; const b = { ...(pr.belgeler || {}), [i.dataset.belge]: i.checked }; await Store.saveProfile({ belgeler: b }); if (yenile) { const ekAcik = !!$(".hz-ek[open]", kutu); yenile({ ...pr, belgeler: b }); const d = $(".hz.belge", kutu); if (d) d.open = true; const e = $(".hz-ek", kutu); if (e && ekAcik) e.open = true; } });
  $$("[data-hz]", kutu).forEach(i => {
    i.onclick = e => e.stopPropagation();
    i.onchange = async () => { const pr = await Store.profile() || {}; const h = { ...(pr.hazirlik || {}), [i.dataset.hz]: i.checked }; await Store.saveProfile({ hazirlik: h }); if (yenile) yenile({ ...pr, hazirlik: h }); };
  });
}

/* Bugün yapabileceğiniz ilk adım: eksik ön koşul > cevaplanmamış şartlar > hazırlık formu */
function ilkAdim(x, p) {
  // Ölçek, il, sektör veya başvuru sahibi türü uymuyorsa önce bunu söyle (ön koşul hazırlamak boşa emek olur)
  const c = p ? D.check(x, p) : null;
  if (c && c.level === "no") { const q = c.r.find(r => r.hard && !r.ok); return { t: "Bu destek profiline uymuyor", d: `Uymayan şart: ${q.t.replace(/^Kimler başvurabilir: /, "yalnızca ")}. Bilgileriniz yanlışsa profilinizi güncelleyin; değilse başka desteklere bakın.`, kotu: true }; }
  const h = (p && p.hazirlik) || {}; const eks = D.onKosullar(x).find(id => !h[id]);
  if (eks) return { t: "Önce: " + D.ON_KOSUL[eks].ad, d: D.ON_KOSUL[eks].nasil.split(/(?<=\.)\s/)[0] };
  const s = sartDurum(x);
  if (s === "hayir") return { t: "Bu desteğe uymadığınızı belirttiniz", d: "Cevaplarınıza göre şu an uygun görünmüyorsunuz. Tam metni kontrol edin ya da başka desteklere bakın.", kotu: true };
  if (sartSatirlari(x).length && s !== "tam") return { t: "Size uyan maddeyi işaretleyin", d: "“Kimler yararlanabilir?” listesinde sizi tanımlayan maddeye “Evet” deyin; zorunlu şart varsa onu da cevaplayın." };
  return { t: "Hazırlık formunu indirin ve başvurun", d: `Bilgilerinizle doldurulmuş formu indirin, başvuruyu ${x.kurum} sisteminden yapın.` };
}
function ilkAdimHTML(x, p) { const a = ilkAdim(x, p); return `<div class="ilk-adim${a.kotu ? " kotu" : ""}"><span>Bugün yapabileceğiniz ilk adım</span><b>${esc(a.t)}</b><p>${D.terim(a.d)}</p></div>`; }
function eylemHTML(x) {
  const k = D.LS.get("kars", []);
  return `<div class="eylemler">
    <button type="button" class="btn ghost sm" data-eylem="kars">${k.includes(x.id) ? "✓ Karşılaştırmada" : "⇄ Karşılaştırmaya ekle"}</button>
    <button type="button" class="btn ghost sm" data-eylem="paylas">↗ Muhasebecime gönder</button>
    ${tarihli(x) ? `<button type="button" class="btn ghost sm" data-eylem="takvim">📅 Takvime ekle</button>` : ""}
  </div><div class="paylas-sec" hidden></div>`;
}
async function paylasMetni(x) { const p = await Store.profile() || {}; const url = D.siteUrl("destek.html?id=" + encodeURIComponent(x.id));
  return { url, text: `Merhaba, ${p.firmaUnvani ? p.firmaUnvani + " için " : ""}şu desteğe başvurmayı düşünüyoruz: ${x.ad} (${x.kurum}). Resmi şartlar ve ayrıntılar: ${url}` }; }
function paylasSecenek(kutu, m) {
  const s = $(".paylas-sec", kutu) || kutu; s.hidden = false;
  s.innerHTML = `<a class="btn ghost sm" href="https://wa.me/?text=${encodeURIComponent(m.text)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost sm" href="mailto:?subject=${encodeURIComponent("Devlet desteği hakkında")}&body=${encodeURIComponent(m.text)}">E-posta</a><button type="button" class="btn ghost sm" data-kopya>Bağlantıyı kopyala</button>`;
  $("[data-kopya]", s).onclick = async e => { try { await navigator.clipboard.writeText(m.text); e.target.textContent = "Kopyalandı"; } catch { toast("Kopyalanamadı."); } };
}
function eylemBagla(kutu, x) {
  $$("[data-eylem]", kutu).forEach(b => b.onclick = async () => {
    const e = b.dataset.eylem;
    if (e === "kars") { let k = D.LS.get("kars", []); if (k.includes(x.id)) k = k.filter(i => i !== x.id); else { if (k.length >= 3) { toast("En fazla 3 destek karşılaştırılabilir."); return; } k.push(x.id); } D.LS.set("kars", k); b.textContent = k.includes(x.id) ? "✓ Karşılaştırmada" : "⇄ Karşılaştırmaya ekle"; karsBar(); }
    if (e === "takvim") { D.indir(`${x.id}-son-basvuru.ics`, D.icsDosya(x, D.siteUrl("destek.html?id=" + encodeURIComponent(x.id))), "text/calendar"); toast("Takvim dosyası indirildi; açınca takviminize eklenir."); }
    if (e === "paylas") { const m = await paylasMetni(x); if (navigator.share) { try { await navigator.share({ title: x.ad, text: m.text }); return; } catch (err) { if (err && err.name === "AbortError") return; } } paylasSecenek(kutu, m); }
  });
}

/* Karşılaştırma: en fazla 3 destek yan yana (alt çubuk tüm sayfalarda) */
async function karsBar() {
  let bar = document.getElementById("kars-bar");
  if (!bar) { bar = Object.assign(document.createElement("div"), { id: "kars-bar", className: "kars-bar" }); document.body.append(bar);
    const dl = Object.assign(document.createElement("dialog"), { id: "kars-dlg" }); dl.innerHTML = `<button type="button" class="g-kapat" aria-label="Kapat">×</button><div class="kars-icerik"></div>`; document.body.append(dl);
    dl.querySelector(".g-kapat").onclick = () => dl.close(); dl.onclick = e => { if (e.target === dl) dl.close(); }; }
  const k = D.LS.get("kars", []);
  bar.hidden = !k.length;
  bar.innerHTML = `<span>⇄ ${k.length} destek seçildi</span><button type="button" class="btn sm seal" id="kars-ac"${k.length < 2 ? " disabled title=\"En az 2 destek seç\"" : ""}>Karşılaştır</button><button type="button" class="btn sm ghost" id="kars-sil">Temizle</button>`;
  $("#kars-sil", bar).onclick = () => { D.LS.set("kars", []); karsBar(); $$("[data-eylem=kars]").forEach(b => b.textContent = "⇄ Karşılaştırmaya ekle"); };
  $("#kars-ac", bar).onclick = async () => {
    const d = await D.data(); const p = await Store.profile(); const L = k.map(id => d.destekler.find(z => z.id === id)).filter(Boolean);
    const bolum = (x, ad) => x.resmi && (x.resmi.bolumler.find(b => b.baslik.startsWith(ad)) || {}).metin;
    const satir = [["Kurum", x => esc(x.kurum)], ["Tür", x => esc(turMetni(x))], ["Destek oranı", x => esc(x.oran_metin || (x.destek_orani ? "%" + x.destek_orani : "Resmi metne bak")) + (x.geri_odemeli ? " (geri ödemeli)" : "")],
      ["Son başvuru", x => x.son_basvuru ? trTarih(x.son_basvuru) : x.resmi || x.surekli ? "Sürekli açık" : "Kurumun duyurusunda"],
      ["Kimler başvurabilir", x => esc(D.kitleMetni(x) || "Genel (şirketler / tüm işletmeler)")],
      ["Ön koşullar", x => D.onKosullar(x).map(id => esc(D.ON_KOSUL[id].ad)).join("<br>") || "—"],
      ["Uygunluğunuz", x => p ? (D.LEVEL_TAG[D.check(x, p).level] || "—") + (sartDurum(x) === "tam" ? "<br><small>Uyduğunuzu belirttiniz</small>" : sartDurum(x) === "hayir" ? "<br><small>Uymadığınızı belirttiniz</small>" : "") : "Uygunluk testini yap"],
      ["Nereye başvurulur", x => { const t = (bolum(x, "Başvuru yeri") || x.basvuru.online || "").split("\n")[0]; return D.terim(t.length > 240 ? tamCumle(t, 240) : t); }],
      ["", x => `<a class="btn sm seal" ${link("destek", "id=" + x.id)}>Ayrıntı</a>`]];
    const dl = document.getElementById("kars-dlg");
    dl.querySelector(".kars-icerik").innerHTML = `<h2>Karşılaştırma</h2><div class="scroll-x"><table class="kars"><thead><tr><th></th>${L.map(x => `<th>${esc(x.ad)}</th>`).join("")}</tr></thead><tbody>${satir.map(([ad, f]) => `<tr><th>${ad}</th>${L.map(x => `<td>${f(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    dl.showModal();
  };
}

/* Bir başvuru için gerekenler: resmi metindeki "Kimler yararlanabilir?" maddeleri tek tek sorulur (metin aynen). */
function sartSatirlari(x) {
  const kimler = x.resmi && (x.resmi.bolumler.find(b => b.baslik.startsWith("Kimler")) || {}).metin;
  // "Kimler yararlanabilir?" maddeleri çoğunlukla ALTERNATİF başvuru sahibi türleridir (birine uymak yeterli).
  // Yalnızca açıkça zorunluluk bildiren maddeler (zorunlu, gerekir, şartı aranmaktadır...) zorunlu şart sayılır.
  const ZORUNLU = /zorunlu|gerekir|gerekmektedir|aranmaktadır|aranır|verilmemektedir|verilmez|yararlanamaz|başvuramaz|şartı/;
  return (kimler || "").split("\n").map(l => l.trim()).filter(Boolean).map(l => { const metin = l.replace(/^[•–]\s*/, ""); return { metin, alt: l.startsWith("–"), baslik: /[:;]$/.test(l), zorunlu: ZORUNLU.test(D.low(metin)) }; });
}
// Cevaplara göre sonuç: { durum: "tam" | "hayir" | "mid" | null, neden }
function sartSonuc(satir, cev) {
  const idx = satir.map((r, i) => i).filter(i => !satir[i].baslik);
  const kim = idx.filter(i => !satir[i].zorunlu), zor = idx.filter(i => satir[i].zorunlu);
  if (!Object.keys(cev).length) return { durum: null, neden: "" };
  if (zor.some(i => cev[i] === "h")) return { durum: "hayir", neden: "zorunlu" };
  const kimE = kim.some(i => cev[i] === "e"), kimHepsiHayir = kim.length && kim.every(i => cev[i] === "h");
  if (kimHepsiHayir) return { durum: "hayir", neden: "kim" };
  const zorTamam = zor.every(i => cev[i] === "e"), zorEmin = zor.some(i => cev[i] === "b");
  if ((kimE || !kim.length) && zorTamam) return { durum: "tam", neden: "" };
  if ((kimE || !kim.length) && zorEmin) return { durum: "mid", neden: "zorunlu" };
  if (!kimE && kim.some(i => cev[i] === "b") && kim.every(i => cev[i])) return { durum: "mid", neden: "kim" };
  return { durum: null, neden: kimE ? "zor-eksik" : "kim-eksik" };
}
/* Uzun şart metinleri: kelimeler değiştirilmeden cümlelere ve "şunlardır: A, B, C" listelerine bölünür */
const okunurMu = t => (t || "").length >= 200;
function okunur(t) {
  if (!okunurMu(t)) return D.terim(t);
  const cumleler = t.split(/(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ0-9])/);
  return cumleler.map(c => {
    const m = c.match(/^(.{8,220}?[:;])\s+(.+)$/s);
    if (m) {
      const parca = m[2].split(/,\s+(?=[A-ZÇĞİÖŞÜ])|;\s+/).map(x => x.trim()).filter(Boolean);
      if (parca.length >= 2) return `<span class="s-cumle">${D.terim(m[1])}</span><ul class="s-madde">${parca.map(x => `<li>${D.terim(x)}</li>`).join("")}</ul>`;
    }
    return `<span class="s-cumle">${D.terim(c)}</span>`;
  }).join("");
}
function gerekenlerHTML(x) {
  const satir = sartSatirlari(x); const cev = sartAl(x.id);
  const bolum = ad => x.resmi && (x.resmi.bolumler.find(b => b.baslik.startsWith(ad)) || {}).metin;
  const sorular = satir.map((r, i) => r.baslik ? `<p class="s-baslik">${esc(r.metin)}</p>` :
    `<fieldset class="soru${r.alt ? " alt" : ""}${r.zorunlu ? " zorunlu" : ""}" aria-labelledby="sq${i}"><div class="s-metin${okunurMu(r.metin) ? " uzun" : ""}" id="sq${i}">${r.zorunlu ? `<span class="s-zor">Zorunlu şart</span> ` : ""}${okunur(r.metin)}</div>${[["e", "Evet"], ["h", "Hayır"], ["b", "Emin değilim"]].map(([v, t]) => `<label><input type="radio" name="s${i}" value="${v}"${cev[i] === v ? " checked" : ""}> ${t}</label>`).join("")}</fieldset>`).join("");
  return `<div class="g-ust"><p class="crumb">${esc(x.kurum)}</p><div class="baslik-gb"><h2 id="g-baslik">${esc(x.ad)}</h2>${gbDugme(x)}</div></div><div class="g-govde"><div id="g-ilk"></div>
    <p class="small muted">${x.resmi ? `Sorular Bakanlığın özet bilgi formundaki “Kimler yararlanabilir?” maddelerinden <strong>aynen</strong> alındı.` : `Bu program için Bakanlığın özet formu yok; şartları kurumun sayfasından kontrol edin.`}</p>
    ${satir.length ? `<h3>Hangileri size uyuyor?</h3><p class="small muted">Bu listedeki maddeler çoğunlukla alternatif başvuru sahibi türleridir: <strong>birine uymanız yeterli</strong>. “Zorunlu şart” diye işaretli maddeleri ise mutlaka karşılamanız gerekir.</p><form id="g-form">${sorular}</form><div id="g-sonuc" aria-live="polite"></div>` : ""}
    <div id="g-hazir"></div>
    ${!satir.length && x.sayfa && x.sayfa.metin ? `<h3>Kurumun sayfasından</h3><div class="resmi-metin">${D.terim(x.sayfa.metin)}</div>` : ""}
    ${bolum("Başvuru dönemi") ? `<h3>Başvuru dönemi</h3><div class="resmi-metin">${D.terim(bolum("Başvuru dönemi"))}</div>` : ""}
    ${bolum("Başvuru yeri") ? `<h3>Nereye başvurulur?</h3><div class="resmi-metin">${D.terim(bolum("Başvuru yeri"))}</div>` : ""}
    ${x.resmi && x.resmi.belgeler.length ? `<h3>Resmi belgeler</h3><ul class="docs">${x.resmi.belgeler.map(d => `<li><a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.ad)}</a></li>`).join("")}</ul>` : ""}
    ${eylemHTML(x)}
    <div class="actions"><a class="btn seal" ${link("destek", "id=" + x.id)}>Tüm ayrıntılar</a><a class="btn ghost" href="${esc(D.basvuruSistemi(x).url)}" target="_blank" rel="noopener">Başvuru yeri ↗</a></div></div>`;
}
// Kullanıcının resmi şartlara verdiği cevaplara göre durum: "tam" (hepsine evet), "hayir" (en az bir hayır) veya null
/* "Kimler yararlanabilir?" cevapları: hesapsızken tarayıcıda; Supabase hesabıyla girilmişse yalnızca hesapta
   (sayfa açılınca bellekteki SART.hesap'a alınır, tarayıcıya yazılmaz). */
const SART = { hesap: null, t: 0 };
const sartAl = id => SART.hesap ? (SART.hesap[id] || {}) : D.LS.get("sart:" + id, {});
function sartYaz(id, cev) {
  if (SART.hesap) SART.hesap[id] = cev; else D.LS.set("sart:" + id, cev);
  clearTimeout(SART.t);  // art arda tıklamalarda tek kayıt
  SART.t = setTimeout(async () => { if (!(await Store.user())) return; const pr = await Store.profile() || {}; Store.saveProfile({ sartlar: { ...(pr.sartlar || {}), ...(SART.hesap || { [id]: cev }) } }).catch(e => toast(e.message)); }, 400);
}
function sartDurum(x) {
  const satir = sartSatirlari(x); if (!satir.length) return null;
  const d = sartSonuc(satir, sartAl(x.id)).durum;
  return d === "tam" || d === "hayir" ? d : null;
}
function kaydolHTML(n, kalan, hedefli = true) {
  const say = t => kalan.filter(r => r.x.tur === t).length;
  const parca = [["hibe", "hibe"], ["kredi", "kredi"], ["vergi", "vergi/prim avantajı"]].map(([t, ad]) => say(t) ? `${say(t)} ${ad}` : "").filter(Boolean).join(", ");
  return `<h2 id="g-baslik">🔒 ${hedefli ? "Hedefinize uyan" : "Size uyabilecek"} ${n} destekten 2’sini görüyorsunuz</h2>
    <p style="font-size:17px">${kalan.length} destek daha${parca ? ` (${parca})` : ""} sizi bekliyor. Tamamını görmek ve başvuru için gerekenleri tek tek kontrol etmek için <strong>ücretsiz hesap açın</strong>.</p>
    <div class="g-durum"><b>Neden hesap?</b> Hesap açarsanız daha net ve doğru sonuç veririz. Bazı desteklerin şartları (kuruluş yılı, ihracat yapmış olmak, Ar-Ge personeli çalıştırmak gibi) genel bilgilerle kesinleşmiyor. Hesabınızda bu şartları tek tek cevaplarsınız; size uymayanları eleyip yalnızca uyanları gösteririz. Girdiğiniz bilgiler kaybolmaz, hesabınıza aktarılır.</div>
    <div class="actions"><a class="btn seal" id="k-kayit" ${link("hesap", "sekme=kayit")}>Ücretsiz hesap aç</a><a class="btn ghost" id="k-giris" ${link("hesap", "sekme=giris")}>Hesabım var, giriş yap</a><button type="button" class="btn ghost" id="k-sonra">Şimdilik 2 desteğe bak</button></div>`;
}
function gerekenlerBagla(x, kutu) {
  const hz = $("#g-hazir", kutu);
  const ilk = $("#g-ilk", kutu);
  if (hz) { const ciz = pr => { hz.innerHTML = hazirlikHTML(x, pr); hazirlikBagla(hz, x, ciz); if (ilk) ilk.innerHTML = ilkAdimHTML(x, pr); }; Store.profile().then(ciz); }
  eylemBagla(kutu, x);
  const f = $("#g-form", kutu); if (!f) return;
  const satir = sartSatirlari(x);
  const ozet = () => {
    const cev = {}; satir.forEach((r, i) => { const v = f.querySelector(`input[name=s${i}]:checked`); if (v) cev[i] = v.value; });
    sartYaz(x.id, cev);
    const r = sartSonuc(satir, cev);
    $("#g-sonuc", kutu).innerHTML = r.durum === "tam" ? `<div class="g-durum ok"><b>Listede size uyan bir madde var${satir.some(s => s.zorunlu) ? " ve zorunlu şartları karşılıyorsunuz" : ""}.</b> Kesin karar kurumun değerlendirmesiyle verilir. <a ${link("basvuru", "id=" + x.id)}>Başvuruya hazırla →</a></div>`
      : r.durum === "hayir" ? `<div class="g-durum no"><b>${r.neden === "zorunlu" ? "Zorunlu bir şartı karşılamadığınızı belirttiniz." : "Listedeki başvuru sahibi türlerinin hiçbirine uymadığınızı belirttiniz."}</b> Bu desteğe şu an uygun görünmüyorsunuz; tam metni resmi formdan kontrol edin.</div>`
      : r.durum === "mid" ? `<div class="g-durum mid"><b>${r.neden === "zorunlu" ? "Zorunlu bir şarttan emin değilsiniz." : "Size uyan maddeden emin değilsiniz."}</b> Kurumdan veya resmi metinden teyit et.</div>`
      : r.neden === "zor-eksik" ? `<div class="g-durum">Zorunlu şartları da cevaplayın.</div>`
      : r.neden === "kim-eksik" ? `<div class="g-durum">Size uyan maddeye “Evet” deyin. Hiçbiri uymuyorsa hepsine “Hayır” deyin.</div>` : "";
  };
  f.onchange = () => { ozet(); Store.profile().then(pr => { const ilk = $("#g-ilk", kutu); if (ilk) ilk.innerHTML = ilkAdimHTML(x, pr); }); }; ozet();
}
P.sonuclar = async () => {
  const p = await Store.profile(); const d = await D.data();
  if (!p || !p.olcek) { $("#res").innerHTML = `<div class="empty"><h2>Önce işletmenizi tanıyalım.</h2><p>Birkaç kısa adımda size uygun destekleri çıkaralım.</p><a class="btn seal" ${link("bul")}>Uygunluk testine başla! →</a></div>`; return; }
  $("#notice").innerHTML = sampleNotice(d);
  const rows = d.destekler.map(x => ({ x, c: D.check(x, p) })).sort((a, b) => b.c.score - a.c.score);
  const fit = rows.filter(r => r.c.level === "ok"), mid = rows.filter(r => r.c.level === "mid" || r.c.level === "kontrol");
  const secim = D.LS.get("secim");
  const hedefN = all => all.filter(r => !(p.amaclar || []).length || (r.x.amac || []).some(a => p.amaclar.includes(a))).length;
  const hedefli = (p.amaclar || []).length > 0;
  // Başlıktaki sayı sütunlarda/listede gösterilenlerle aynı: uygun + kısmen uygun
  $("#baslik").textContent = hedefli ? `Hedefinize uyan ${hedefN([...fit, ...mid])} destek bulduk.` : `Size uyabilecek ${fit.length + mid.length} destek bulduk.`;
  // Kısa profil satırı: ölçek · alan · il; ayrıntılı açıklamalar sonuçları kalabalıklaştırmasın
  $("#profil").innerHTML = `${esc(OLCEK[p.olcek])} · ${esc([...(p.sektorler || []).map(s => SEKTOR[s]), ...(p.alanDiger ? [p.alanDiger] : [])].join(", ") || "Tüm sektörler")} · ${`<span translate="no">${esc(p.il)}</span>`} · <a ${link("bul")}>Bilgileri değiştir</a>`;
  const kurumAdi = k => k.replace(/^Türk Eximbank$/, "Eximbank").replace(/ ve anlaşmalı bankalar$/, "").replace(/^SGK \/ İŞKUR$/, "SGK");
  const okN = g => g.items.filter(r => r.c.level === "ok").length;
  const groupBy = list => { const m = {}; list.forEach(r => { const k = kurumAdi(r.x.kurum); (m[k] = m[k] || []).push(r); }); return Object.entries(m).map(([k, items]) => ({ k, items: items.sort((a, b) => (a.c.level === "ok" ? 0 : 1) - (b.c.level === "ok" ? 0 : 1) || b.c.score - a.c.score) })).sort((a, b) => okN(b) - okN(a) || b.items.length - a.items.length); };
  const goal = (p.amaclar || []).length ? AMAC[p.amaclar[0]].replace(/ ve .*$/, "") + " hedefi" + (p.amaclar.length > 1 ? ` +${p.amaclar.length - 1}` : "") : "Büyüme hedefi";
  const view = params().get("gorunum") || "harita";
  $$("#view button").forEach(b => { b.setAttribute("aria-pressed", b.dataset.v === view); b.onclick = () => go("sonuclar", "gorunum=" + b.dataset.v); });
  const all = [...fit, ...mid];
  const u = await Store.user(); const misafir = !u;
  // Hesabı olmayanlara: hesap açınca eklentiyle bu desteklerin başvuru formlarını doldurabilirler (başlığın yanında ve sayfanın altında)
  if (misafir) {
    const kayitA = `${link("hesap", "sekme=kayit&sonra=eklenti")}`;
    const rh = $("#res .res-head"); if (rh && !$("#ekl-bas")) rh.firstElementChild.insertAdjacentHTML("afterend", `<a class="btn seal ekl-bas" id="ekl-bas" ${kayitA}>🧩 Hesap açın, eklentiyi indirin</a>`);
    const alt = $("#res .actions");
    if (alt && !$("#ekl-alt")) alt.insertAdjacentHTML("beforebegin", `<aside class="ekl-alt" id="ekl-alt"><div><b>🧩 Bu desteklerin başvuru formlarını eklentiyle doldurun</b><span>Ücretsiz hesap açtıktan sonra eklentiyi indirebilirsiniz; firma bilgileriniz kurumların online, PDF ve Word formlarına kendiliğinden yazılır.</span></div><div class="ekl-alt-dug"><a class="btn seal" ${kayitA}>Ücretsiz hesap açın →</a><a class="btn ghost" href="eklenti.html">Eklentiyi inceleyin</a></div></aside>`);
    ["#ekl-bas", "#ekl-alt a.seal"].forEach(s => { const e = $(s); if (e) e.addEventListener("click", () => D.LS.set("geri", "sonuclar")); });
  }
  if (!misafir) { const dl = D.profilDoluluk(p); if (dl.yuzde < 100) $("#profil").insertAdjacentHTML("beforeend", `<div class="doluluk"><div class="dol-bar"><i style="width:${dl.yuzde}%"></i></div><span>Profiliniz %${dl.yuzde} dolu. Eksikler hazırlık formuna boş geçer: ${esc(dl.eksik.slice(0, 3).join(", "))}${dl.eksik.length > 3 ? " ve " + (dl.eksik.length - 3) + " alan daha" : ""}. <a ${link("hesap", "sekme=profil")}>Tamamla</a></span></div>`); }
  // Neden elendi? (kayıtlı kullanıcıya elenen destekler ve sebepleri)
  const elenen = rows.filter(r => r.c.level === "no");
  if (!misafir && elenen.length) $("#elenen").innerHTML = `<details class="elenen"><summary>Elenen ${elenen.length} destek ve neden elendikleri</summary><ul>${elenen.map(r => `<li><a ${link("destek", "id=" + r.x.id)}>${esc(r.x.ad)}</a><span>${esc(r.c.r.filter(q => q.hard && !q.ok).map(q => q.t.replace(/^Kimler başvurabilir: /, "Yalnızca ")).join(" · "))}</span></li>`).join("")}</ul></details>`;
  const hedefeUy = r => !(p.amaclar || []).length || (r.x.amac || []).some(a => p.amaclar.includes(a));
  // Misafire hedefine uyanlardan en uyumlu 2 tanesi açık gösterilir (resmi özeti olanlar önce)
  const acikIki = new Set(all.filter(hedefeUy).sort((a, b) => b.c.score - a.c.score || !!b.x.resmi - !!a.x.resmi).slice(0, 2).map(r => r.x.id));
  const kilit = new Set(misafir ? all.map(r => r.x.id).filter(id => !acikIki.has(id)) : []);
  const dlg = $("#gerekenler");
  $("#g-kapat").onclick = () => dlg.close();
  dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  const kaydolAc = () => {
    const hedefli = all.filter(hedefeUy);
    $("#g-icerik").innerHTML = kaydolHTML(hedefli.length, hedefli.filter(r => !acikIki.has(r.x.id)), (p.amaclar || []).length > 0);
    ["#k-kayit", "#k-giris"].forEach(sel => $(sel).addEventListener("click", () => D.LS.set("geri", "sonuclar")));
    $("#k-sonra").onclick = () => dlg.close();
    dlg.showModal();
  };
  if (misafir) {
    // Pencere hemen açılmaz: önce açık sonuçlar görülsün; aşağı kaydırınca ya da 20 sn sonra bir kez açılır
    let gosterildi = false; try { gosterildi = sessionStorage.getItem("kaydolGosterildi"); } catch {}
    if (!gosterildi) {
      let zm;
      const ac = () => {
        removeEventListener("scroll", kay); clearTimeout(zm);
        try { sessionStorage.setItem("kaydolGosterildi", "1"); } catch {}
        if (!dlg.open && document.visibilityState === "visible") kaydolAc();
      };
      const kay = () => { if (scrollY > innerHeight * 1.2 || (scrollY > 200 && innerHeight + scrollY >= document.documentElement.scrollHeight - 60)) ac(); };
      addEventListener("scroll", kay, { passive: true });
      zm = setTimeout(ac, 20000);
    }
  }
  if (view === "harita") {
    const F = { hedef: true, tam: false, kredisiz: false, hibe: false, ...D.LS.get("mmFiltre", {}) };
    const hedefe = r => !(p.amaclar || []).length || (r.x.amac || []).some(a => p.amaclar.includes(a));
    const filtered = () => all.filter(r => (!F.hedef || hedefe(r)) && (!F.tam || r.c.level === "ok") && (!F.kredisiz || r.x.tur !== "kredi") && (!F.hibe || r.x.tur === "hibe") && (misafir || F.hayirGoster || sartDurum(r.x) !== "hayir"));
    const acik = [];
    const draw = () => {
      // Kayıtlı kullanıcı: tüm şartlarına "Evet" dediği destekler en üstte; "Hayır" dedikleri gizlenir
      if (!misafir) {
        const tam = all.filter(r => sartDurum(r.x) === "tam"), hayir = all.filter(r => sartDurum(r.x) === "hayir").length;
        $("#onayli").hidden = false;
        $("#onayli").innerHTML = `<h2>Şartlarını karşıladığınız destekler <small>${tam.length}</small></h2>` + (tam.length
          ? `<div class="onayli-liste">${tam.map(({ x }) => `<button type="button" class="kart" data-id="${esc(x.id)}" style="border-left-color:var(--ok)"><span class="k-ad">${esc(x.ad)}</span><span class="k-tutar">${esc(amount(x, 0))}</span><span class="k-alt">${esc(x.kurum)}</span><span class="k-adim">→ ${esc(ilkAdim(x, p).t)}</span></button>`).join("")}</div>`
          : `<p class="small muted">Henüz yok. Aşağıdan bir desteğe tıklayın ve “Kimler yararlanabilir?” listesinde size uyan maddeyi işaretleyin; uyduğunuz destekler burada toplanır.</p>`)
          + (hayir ? `<p class="small muted">Cevaplarınıza göre uymadığınız ${hayir} destek sütunlardan kaldırıldı. <a href="#" id="hayir-goster">${F.hayirGoster ? "Gizle" : "Göster"}</a></p>` : "");
        const hg = $("#hayir-goster"); if (hg) hg.onclick = e => { e.preventDefault(); F.hayirGoster = !F.hayirGoster; draw(); };
        $$("#onayli .kart").forEach(b => b.onclick = () => gerekenlerAc(d.destekler.find(z => z.id === b.dataset.id)));
      }
      const eskiX = $("#mm .kolonlar")?.scrollLeft || 0;
      $("#mm").innerHTML = kolonlar(p.firmaUnvani || "İşletmeniz", goal, groupBy(filtered()), 0, acik, kilit);
      // Koyu özet şeridi en üstte, filtrelerin üstünde dursun
      const oz = $("#mm .k-ozet"); $("#mm-ozet").replaceChildren(...(oz ? [oz] : []));
      kolonKaydirma($("#mm"), eskiX);
      $$("#mm .kart[data-kilit]").forEach(b => b.onclick = kaydolAc);
      $$("#mm .k-daha").forEach(b => b.onclick = () => { const k = b.dataset.k; const i = acik.indexOf(k); i < 0 ? acik.push(k) : acik.splice(i, 1); draw(); });
      $$("#mm .kart[data-id]").forEach(b => b.onclick = () => gerekenlerAc(d.destekler.find(z => z.id === b.dataset.id)));
    };
    const gerekenlerAc = x => { $("#g-icerik").innerHTML = gerekenlerHTML(x); gerekenlerBagla(x, $("#g-icerik")); dlg.showModal(); $("#g-icerik").scrollTop = 0; const gv = $("#g-icerik .g-govde"); if (gv) gv.scrollTop = 0; dlg.onclose = () => { dlg.onclose = null; if (!misafir) draw(); }; };
    const fb = $("#mm-filtre"); fb.hidden = false;
    const sync = () => $$("button", fb).forEach(b => b.setAttribute("aria-pressed", !!F[b.dataset.f]));
    $$("button", fb).forEach(b => b.onclick = () => { const k = b.dataset.f; F[k] = !F[k]; if (k === "hibe" && F.hibe) F.kredisiz = false; if (k === "kredisiz" && F.kredisiz) F.hibe = false; D.LS.set("mmFiltre", F); sync(); draw(); });
    sync();
    $("#mm").hidden = false; $("#mm-legend").hidden = false; draw();
  } else {
    $("#liste").hidden = false;
    // Liste de başlıktaki sayıyla tutarlı olsun: hedefine uymayanlar ve şartına "Hayır" dediklerin gösterilmez
    const gorunur = r => hedefeUy(r) && (misafir || sartDurum(r.x) !== "hayir");
    const fitL = cesitlendir(fit.filter(gorunur)), kontrolL = mid.filter(r => r.c.level === "kontrol" && gorunur(r)), midL = mid.filter(r => r.c.level === "mid" && gorunur(r)), gizli = fit.length + mid.length - fitL.length - kontrolL.length - midL.length;
    const satir = r => kilit.has(r.x.id) ? `<li class="item kilitli-satir"><button type="button" data-kilit="1"><span aria-hidden="true">${esc(r.x.ad)}</span><span class="k-kilit">🔒 Hesap açınca görünür</span></button></li>` : itemRow(r.x, r.c);
    $("#liste").innerHTML = (fitL.length ? `<h2 style="margin:18px 0 4px">Uygun olabilir</h2><ul class="list">${fitL.map(satir).join("")}</ul>` : "") +
      (kontrolL.length ? `<h2 style="margin:28px 0 4px">Kontrol et</h2><p class="muted small">Resmi metinde bizim otomatik değerlendiremediğimiz bir şart var (ör. yüksek bir alt sınır, yaş şartı ya da kurumlara yönelik çağrı). Elemedik; ayrıntıda şartı görüp karar verebilirsiniz.</p><ul class="list">${kontrolL.map(satir).join("")}</ul>` : "") +
      (midL.length ? `<h2 style="margin:28px 0 4px">Kısmen uygun</h2><p class="muted small">Bir koşulu karşılamıyorsunuz ama yakınsınız. Ayrıntıya bakarak ne gerektiğini görebilirsiniz.</p><ul class="list">${midL.map(satir).join("")}</ul>` : "") +
      (gizli ? `<p class="small muted" style="margin-top:18px">${(p.amaclar || []).length ? `Hedefinizle ilgisi olmayan${misafir ? "" : " veya şartına “Hayır” dediğiniz"}` : "Şartına “Hayır” dediğiniz"} ${gizli} destek bu listede yok. Hepsini <a ${link("destekler")}>Tüm destekler</a> sayfasında görebilirsiniz.</p>` : "");
  }
  $$("#liste ul.list").forEach(ul => dahaFazla(ul, 12));
  $$("#liste [data-kilit]").forEach(b => b.onclick = kaydolAc);
  // Yapay zekâ yorumu
  if (await D.aiAvailable()) {
    $("#ai").hidden = false;
    $("#ai-btn").onclick = async () => {
      const b = $("#ai-btn"); b.disabled = true; b.textContent = "Yorumlanıyor…";
      try {
        const r = await D.ai("yorum", { profil: { olcek: p.olcekAdi, sektorler: p.sektorler, amaclar: p.amaclar, il: p.il, isTanimi: p.isTanimi }, destekler: all.slice(0, 20).map(({ x, c }) => ({ id: x.id, ad: x.ad, kurum: x.kurum, ozet: x.ozet, uygunluk: c.level })) });
        if (!r) throw 0;
        $("#ai-out").innerHTML = `<p>${esc(r.giris)}</p><ol class="how">${(r.oneriler || []).map(o => { const x = d.destekler.find(z => z.id === o.id); return x ? `<li><a ${link("destek", "id=" + x.id)}><strong>${esc(x.ad)}</strong></a>: ${esc(o.neden)}</li>` : ""; }).join("")}</ol>`;
        b.hidden = true;
      } catch { toast("Yapay zekâ şu an yanıt vermedi. Biraz sonra tekrar deneyin."); b.disabled = false; b.textContent = "Yapay zekâ ile yorumla"; }
    };
  }
  $("#rapor-btn").onclick = () => { if (!secim) D.LS.set("secim", fit.filter(r => hedefeUy(r) && sartDurum(r.x) !== "hayir").slice(0, 8).map(r => r.x.id)); go("rapor"); };
};

/* ---------- Destek ayrıntısı ---------- */
/* Destekler Platformu'ndaki "Özet Bilgi": kimler, desteklenen alanlar, dönem, başvuru yeri ve başvuru sitesi */
/* Tutar/oran yapılandırılmış veride yoksa okuru bilginin yazdığı yere yönlendirir ("Belirtilmemiş" demek yanlış olurdu) */
function bilgiYeri(x, yok) {
  if (x.resmi?.ozet?.alanlar) return `<a href="#ob-baslik">Özet bilgide ↓</a>`;
  return x.resmi ? "Resmi metne bak" : yok;
}
/* Resmi özet metnini satırlarına göre gösterir: "•" ile başlayanlar liste, "…:" ile bitenler ara başlık olur */
function ozetBlok(m, n = 600, tekrar = null) {
  const satir = String(m || "").split(/\n+/).map(t => t.trim()).filter(Boolean);
  if (tekrar && satir.length > 1 && /:$/.test(satir[0]) && tekrar.test(satir[0])) satir.shift();  // "Kimler Başvurabilir:" gibi, kutu başlığını tekrar eden ilk satır
  let html = "", liste = [], uzunluk = 0, kesildi = false;
  const listeyiKapat = () => { if (liste.length) { html += `<ul>${liste.join("")}</ul>`; liste = []; } };
  for (const t of satir) {
    if (uzunluk && uzunluk + t.length > n) { kesildi = true; break; }
    uzunluk += t.length;
    const madde = t.match(/^[•\-–*]\s*(.+)$/);
    if (madde) { liste.push(`<li>${D.terim(madde[1])}</li>`); continue; }
    listeyiKapat();
    html += /:$/.test(t) ? `<p class="ob-ara">${D.terim(t)}</p>` : `<p>${D.terim(tamCumle(t, n))}</p>`;
  }
  listeyiKapat();
  html = html.replace(/<p class="ob-ara">[^]*?<\/p>$/, "");  // kesilince altı boş kalan ara başlık gösterilmez
  return html + (kesildi ? `<p class="ob-devam">Devamı aşağıdaki resmi metinde.</p>` : "");
}
function ozetBilgiHTML(x) {
  const o = x.resmi?.ozet; if (!o) return "";
  const sat = [["👥 Kimler yararlanabilir?", o.kimler, /^kimler/i], ["🎯 Desteklenen alanlar", o.alanlar, /^desteklenen (alan|konu)/i], ["📅 Başvuru dönemi", o.donem, /^(başvuru dönemi|çağrı takvimi|takvim)/i]].filter(r => r[1]);
  return `<section class="ozet-bilgi" aria-labelledby="ob-baslik">
    <h2 id="ob-baslik">Özet bilgi</h2>
    <dl>${sat.map(([b, m, t]) => `<div><dt>${b}</dt><dd>${ozetBlok(m, 600, t)}</dd></div>`).join("")}</dl>
  </section>`;
}

/* Nereye, nasıl başvurulur: kurumun kendi program sayfası + başvuru sistemi + resmi özet formu */
const alanAdi = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
function basvuruKutusu(x) {
  const b = x.basvuru || {}, sis = D.basvuruSistemi(x);
  const yer = (x.resmi?.bolumler || []).find(k => /^Başvuru yeri/i.test(k.baslik))?.metin || x.resmi?.ozet?.yer || "";
  const ks = b.kurum_sayfasi, platform = x.resmi?.sayfa;
  const dugmeler = [];
  if (ks) dugmeler.push(`<a class="btn seal" href="${esc(ks.url)}" target="_blank" rel="noopener">${esc(x.kurum)} sayfasında aç ↗</a>`);
  const anaSayfa = u => { try { return new URL(u).pathname.replace(/\/+$/, "") === ""; } catch { return false; } };
  const cevrimiciYok = /online başvuru yapılama|çevrim ?içi başvuru yapılama/i.test(yer);
  if (sis.kaynak !== "sayfa" && sis.url && (!ks || sis.url !== ks.url) && !cevrimiciYok && !(ks && sis.kaynak === "metin" && anaSayfa(sis.url)))
    dugmeler.push(`<a class="btn ${ks || b.sekil === "otomatik" ? "ghost" : "seal"}" href="${esc(sis.url)}" target="_blank" rel="noopener">${esc(sis.kaynak === "platform" ? (sis.sistem ? `${alanAdi(sis.url)} sitesine git` : `Başvuru sitesine git (${alanAdi(sis.url)})`) : sis.kaynak === "metin" && anaSayfa(sis.url) ? x.kurum + " sitesi" : sis.ad)} ↗</a>`);
  if (!dugmeler.length && b.online && b.online !== platform)
    dugmeler.push(`<a class="btn seal" href="${esc(b.online)}" target="_blank" rel="noopener">Kurumun sitesine git ↗</a>`);
  const not = b.sekil === "otomatik" ? `<p class="bk-not ok">Bu destek için ayrıca başvuru gerekmiyor: şartları sağlıyorsanız kurumun sistemi otomatik uygular.</p>`
    : b.sekil === "kurum" && !ks ? `<p class="bk-not">Başvuru çevrim içi değil; kurumun ilgili birimine belgelerle yapılıyor.</p>` : "";
  return `<section class="basvuru-kutu" aria-labelledby="bk-baslik">
    <h2 id="bk-baslik">Nereye, nasıl başvurulur?</h2>
    ${not}
    ${sis.sistem ? `<p class="bk-not">Başvuru sistemi (<b translate="no">${esc(alanAdi(sis.sistem))}</b>) doğrudan bağlantıyla açılmayabiliyor. ${esc(alanAdi(sis.url))} sitesine girip oradan başvuru sistemine giriş yaparak ulaşın.</p>` : ""}
    ${dugmeler.length ? `<div class="actions">${dugmeler.join("")}</div>` : `<p class="small muted">Kurumun bu program için ayrı bir başvuru sayfası bulamadık. Ayrıntılar aşağıdaki resmi özet formunda.</p>`}
    ${ks ? `<p class="small muted bk-kaynak">Bu sayfayı ${esc(x.kurum)} sitesinde programın adıyla birebir eşleştirdik; ${new Date(ks.kontrol).toLocaleDateString("tr-TR")} tarihinde açıldığını kontrol ettik.</p>` : ""}
    ${platform ? `<p class="small bk-kaynak"><a href="${esc(platform)}" target="_blank" rel="noopener">${/^platform-/.test(x.resmi.metin_kaynagi || "") ? "Destekler Platformu’ndaki sayfası" : "Destekler Platformu’ndaki resmi özet bilgi formu"} ↗</a></p>` : ""}
  </section>`;
}

P.destek = async () => {
  const x = await D.byId(params().get("id")); const p = await Store.profile();
  if (!x) { $("#detay").innerHTML = `<div class="empty"><h2>Bu destek bulunamadı.</h2><p>Kaldırılmış veya süresi dolmuş olabilir.</p><a class="btn" ${link("destekler")}>Tüm desteklere dön</a></div>`; return; }
  document.title = x.ad + " – " + C.SITE_ADI;
  const c = D.check(x, p); const secim = D.LS.get("secim", []);
  const yontem = { pdf: "Kurumun resmi formu bilgilerinle doldurulur", online: "Bilgilerinizle doldurulmuş başvuru hazırlık formu ve online başvuru rehberi", bilgi: "Bilgilerinizle doldurulmuş başvuru hazırlık formu" }[x.basvuru.yontem];
  $("#detay").innerHTML = `
    <p class="crumb">${/sonuclar\.html/.test(document.referrer) ? `<a ${link("sonuclar")}>Size uygun destekler</a>` : `<a ${link("destekler")}>Tüm destekler</a>`} / ${esc(x.kurum)}</p>
    <div class="two"><div>
      <div class="baslik-gb"><h1 style="font-size:clamp(26px,4vw,38px)">${esc(x.ad)}</h1>${gbDugme(x)}</div>
      <p class="muted">${esc(x.kurum)} ${LEVEL_TAG[c.level]}</p>
      <dl class="facts">
        <div><dt>Destek türü</dt><dd>${esc(turMetni(x))}</dd></div>
        <div><dt>Üst limit</dt><dd>${limitMetni(x, true) ? esc(limitMetni(x, true)) : bilgiYeri(x, "Projeye göre")}</dd></div>
        <div><dt>Destek oranı</dt><dd>${x.oran_metin || (x.destek_orani ? "%" + x.destek_orani : bilgiYeri(x, "Programa göre değişir"))}${x.geri_odemeli ? " (geri ödemeli)" : ""}</dd></div>
        <div><dt>Son başvuru</dt><dd>${x.son_basvuru ? new Date(x.son_basvuru).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) : tarihYok(x)}</dd></div>
      </dl>
      ${ozetMetni(x) ? `<p style="font-size:17px">${esc(ozetMetni(x))}</p>` : ""}
      ${ozetBilgiHTML(x)}
      ${x.resmi ? basvuruKutusu(x) : ""}
      <div id="ilk-adim"></div>
      <div id="hazir-kutu"></div>
      ${x.sayfa && !x.sayfa.metin ? `<section class="sec resmi" id="kurum-bolum"><h2>Program hakkında</h2>${kurumSade(x, p) || `<p class="small muted">Kaynak: <a href="${esc(x.sayfa.url)}" target="_blank" rel="noopener">${esc(x.sayfa.kaynak)}</a></p>`}</section>` : ""}
      ${x.sayfa?.metin ? `<section class="sec resmi" id="kurum-bolum"><h2>Kurumun sayfasından</h2>
        ${x.sayfa.metin && kurumSade(x, p) ? `<div class="seg gorunum" role="tablist" aria-label="Metin görünümü"><button type="button" role="tab" data-gorunum="sade">Sade anlatım</button><button type="button" role="tab" data-gorunum="resmi">Kurumun metni (değiştirilmemiş)</button></div>
        <div data-panel="sade">${kurumSade(x, p)}</div>` : ""}<div data-panel="resmi">
        <p class="small muted">Bu program Bakanlığın Destekler Platformu’nda yok; bilgiler <a href="${esc(x.sayfa.url)}" target="_blank" rel="noopener">${esc(x.sayfa.kaynak)} sayfasından</a> otomatik alındı ve <strong>değiştirilmeden</strong> gösteriliyor. Başvuru tarihleri ve şartlar için kurumun sayfasını mutlaka kontrol edin. Son kontrol: ${new Date(x.sayfa.kontrol).toLocaleDateString("tr-TR")}.</p>
        ${x.sayfa.metin ? `<div class="resmi-metin">${D.terim(x.sayfa.metin)}</div>` : ""}</div></section>` : ""}
      ${x.resmi ? `<section class="sec resmi" id="resmi-bolum"><h2>${/^platform-/.test(x.resmi.metin_kaynagi || "") ? "Resmi program bilgisi" : "Resmi özet bilgi formu"}</h2>
        ${x.resmi.bolumler.length && sadeHTML(x, p) ? `<div class="seg gorunum" role="tablist" aria-label="Metin görünümü"><button type="button" role="tab" data-gorunum="sade">Sade anlatım</button><button type="button" role="tab" data-gorunum="resmi">Resmi metin (değiştirilmemiş)</button></div>
        <div data-panel="sade">${sadeHTML(x, p)}</div>` : ""}
        <div data-panel="resmi">${x.resmi.bolumler.length ? `<p class="small muted">Aşağıdaki metin <a href="${esc(x.resmi.sayfa)}" target="_blank" rel="noopener">${esc(x.resmi.kaynak)}</a> ${x.resmi.metin_kaynagi === "platform-kaydi" ? "sayfasındaki program kaydından (bu program için özet bilgi formu yayımlanmıyor)" : x.resmi.metin_kaynagi === "platform-ozet" ? "sayfasındaki program kaydından ve özet bilgisinden" : "sayfasındaki özet bilgi formundan"} <strong>değiştirilmeden</strong> alınmıştır.${x.resmi.guncelleme ? ` Kaynağın güncellenme tarihi: ${new Date(x.resmi.guncelleme).toLocaleDateString("tr-TR")}.` : ""} Son kontrol: ${new Date(x.resmi.kontrol).toLocaleDateString("tr-TR")}.</p>`
          + x.resmi.bolumler.map(b => `<h3>${esc(b.baslik)}</h3><div class="resmi-metin">${D.terim(b.metin)}</div>`).join("")
          : x.dogrulama ? `<p class="small muted"><a href="${esc(x.resmi.sayfa)}" target="_blank" rel="noopener">${esc(x.resmi.kaynak)}</a> bu program için özet bilgi formu yayımlamıyor. Kapsam aşağıda resmi belgeden (<a href="${esc(x.dogrulama.url)}" target="_blank" rel="noopener">${esc(x.dogrulama.belge)}</a>) <strong>değiştirilmeden</strong> alınmıştır. Son kontrol: ${new Date(x.dogrulama.kontrol).toLocaleDateString("tr-TR")}.</p>`
            + x.dogrulama.bolumler.map(b => `<h3>${esc(b.baslik)}</h3><div class="resmi-metin">${D.terim(b.metin)}</div>`).join("")
          : `<p><a href="${esc(x.resmi.sayfa)}" target="_blank" rel="noopener">${esc(x.resmi.kaynak)}</a> bu program için özet bilgi formu yayımlamıyor. Kimlerin başvurabileceğini ve şartları ${x.resmi.belgeler.length ? "aşağıdaki resmi belgelerden" : "kurumun sayfasından"} kontrol edin; bu desteğin uygunluk değerlendirmesi yalnızca ölçek, il ve hedefe göre yapıldı.</p>`}
        </div>${x.resmi.belgeler.length ? `<h3>Resmi belgeler</h3><ul class="docs">${x.resmi.belgeler.map(d => `<li><a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.ad)}</a></li>`).join("")}</ul>` : ""}</section>` : ""}
      <section class="sec"><h2>${p ? "Uygunluğunuz" : "Başvuru koşulları"}</h2>
        <ul class="fit">${c.r.map(r => `<li class="${r.ok ? "y" : r.kontrol ? "q" : "n"}">${esc(r.t)}</li>`).join("")}${x.resmi || x.sayfa ? "" : (x.kosullar || []).map(k => `<li class="q">${esc(k)}</li>`).join("")}</ul>
        ${x.resmi || x.sayfa ? `<p class="small muted">Ölçek ve tür bilgisi metinden otomatik okundu. Kesin şartlar için yukarıdaki metni ve kurumun sayfasını esas alın.</p>` : ""}
        ${!p ? `<p class="small muted">Uygunluğunuzu görmek için <a ${link("bul")}>uygunluk testini</a> yapın.</p>` : ""}</section>
      ${istenenlerHTML(x)}
      ${(x.basvuru.adimlar || []).length ? `<section class="sec"><h2>Başvuru adımları</h2><ol class="how">${x.basvuru.adimlar.map(a => `<li>${esc(a)}</li>`).join("")}</ol></section>` : ""}
      ${x.destek_orani && x.tur !== "vergi" ? `<section class="sec calc" id="oz"><h2>Öz kaynak hesaplayıcı</h2>
        <p class="small muted">Hibeler çoğunlukla harcamayı siz yaptıktan sonra geri ödenir. Projeyi başlatmak için ne kadar paranız olması gerektiğini ve sonunda cebinizden ne kadar çıkacağını görün.</p>
        <label for="oz-b" class="small muted">Proje bütçesi (KDV hariç): <strong id="oz-bv"></strong></label>
        <input type="range" id="oz-b" min="50000" max="${Math.max(1e6, Math.ceil((x.ust_limit ? x.ust_limit / x.destek_orani * 100 * 1.5 : 1e7) / 50000) * 50000)}" step="50000">
        <div class="row" style="margin-top:8px"><label class="field" for="oz-ay"><span>Hibenin hesabınıza geçme süresi</span><select class="input" id="oz-ay">${[1, 2, 3, 4, 6, 9, 12].map(m => `<option value="${m}"${m === 3 ? " selected" : ""}>${m} ay</option>`).join("")}</select></label>
          <label class="check" style="align-self:end"><input type="checkbox" id="oz-kdv" checked> KDV’yi ekle (%20, genelde desteklenmez)</label></div>
        <div class="oz-grid"><div><span>Başta gereken nakit</span><b id="oz-bas"></b></div><div><span>Kurumdan geri gelecek</span><b id="oz-hibe" style="color:var(--ok)"></b></div><div><span>Net öz kaynağınız</span><b id="oz-net" style="color:var(--seal-ink)"></b></div></div>
        <div class="chart" id="oz-chart"></div><p class="small muted" id="oz-not"></p></section>` : ""}
      ${x.kredi ? `<section class="sec calc"><h2>Geri ödeme hesaplayıcı</h2>
        <label for="amt" class="small muted">Kullanmak istediğiniz tutar: <strong id="amtv"></strong></label>
        <input type="range" id="amt" min="${Math.min(100000, x.ust_limit || 5e6)}" max="${x.ust_limit || 5e6}" step="50000" value="${Math.round((x.ust_limit || 5e6) / 2 / 50000) * 50000}">
        <p style="margin:10px 0 0">Aylık taksit</p><div class="big" id="taksit"></div><p class="small muted" id="calcnote"></p><div class="chart" id="chart"></div></section>` : ""}
    </div>
    <aside class="panel sticky">
      <h3>Başvurunuzu hazırlayalım</h3><p class="small muted">${yontem}. Bilgileriniz profilinizden otomatik gelir.</p>
      <div class="actions" style="flex-direction:column;margin:16px 0 8px">
        <a class="btn seal" ${link("basvuru", "id=" + x.id)}>Başvuruya hazırla</a>
        <button class="btn ghost" type="button" id="sec">${secim.includes(x.id) ? "Rapordan çıkar" : "Özet rapora ekle"}</button>
        ${x.basvuru?.link ? `<a class="btn ghost" href="${esc(x.basvuru.link.url)}" target="_blank" rel="noopener">${esc(x.basvuru.link.ad)} ↗</a>` : ""}
        <a class="btn ghost" href="${esc(/yatirimadestek\.gov\.tr/i.test(x.url) ? D.basvuruSistemi(x).url : x.url)}" target="_blank" rel="noopener">${/yatirimadestek\.gov\.tr/i.test(x.url) ? esc(D.basvuruSistemi(x).ad) : "Kurumun sayfası"} ↗</a>
      </div><div id="eylem-kutu">${eylemHTML(x)}</div></aside></div>`;
  { const hk = $("#hazir-kutu"); const ciz = pr => { hk.innerHTML = hazirlikHTML(x, pr); hazirlikBagla(hk, x, ciz); $("#ilk-adim").innerHTML = ilkAdimHTML(x, pr); }; ciz(p); }
  eylemBagla($("#eylem-kutu"), x);
  // Sade anlatım / resmi metin sekmesi (seçim bu tarayıcıda hatırlanır)
  for (const rb of [$("#resmi-bolum"), $("#kurum-bolum")]) if (rb && $(".gorunum", rb)) {
    const goster = g => { $$("[data-panel]", rb).forEach(e => e.hidden = e.dataset.panel !== g); $$(".gorunum [data-gorunum]", rb).forEach(b => { b.setAttribute("aria-pressed", b.dataset.gorunum === g); b.setAttribute("aria-selected", b.dataset.gorunum === g); }); D.LS.set("metinGorunum", g); };
    rb.addEventListener("click", e => { const b = e.target.closest("[data-gorunum]"); if (!b) return; e.preventDefault(); goster(b.dataset.gorunum); if (b.tagName === "A") rb.scrollIntoView({ behavior: "smooth" }); });
    goster(D.LS.get("metinGorunum", "sade") === "resmi" ? "resmi" : "sade");
  }
  $("#sec").onclick = () => { let s = D.LS.get("secim", []); s = s.includes(x.id) ? s.filter(i => i !== x.id) : [...s, x.id]; D.LS.set("secim", s); $("#sec").textContent = s.includes(x.id) ? "Rapordan çıkar" : "Özet rapora ekle"; toast(s.includes(x.id) ? "Özet rapora eklendi." : "Rapordan çıkarıldı."); };
  if ($("#oz")) {
    const B = $("#oz-b"); B.value = Math.min(+B.max, Math.max(50000, num(p && p.projeButce) || Math.min(1e6, +B.max / 2)));
    const upd = () => {
      const butce = +B.value, kdv = $("#oz-kdv").checked ? butce * 0.2 : 0, ay = +$("#oz-ay").value;
      const hibe = Math.min(butce * x.destek_orani / 100, x.ust_limit || Infinity), bas = butce + kdv, net = bas - hibe;
      $("#oz-bv").textContent = tl(butce); $("#oz-bas").textContent = tl(Math.round(bas)); $("#oz-hibe").textContent = tl(Math.round(hibe)); $("#oz-net").textContent = tl(Math.round(net));
      $("#oz-chart").innerHTML = D.ozChart({ hibe, oz: butce - hibe, kdv, ay });
      $("#oz-not").textContent = (x.ust_limit && butce * x.destek_orani / 100 > x.ust_limit ? `Üst limit ${tl(x.ust_limit)} olduğu için hibe bu tutarda sabitlenir. ` : "") + `Hibe ödenene kadar (${ay} ay) ${tl(Math.round(bas))} nakit veya kredi gerekir. ` + (x.oran_metin ? `Oran ${x.oran_metin} arasında değişiyor; hesap en düşük oranla (%${x.destek_orani}) yapıldı. ` : "") + (x.geri_odemeli ? "Bu destek geri ödemeli: kurumdan gelen tutarı daha sonra geri ödersiniz. " : "") + `Oranlar ve limitler ilana göre değişebilir; kurumun sayfasından kontrol edin.`;
    };
    B.oninput = upd; $("#oz-kdv").onchange = upd; $("#oz-ay").onchange = upd; upd();
  }
  if (x.kredi) { const upd = () => { const P2 = +$("#amt").value, pl = D.plan(P2, x.kredi); $("#amtv").textContent = tl(P2); $("#taksit").textContent = tl(Math.round(pl.taksit)); $("#calcnote").textContent = `İlk ${x.kredi.geri_odemesiz_ay} ay ödeme yok, sonra ${x.kredi.vade_ay - x.kredi.geri_odemesiz_ay} taksit. Toplam geri ödeme ${tl(Math.round(pl.toplam))}` + (x.kredi.faiz_yillik ? ` (örnek yıllık %${x.kredi.faiz_yillik} faizle).` : " (faizsiz)."); $("#chart").innerHTML = D.chartSVG(pl, P2); }; $("#amt").oninput = upd; upd(); }
};

/* ---------- Proje anlatımı: formlardaki uzun bölümler için kurallı taslak (bilinmeyenler [köşeli parantez]) ---------- */
const ANLATIM = Object.keys(ALANLAR).filter(k => ALANLAR[k].anlatim);
const ANLATIM_AMAC = { yatirim: "üretim kapasitesini ve verimliliği artırmak için makine ve teçhizat yatırımı yapmak", arge: "yeni ürün ve süreç geliştirmek için Ar-Ge çalışması yürütmek", dijital: "iş süreçlerini dijitalleştirmek", ihracat: "yurt dışı pazarlara açılmak ve ihracatı artırmak", istihdam: "nitelikli istihdam sağlamak", yesil: "enerji verimliliğini artırmak ve çevresel etkiyi azaltmak", kurulus: "işletmeyi büyütmek", bolgesel: "bölgenin kalkınmasına katkı sağlamak" };
function projeAlanlari(x) {
  if (x.tur !== "hibe" && !x.alanlar.includes("projeOzeti") && !D.formlar(x).some(f => /proje|plan/i.test(f.ad))) return [];
  return ["projeAdi", "projeOzeti", ...ANLATIM].filter(k => !x.alanlar.includes(k));
}
function anlatimTaslak(x, v) {
  const cumleler = String(v.isTanimi || "").split(/(?<=[.!?])\s+/).map(c => c.trim()).filter(Boolean);
  const hedefC = cumleler.filter(c => /istiyoruz|planlıyoruz|hedefliyoruz|amacımız|almak|kurmak|başlamak|geliştirmek/i.test(c));
  const durumC = cumleler.filter(c => !hedefC.includes(c));
  const amac = Object.keys(ANLATIM_AMAC).filter(a => (x.amac || []).includes(a)).map(a => ANLATIM_AMAC[a]).slice(0, 2);
  const fiil = hedefC.join(" ").replace(/\s+(istiyoruz|planlıyoruz|hedefliyoruz)\.?$/i, "").replace(/\.$/, "");
  const kucuk = t => /^.\p{Ll}/u.test(t) ? t.charAt(0).toLocaleLowerCase("tr") + t.slice(1) : t;
  const mastar = /m[ae]k$/.test(fiil) && !/[.!?]/.test(fiil) ? fiil : "";
  const de = t => { const v = [...t.toLocaleLowerCase("tr")].reverse().find(ch => UNLU.includes(ch)) || "a"; return t + "’" + (/[çfhkpsşt]$/i.test(t) ? "t" : "d") + ("aıou".includes(v) ? "a" : "e"); };
  const amacMetni = amac.length ? amac.join(" ve ") : "[projenin amacını yazın]";
  const unvan = v.firmaUnvani || "İşletmemiz", il = v.il, yil = v.kurulusYili, cal = v.calisan;
  const sektor = (v.sektorler || []).map(k => D.SEKTOR?.[k]).filter(Boolean).map(s => s.toLocaleLowerCase("tr")).join(" ve ");
  const sure = v.projeSuresi ? `${v.projeSuresi} ay` : "[süre] ay";
  const buyuk = t => t.charAt(0).toLocaleUpperCase("tr") + t.slice(1);
  const konu = mastar ? `Projenin konusu ${kucuk(mastar)}${/mak$/.test(mastar) ? "tır" : "tir"}. [Alınacak makine, yazılım ya da yapılacak yatırımı ayrıntılı yazın.]` : hedefC.length ? hedefC.join(" ") : "[Projede yapılacak yatırımı ya da üretilecek ürünü yazın.]";
  const kisiVar = durumC.some(c => /kişi/i.test(c));
  const t = {
    isletmeTarihcesi: `${unvan}${yil || il ? `${yil ? ` ${yil} yılında` : ""}${il && !durumC.some(c => c.includes(il)) ? ` ${de(il)}` : ""} kuruldu.` : " [Kuruluş yılı ve yeri]."}${durumC.length ? " " + durumC.join(" ") : sektor ? ` Faaliyet alanımız ${sektor}.` : " [Faaliyet alanınızı yazın.]"}${cal && !kisiVar ? ` Bugün ${cal} kişi çalışıyor.` : ""} [Ortakların ve yöneticilerin deneyimini, daha önce yürüttüğünüz projeleri ve aldığınız destekleri ekleyin.]`,
    projeKonusu: `${konu} Proje, ${x.ad} kapsamında ${sure} içinde tamamlanacak.`,
    projeAmaci: `Projenin amacı ${amacMetni}. [Bugün yaşadığınız sorunu ya da değerlendirmek istediğiniz fırsatı ve bu yatırıma neden ihtiyaç duyduğunuzu yazın.]${x.sade?.amac ? ` Bu hedef, programın amacıyla örtüşüyor: ${x.sade.amac.replace(/\.$/, "")}.` : ""}`,
    mevcutDurum: `${durumC.length ? durumC.join(" ") : `${il ? de(il) + " " : ""}${cal ? `${cal} kişiyle ` : ""}${sektor ? `${sektor} alanında ` : ""}faaliyet gösteriyoruz.`}${v.ciro ? ` Son yıl cirosu ${v.ciro} TL.` : ""} Mevcut kapasite: [aylık üretim ya da hizmet adedi]. Mevcut makine ve donanım: [liste]. Satışların [%…] yurt içi, [%…] yurt dışı.`,
    projeHedefleri: `${amac.length ? amac.map((a, i) => `${i + 1}. ${buyuk(a)} ([ölçülebilir hedef, ör. kapasitede %… artış]).`).join("\n") : "1. [Ölçülebilir hedef]"}\nFaaliyetler: 1) [Teklif alınması ve satın alma], 2) [Kurulum ve devreye alma], 3) [Personel eğitimi], 4) [Üretime ve satışa geçiş].`,
    projeEtkisi: `Proje ile [üretim kapasitesi / verimlilik] %[…] artacak, [… kişi] yeni istihdam sağlanacak.${(x.amac || []).includes("ihracat") || v.ihracat ? " İhracat [… ülke] pazarına genişleyecek ve ihracat payı %[…] olacak." : ""} [Rakiplerinize göre kazanacağınız üstünlüğü yazın.]`,
    riskler: `Tedarik gecikmesi: [önlem, ör. birden fazla tedarikçiden teklif alınması]. Fiyat ve kur artışı: [önlem]. Nitelikli personel bulunamaması: [önlem, ör. eğitim planı].`,
    surdurulebilirlik: `Destek süresi bittikten sonra yatırım, artan satış gelirleriyle sürdürülecek. Makine bakımı [kim, hangi sıklıkla] yapılacak. Proje kapsamında eğitilen personel işletmede çalışmaya devam edecek. [Pazar ve müşteri planınızı ekleyin.]`,
    projeOzeti: `${unvan}, ${x.ad} kapsamında ${mastar ? kucuk(mastar) : "[yapılacak yatırım]"} amacıyla ${sure} sürecek bir proje yürütecek. Projenin amacı ${amacMetni}. Proje sonunda [kapasite, verimlilik, istihdam ve satıştaki beklenen artış] bekleniyor.`
  };
  return t;
}

/* ---------- Başvuru hazırlama: form doldur → online rehber → bilgi raporu ---------- */
P.basvuru = async () => {
  const x = await D.byId(params().get("id")); if (!x) { go("destekler"); return; }
  const u = await Store.user(); const p = await Store.profile() || {};
  const apps = await Store.list("apps"); const app = apps.find(a => a.id === x.id) || {};
  const values = { ...p, eposta: p.eposta || u?.email, ...(app.values || {}) };
  const firma = x.alanlar.filter(k => ALANLAR[k]?.k), ozel = x.alanlar.filter(k => !ALANLAR[k]?.k), proje = projeAlanlari(x);
  const eksik = () => x.alanlar.filter(k => !values[k]);
  $("#bas").innerHTML = `
    <p class="crumb"><a ${link("destek", "id=" + x.id)}>${esc(x.ad)}</a> / Başvuru</p>
    <h1 style="font-size:clamp(26px,4vw,36px)">Başvurunuzu hazırlayalım.</h1>
    ${!u ? `<div class="notice"><a ${link("hesap", "sekme=kayit")}><strong>Ücretsiz hesap aç</strong></a>; bu bilgiler bir dahaki başvurunuzda otomatik dolsun ve size uygun yeni destekler çıktığında haber verelim.</div>` : ""}
    <div id="mode"></div>
    <form id="vals" class="two" novalidate><div>
      <section class="sec"><h2>Firma bilgileriniz</h2><p class="small muted">Profilinizden geldi. Gerekirse burada düzeltin.</p><p class="small veri-not">🔒 ${u ? "Bu bilgiler yalnızca hesabınızda saklanır ve başvuru formlarınızı doldurmak için kullanılır; hiçbir kuruma gönderilmez." : "Hesap açmadığınız için bu bilgiler yalnızca bu tarayıcıda saklanır; sunucumuza ya da hiçbir kuruma gönderilmez."}</p><div class="row">${firma.map(k => fieldHTML(k, values[k])).join("")}</div></section>
      ${ozel.length ? `<section class="sec"><h2>Bu başvuruya özel</h2>${ozel.map(k => fieldHTML(k, values[k])).join("")}<button class="btn ghost sm" type="button" id="ai-ozet" hidden>Proje özetini yapay zekâ taslak olarak yazsın</button></section>` : ""}
      ${proje.length ? `<section class="sec" id="anlatim"><h2>Proje anlatımı</h2><p class="small muted">Başvuru formlarındaki uzun bölümler: projenin konusu, amacı, mevcut durum, hedefler, riskler. Burada yazdıklarınız indirdiğiniz PDF ve Word formlarında ilgili başlığın altına yazılır; PDF’te kutuya sığmayan kısım forma ek sayfa olarak eklenir.</p>
        <button class="btn ghost sm" type="button" id="taslak">Bilgilerimden taslak oluştur</button><p class="small muted" id="taslak-not" hidden>Boş alanlara taslak yazıldı. [Köşeli parantez] içindeki yerleri kendi bilgilerinizle değiştirin.</p>
        ${proje.map(k => fieldHTML(k, values[k])).join("")}</section>` : ""}
    </div><aside class="panel sticky" id="act"></aside></form>`;
  const form = $("#vals");
  const persist = async (durum) => { Object.assign(values, formValues(form)); await Store.saveApp({ id: x.id, durum: durum || app.durum || "Hazırlanıyor", values: Object.fromEntries([...ozel, ...proje].map(k => [k, values[k]])) }); await Store.saveProfile(Object.fromEntries([...firma, ...(proje.includes("isletmeTarihcesi") ? ["isletmeTarihcesi"] : [])].map(k => [k, values[k]]))); };
  let kayitZ; form.oninput = () => { Object.assign(values, formValues(form)); renderAct(); clearTimeout(kayitZ); kayitZ = setTimeout(() => persist().catch(e => toast(e.message || "Kaydedilemedi.", 5000)), 1200); };
  const mode = x.basvuru.yontem;
  let pdfOk = mode === "pdf";
  const modeBox = () => {
    if (pdfOk) return `<div class="mode"><div><b>Form otomatik doldurulacak</b>Kurumun başvuru formunu sizin bilgilerinizle dolduruyoruz. İndirip imzalamanız ve sisteme yüklemeniz yeterli.</div></div>`;
    if (D.formlar(x).length) return `<div class="mode"><div><b>Kurumun başvuru formları hazır</b>Kurumun yayımladığı formları sağdaki listeden “Bilgilerimle doldur” ile indirin, kontrol edip imzalayın. Başvuruda istenen bütün bilgileri toplayan hazırlık formunu da indirebilirsiniz.</div></div>`;
    if (mode !== "bilgi") return `<div class="mode"><div><b>Başvuru hazırlık formunuz hazır</b>Bu destek için kurum indirilebilir bir form yayımlamıyor; başvuru kurumun kendi sisteminden yapılıyor. Bilgilerinizle doldurulmuş hazırlık formunu indirin, kurumun sisteminde istenenleri aşağıdaki listeden kopyalayıp yapıştırın.</div></div>`;
    return `<div class="mode"><div><b>Başvuru hazırlık formunuz hazır</b>Bu destek için doğrudan bir form yok. Başvuruda istenecek bilgileri, şartları, belgeleri ve adımları bilgilerinizle doldurulmuş tek bir PDF’te hazırlıyoruz.</div></div>`;
  };
  const renderAct = () => {
    const e = eksik();
    $("#mode").innerHTML = modeBox();
    $("#act").innerHTML = `<h3>${pdfOk ? "Doldurulmuş resmi form" : "Doldurulmuş başvuru hazırlık formu"}</h3>
      ${e.length ? `<p class="small muted">${e.length} alan henüz girilmedi: ${e.slice(0, 4).map(k => ALANLAR[k]?.e).join(", ")}${e.length > 4 ? "…" : ""}</p>` : `<p class="small" style="color:var(--ok)">Tüm alanlar dolu.</p>`}
      <div class="actions" style="flex-direction:column;margin:12px 0">
        ${pdfOk ? `<button class="btn seal" type="button" id="dl-form">Formu doldur ve indir (PDF)</button><div class="small" id="pdf-sonuc" role="status"></div>` : ""}
        <button class="btn ${pdfOk ? "ghost" : "seal"}" type="button" id="dl-info">${pdfOk ? "Hazırlık formunu da indir (PDF)" : "Hazırlık formunu indir (PDF)"}</button>
        <button class="btn ghost" type="button" id="muhasebe">↗ Muhasebecime gönder (PDF ile)</button><div class="paylas-sec" id="muh-sec" hidden></div>
        ${mode !== "bilgi" ? (() => { const sis = D.basvuruSistemi(x); return `<div class="sistem-kutu"><b>Başvuru yeri:</b> ${esc(sis.ad)}${sis.giris ? ` <span class="small muted">(${esc(sis.giris)} ile giriş)</span>` : ""}
          ${x.sade?.nerede && sis.kaynak !== "sistem" ? `<p class="small muted" style="margin:4px 0 0">${D.terim(x.sade.nerede)}</p>` : ""}</div>
          ${eklentiVar() ? `<a class="btn seal" href="${esc(sis.url)}" target="_blank" rel="noopener" id="open-site">🧩 Başvuru sitesini aç ve doldur ↗</a>
          <ol class="small muted adimlar"><li>Site yeni sekmede açılır${sis.giris ? `; <b>${esc(sis.giris)}</b> ile kendiniz giriş yapın (şifrenize dokunmayız)` : ""}.</li><li>Başvuru formuna geçin. Her adımda firma bilgileriniz kendiliğinden yazılır.</li><li>Dolmayan bir alan olursa alana tıklayın, sağdaki <b>FonRota</b> panelinden bilgiyi seçin.</li><li>Kontrol edin ve formu kendiniz gönderin.</li></ol>`
          : `<a class="btn ghost" href="${esc(sis.url)}" target="_blank" rel="noopener" id="open-site">Başvuru sitesini aç ↗</a><p class="small muted" style="margin:0">💡 <a ${link("eklenti")}>FonRota eklentisini</a> kurarsanız bu sitedeki form bilgilerinizle kendiliğinden dolar.</p>`}`; })() : ""}
      </div>
      ${belgeKutusu(x)}
      <label class="small muted" for="durum">Başvuru durumu</label>
      <select class="input" id="durum">${["Hazırlanıyor", "Form hazır", "Başvurdum", "Sonuçlandı"].map(s => `<option${s === (app.durum || "Hazırlanıyor") ? " selected" : ""}>${s}</option>`).join("")}</select>
      ${!pdfOk && mode !== "bilgi" ? `<h3 style="margin-top:22px">Hangi alana ne yazılacak</h3><ul class="copy-list">${x.alanlar.map(k => `<li><span>${esc(ALANLAR[k]?.e)}</span><span>${values[k] ? esc(values[k]) : '<span class="muted">Henüz girilmedi</span>'}</span>${values[k] ? `<button class="btn ghost sm" type="button" data-copy="${esc(values[k])}">Kopyala</button>` : "<span></span>"}</li>`).join("")}</ul>` : ""}`;
    $("#durum").onchange = async e => { app.durum = e.target.value; try { await persist(e.target.value); toast("Durum kaydedildi."); } catch (er) { toast(er.message || "Kaydedilemedi.", 5000); } };
    belgeKutusuBagla(x, async () => { await persist().catch(() => {}); return { ...p, ...Object.fromEntries(Object.entries(values).filter(([, v]) => v)) }; });
    $$("[data-copy]").forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Kopyalandı"; setTimeout(() => b.textContent = "Kopyala", 1500); } catch { toast("Kopyalanamadı; metni seçip kopyalayın."); } });
    if ($("#open-site")) $("#open-site").onclick = async e => {
      await persist("Hazırlanıyor").catch(() => {});
      if (!eklentiVar()) return;
      e.preventDefault(); Object.assign(values, formValues(form));
      const r = await eklentiyleAc(D.basvuruSistemi(x).url, { ...p, ...Object.fromEntries(Object.entries(values).filter(([, v]) => v)) }, x.ad);
      if (r.tamam) toast("Başvuru sitesi açıldı. Giriş yapıp forma geçince eklenti dolduracak."); else { toast(r.hata || "Eklenti açamadı; sayfa normal açılıyor."); open(D.basvuruSistemi(x).url, "_blank", "noopener"); }
    };
    if ($("#dl-form")) $("#dl-form").onclick = async () => {
      const b = $("#dl-form"); b.disabled = true; b.textContent = "Form hazırlanıyor…";
      try { await persist(); const { bytes, filled, alanlar } = await D.fillForm(x, values); if (await D.saveFile(`${x.id}-basvuru-formu.pdf`, bytes)) { $("#pdf-sonuc").textContent = filled ? "PDF’ye aktarılan alanlar: " + [...new Set(alanlar)].join(", ") : "Bilgileriniz ek sayfada. Kurumun formunu elle tamamla."; if (filled) { await persist("Form hazır"); app.durum = "Form hazır"; $("#durum").value = "Form hazır"; } toast(filled ? `${filled} alan dolduruldu. İmzalayıp kuruma yükleyin.` : "Form doldurulamadı; bilgiler forma ek sayfa olarak eklendi."); } }
      catch (err) { pdfOk = false; renderAct(); toast("Form şu an alınamadı. Online başvuru rehberine geçtik."); }
      finally { if ($("#dl-form")) { $("#dl-form").disabled = false; $("#dl-form").textContent = "Formu doldur ve indir (PDF)"; } }
    };
    $("#muhasebe").onclick = async () => {
      const b = $("#muhasebe"); b.disabled = true;
      try { await persist(); const bytes = await D.infoPdf(x, values, p); const m = await paylasMetni(x);
        const file = new File([bytes], `${x.id}-basvuru-hazirlik-formu.pdf`, { type: "application/pdf" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ title: x.ad, text: m.text, files: [file] }); b.disabled = false; return; } catch (err) { if (err && err.name === "AbortError") { b.disabled = false; return; } } }
        await D.saveFile(file.name, bytes); paylasSecenek($("#muh-sec"), { ...m, text: m.text + " (Hazırlık formunu ekte gönderiyorum.)" }); toast("Form indirildi; mesajı gönderirken PDF’i ekleyin.");
      } catch { toast("Gönderilemedi. Tekrar deneyin."); }
      b.disabled = false;
    };
    $("#dl-info").onclick = async () => { const b = $("#dl-info"); b.disabled = true; try { await persist(); const bytes = await D.infoPdf(x, values, p); await D.saveFile(`${x.id}-basvuru-hazirlik-formu.pdf`, bytes); } catch { toast("Hazırlık formu oluşturulamadı. Tekrar deneyin."); } b.disabled = false; };
  };
  renderAct();
  if ($("#taslak")) $("#taslak").onclick = () => {
    Object.assign(values, formValues(form)); const t = anlatimTaslak(x, { ...p, ...values }); let n = 0;
    for (const k of proje) { const el = $("#f-" + k); if (el && !el.value.trim() && t[k]) { el.value = t[k]; n++; } }
    form.oninput(); $("#taslak-not").hidden = !n; toast(n ? `${n} alana taslak yazıldı.` : "Bütün alanlar zaten dolu.");
  };
  if ($("#ai-ozet") && await D.aiAvailable()) {
    $("#ai-ozet").hidden = false;
    $("#ai-ozet").onclick = async () => {
      const b = $("#ai-ozet"); b.disabled = true; b.textContent = "Yazılıyor…";
      try { const t = await D.ai("proje_ozeti", { profil: { olcek: p.olcekAdi, sektorler: p.sektorler, il: p.il, isTanimi: p.isTanimi, calisan: values.calisan, projeAdi: $("#f-projeAdi")?.value }, destek: { ad: x.ad, kurum: x.kurum, ozet: x.ozet } }); if (t) { $("#f-projeOzeti").value = t; form.oninput(); toast("Taslak yazıldı. Köşeli parantezli yerleri doldurun."); } }
      catch { toast("Yapay zekâ şu an yanıt vermedi."); }
      b.disabled = false; b.textContent = "Tekrar yazsın";
    };
  }
};

/* ---------- Başvuru özet raporu ---------- */
/* ---------- PDF / Word başvuru formları: programın formları + kullanıcının yüklediği form ---------- */
function belgeKutusu(x) {
  const fl = D.formlar(x);
  return `<div class="belge-kutu"><h3>PDF / Word başvuru formu</h3>
    ${fl.length ? `<p class="small muted" style="margin:0 0 6px">Kurumun yayımladığı form${fl.length > 1 ? "lar" : ""}. Bilgilerinizle doldurulmuş kopyasını indirin, kontrol edin, imzalayın.</p>
      ${fl.map((f, i) => `<div class="belge"><span>📄 ${esc(f.ad)} <small class="muted">${esc(f.tur.toUpperCase())}</small></span><button class="btn ghost sm" type="button" data-belge="${i}">Bilgilerimle doldur</button></div>`).join("")}`
      : `<p class="small muted" style="margin:0 0 6px">Kurumdan PDF ya da Word formu aldıysanız yükleyin; boş alanları bilgilerinizle dolduralım.</p>`}
    <label class="btn ghost sm belge-yukle" for="belge-yukle">${fl.length ? "Başka bir formu yükle" : "Formu yükle"} (PDF / Word)</label>
    <input type="file" id="belge-yukle" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden>
    <div id="belge-sonuc" class="small" role="status"></div>
    <p class="small muted" style="margin:6px 0 0">Dosya bilgisayarınızdan dışarı gönderilmez. İmza, kaşe, tarih ve kimlik numarasını siz doldurursunuz.</p></div>`;
}
function belgeKutusuBagla(x, degerler) {
  const sonuc = $("#belge-sonuc"); if (!sonuc) return;
  const isle = async (bytes, ad, dugme) => {
    if (dugme) { dugme.disabled = true; dugme.dataset.eski = dugme.textContent; dugme.textContent = "Dolduruluyor…"; }
    sonuc.textContent = "Form dolduruluyor…";
    try {
      const r = await D.belgeDoldur(bytes, ad, await degerler());
      const yeni = window.FormDoldur.dosyaAdi(ad, r.uzanti), b = new Uint8Array(await r.blob.arrayBuffer());
      await D.saveFile(yeni, b);
      sonuc.innerHTML = r.dolan.length
        ? `<b style="color:var(--ok)">✓ ${r.dolan.length} alan dolduruldu</b> (${esc([...new Set(r.dolan.map(d => d.alan))].join(", "))}). <b>${esc(yeni)}</b> indirildi.${r.uzanti === "docx" ? " Kurum PDF istiyorsa Word’de Dosya › Farklı Kaydet › PDF." : ""}${r.bos.length ? `<br><span class="muted">Profilinizde boş: ${esc(r.bos.join(", "))}.</span>` : ""}`
        : `Bu formda tanıdığım bir alan bulamadım (taranmış resim olabilir). Dosya olduğu gibi indirildi; alanları elle doldurun.`;
    } catch (e) { sonuc.innerHTML = `<span class="missing">${esc(e.message || "Form doldurulamadı.")}</span>`; }
    if (dugme) { dugme.disabled = false; dugme.textContent = dugme.dataset.eski; }
  };
  $$("[data-belge]").forEach(b => b.onclick = async () => {
    const f = D.formlar(x)[+b.dataset.belge];
    try { const r = await fetch(f.dosya); if (!r.ok) throw new Error(); await isle(await r.arrayBuffer(), f.dosya.split("/").pop(), b); }
    catch { sonuc.innerHTML = `<span class="missing">Form şu an alınamadı.</span> <a href="${esc(f.kaynak)}" target="_blank" rel="noopener">Kurumun sitesinden indir ↗</a> ve “Formu yükle” ile doldurun.`; }
  });
  const yukle = $("#belge-yukle");
  yukle.onchange = async () => { const f = yukle.files[0]; if (f) await isle(await f.arrayBuffer(), f.name, null); yukle.value = null; };
}

/* ---------- FonRota eklentisiyle bağlantı ---------- */
const eklentiVar = () => !!document.documentElement.dataset.fonrotaEklenti;
// Geliştirici modunda kurulan eklenti kendiliğinden güncellenmez: kurulu sürüm sitedekinden eskiyse kullanıcıya söylenir
const surumKucuk = (a, b) => { const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); } return false; };
async function eklentiSonSurum() { try { return (await (await fetch("assets/eklenti-surum.json?v=" + surum(), { cache: "no-store" })).json()).surum; } catch { return null; } }
async function eklentiGuncellemeUyarisi(page) {
  const kurulu = document.documentElement.dataset.fonrotaEklenti; if (!kurulu) return;
  const son = await eklentiSonSurum(); if (!son || !surumKucuk(kurulu, son)) return;
  if (page !== "eklenti" && D.LS.get("ekl-guncel-kapat") === son) return;
  const top = document.getElementById("top"); if (!top || document.getElementById("ekl-guncel")) return;
  top.insertAdjacentHTML("afterend", `<div class="ekl-guncel" id="ekl-guncel" role="status"><div class="wrap"><span>🧩 FonRota eklentinizin yeni sürümü var (<b>${esc(kurulu)}</b> → <b>${esc(son)}</b>). Yeni sürüm formları daha doğru dolduruyor.</span>
    <a class="btn sm seal" ${link("eklenti")} data-q="guncelle" onclick="setTimeout(()=>document.getElementById('guncelle')?.scrollIntoView({behavior:'smooth'}),300)">Nasıl güncellenir?</a>${page !== "eklenti" ? `<button type="button" class="ekl-guncel-x" aria-label="Kapat">×</button>` : ""}</div></div>`);
  const x = document.querySelector(".ekl-guncel-x"); if (x) x.onclick = () => { D.LS.set("ekl-guncel-kapat", son); document.getElementById("ekl-guncel").remove(); };
}

/* İndirme sonrası kurulum rehberi: indirilen dosyayı gösteren ok + 5 adımlık pencere */
function kurulumRehberi() {
  const edge = /Edg\//.test(navigator.userAgent), adres = edge ? "edge://extensions" : "chrome://extensions";
  const A = [
    { b: "İndirilen dosyayı açın", m: `Tarayıcının sağ üstündeki indirilenler simgesine (⬇) tıklayıp <b>fonrota-eklenti.zip</b> dosyasını açın. Windows’ta dosyaya sağ tıklayıp <b>Tümünü ayıkla</b>’yı seçin, Mac’te çift tıklayın; <b>fonrota-eklenti</b> klasörü çıkar.`,
      g: `<div class="kr-g kr-dosya"><span>📦 fonrota-eklenti.zip</span><i>→</i><span>📁 fonrota-eklenti</span></div>` },
    { b: "Uzantılar sayfasını açın", m: `Yeni bir sekme açın, aşağıdaki adresi adres çubuğuna yapıştırıp Enter’a basın. Tarayıcılar bu adrese bağlantıyla gitmeye izin vermediği için adresi kopyalamanız gerekiyor.`,
      g: `<div class="kr-g kr-adres"><code>${adres}</code><button type="button" class="btn sm seal" data-kr-kopyala>Adresi kopyala</button></div>` },
    { b: "Geliştirici modunu açın", m: edge ? `Uzantılar sayfasının sol alt kısmındaki <b>Geliştirici modu</b> düğmesini açın.` : `Uzantılar sayfasının sağ üstündeki <b>Geliştirici modu</b> düğmesini açın.`,
      g: `<div class="kr-g kr-mod"><span>Geliştirici modu</span><i class="kr-anahtar"></i></div>` },
    { b: "Klasörü yükleyin", m: `<b>Paketlenmemiş öğe yükle</b> düğmesine basın ve 1. adımda açtığınız <b>fonrota-eklenti</b> klasörünü seçin. FonRota eklentisi listede görünür.`,
      g: `<div class="kr-g kr-yukle"><span class="kr-dug">Paketlenmemiş öğe yükle</span><span>📁 fonrota-eklenti</span></div>` },
    { b: "Bitti", m: `Adres çubuğunun yanındaki yapboz simgesinden FonRota’yı sabitleyin, sonra bu sayfayı yenileyin. Eklenti kuruluysa sayfada “Eklenti bu tarayıcıda kurulu” yazar.`,
      g: `<div class="kr-g kr-bitti"><span>🧩</span><b>FonRota</b><em>✓ kurulu</em></div>` }
  ];
  let i = 0;
  // Tarayıcının indirilenler simgesini gösteren ok (sağ üst, sayfanın hemen dışı)
  if (!window.matchMedia("(max-width: 700px)").matches && !$("#kr-ok")) {
    const ok = Object.assign(document.createElement("div"), { id: "kr-ok", className: "kr-ok", innerHTML: `<span class="kr-ok-ok" aria-hidden="true">⬆</span><span>İndirdiğiniz dosya burada: tarayıcının sağ üstündeki <b>⬇</b> simgesine tıklayıp açın.</span><button type="button" aria-label="Kapat">×</button>` });
    document.body.append(ok);
    const kaldir = () => { if (!ok.parentNode) return; ok.classList.add("kr-git"); setTimeout(() => { if (ok.parentNode) ok.parentNode.removeChild(ok); }, 260); };
    $("button", ok).onclick = kaldir; setTimeout(kaldir, 30000);
  }
  let dl = $("#kr-dlg");
  // Kapanış da yumuşak: önce soluklaşır, sonra kapanır (çarpı, Esc ve dışarı tıklama)
  const kapat = () => { if (!dl.open || dl.classList.contains("kr-kapan")) return; dl.classList.add("kr-kapan"); setTimeout(() => { dl.classList.remove("kr-kapan"); dl.close(); }, 220); };
  if (!dl) { dl = Object.assign(document.createElement("dialog"), { id: "kr-dlg" }); document.body.append(dl); }
  dl.onclick = e => { if (e.target === dl) kapat(); };
  dl.oncancel = e => { e.preventDefault(); kapat(); };
  const ciz = () => {
    const a = A[i];
    dl.innerHTML = `<div class="kr-ic"><button type="button" class="g-kapat" aria-label="Kapat">×</button>
      <p class="kr-ust">Kurulumun kalanı · Adım ${i + 1} / ${A.length}</p>
      <div class="kr-nokta" aria-hidden="true">${A.map((_, j) => `<i class="${j <= i ? "on" : ""}"></i>`).join("")}</div>
      <h2>${a.b}</h2>${a.g}<p>${a.m}</p>
      <div class="actions">${i ? `<button type="button" class="btn ghost" data-kr="-1">Geri</button>` : ""}${i < A.length - 1 ? `<button type="button" class="btn seal" data-kr="1">Sonraki adım</button>` : `<button type="button" class="btn seal" data-kr-yenile>Sayfayı yenile</button><a class="btn ghost" href="deneme-formu.html" target="_blank" rel="noopener">Deneme formunu aç</a>`}</div></div>`;
    $(".g-kapat", dl).onclick = kapat;
    $$("[data-kr]", dl).forEach(b => b.onclick = () => { i = Math.max(0, Math.min(A.length - 1, i + +b.dataset.kr)); ciz(); });
    const y = $("[data-kr-yenile]", dl); if (y) y.onclick = () => location.reload();
    const k = $("[data-kr-kopyala]", dl);
    if (k) k.onclick = () => navigator.clipboard.writeText(adres).then(() => { k.textContent = "Kopyalandı ✓"; }, () => { const r = document.createRange(); r.selectNodeContents($("code", dl)); getSelection().removeAllRanges(); getSelection().addRange(r); });
  };
  ciz(); if (!dl.open) dl.showModal();
}
document.addEventListener("click", e => {
  if (e.target.closest('a[href$="fonrota-eklenti.zip"]')) setTimeout(kurulumRehberi, 400);
  if (e.target.closest("[data-kurulum-rehberi]")) { e.preventDefault(); kurulumRehberi(); }
});
// Eklenti kuruluysa kurumun sayfasını açtırır ve form kendiliğinden dolar. Profil siteden gönderilir (eklentide ayrıca giriş gerekmez).
function eklentiyleAc(url, profil, ad) {
  return new Promise(res => {
    const dinle = e => { if (e.source === window && e.data && e.data.kaynak === "fonrota-eklenti") { removeEventListener("message", dinle); clearTimeout(z); res(e.data); } };
    const z = setTimeout(() => { removeEventListener("message", dinle); res({ tamam: false, hata: "Eklenti yanıt vermedi." }); }, 4000);
    addEventListener("message", dinle);
    postMessage({ kaynak: "fonrota-site", tip: "ac", url, profil, ad }, location.origin);
  });
}

// Sitede hangi hesap açıksa eklenti de onun bilgilerini kullansın: her sayfa açılışında güncel profil (ya da çıkış) bildirilir.
// Eklenti kurulu değilse mesajı dinleyen olmaz, bir şey olmaz.
const gecerliEposta = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim());
async function eklentiyeHesabiBildir() {
  try {
    const u = await Store.user();
    if (!u) return postMessage({ kaynak: "fonrota-site", tip: "cikis" }, location.origin);
    const p = { ...((await Store.profile()) || {}) }; delete p.sartlar;
    if (!gecerliEposta(p.eposta)) p.eposta = u.email;
    if (!p.yetkili && u.ad) p.yetkili = u.ad;
    postMessage({ kaynak: "fonrota-site", tip: "profil", hesap: u.email, profil: p }, location.origin);
  } catch (e) { /* eklenti bildirimi sayfayı etkilemesin */ }
}

/* ---------- Eklenti sayfası ---------- */
/* ---------- Eklenti kurulum videosu: uygunluk testinden kurum formunun dolmasına kadar adım adım ---------- */
const kv = (on, x) => on ? x : "";
const KURULUM_SAHNE = [
  { cap: "Önce uygunluk testini yapın: çalıştığınız alanı ve işletmenizin büyüklüğünü seçin.", html: `<div class="kv-no">Adım 1</div><div class="t1">Uygunluk testine girin</div>
      <div class="kv-pen"><div class="kv-adres">fonrota · Uygunluk testi</div><div class="kv-ic"><b class="kv-s">Hangi alanda çalışıyorsunuz?</b>
      <div class="kv-sec"><i data-a="1">🏭 İmalat</i><i>🌾 Tarım</i><i>💻 Yazılım</i></div><b class="kv-s">Kaç kişi çalışıyor?</b><div class="kv-sec"><i>1–9 Kişi</i><i data-a="2.4">10–49 Kişi</i><i>50–249 Kişi</i></div></div></div>`,
    tick(e, t) { $$("[data-a]", e).forEach(x => x.classList.toggle("on", t > +x.dataset.a)); } },
  { cap: "Ücretsiz hesap açın ve firma bilgilerinizi girin; eklenti kurumların formlarını bu bilgilerle doldurur.", html: `<div class="kv-no">Adım 2</div><div class="t1">Hesap açın, firma bilgilerinizi girin</div>
      <div class="kv-pen"><div class="kv-adres">fonrota · Ücretsiz hesap aç</div><div class="kv-ic kv-form">${[["Firma unvanı", "Örnek Mobilya Ltd. Şti."], ["Vergi no", "1234567890"], ["İl", "Samsun"], ["Çalışan sayısı", "12"]].map(([a, v]) => `<div><span>${a}</span><b data-v="${v}"></b></div>`).join("")}</div></div>`,
    tick(e, t) { $$("[data-v]", e).forEach((b, i) => { const v = b.dataset.v, n = Math.max(0, Math.floor((t - .8 - i * 1.3) * 18)); b.textContent = v.slice(0, n); }); } },
  { cap: "Eklenti sayfasındaki düğmeyle fonrota-eklenti.zip dosyasını indirin, çift tıklayıp açın; fonrota-eklenti klasörü çıkar.", html: `<div class="kv-no">Adım 3</div><div class="t1">Eklentiyi indirin ve açın</div>
      <div class="kv-pen"><div class="kv-adres">fonrota · Eklenti</div><div class="kv-ic"><span class="kv-dug" data-a="1">⬇ Chrome ve Edge için indir</span>
      <div class="kv-indir" data-a="2"><span>📦 fonrota-eklenti.zip</span><em>✓ indirildi</em></div><div class="kv-indir" data-a="4"><span>📁 fonrota-eklenti</span><em>klasör açıldı</em></div></div></div>`,
    tick(e, t) { $$("[data-a]", e).forEach(x => x.classList.toggle("on", t > +x.dataset.a)); } },
  { cap: "Chrome’da adres çubuğuna chrome://extensions yazın (Edge’de edge://extensions).", html: `<div class="kv-no">Adım 4</div><div class="t1">Uzantılar sayfasını açın</div>
      <div class="kv-pen"><div class="kv-adres kv-yaz" data-v="chrome://extensions"></div><div class="kv-ic"><b class="kv-s">Uzantılar</b><p class="kv-acik">Tarayıcınıza kurulu uzantılar burada listelenir.</p></div></div>`,
    tick(e, t) { const y = $(".kv-yaz", e); y.textContent = "🔒 " + y.dataset.v.slice(0, Math.max(0, Math.floor((t - .6) * 9))); } },
  { cap: "Sağ üstteki “Geliştirici modu” düğmesini açın.", html: `<div class="kv-no">Adım 5</div><div class="t1">Geliştirici modunu açın</div>
      <div class="kv-pen"><div class="kv-adres">🔒 chrome://extensions</div><div class="kv-ic"><div class="kv-ust"><b class="kv-s">Uzantılar</b><span class="kv-anahtar" data-a="1.6"><i></i> Geliştirici modu</span></div>
      <div class="kv-araclar" data-a="2.4"><span>Paketlenmemiş öğe yükle</span><span>Paketle</span><span>Güncelle</span></div></div></div>`,
    tick(e, t) { $$("[data-a]", e).forEach(x => x.classList.toggle("on", t > +x.dataset.a)); } },
  { cap: "“Paketlenmemiş öğe yükle”ye basın ve açtığınız fonrota-eklenti klasörünü seçin.", html: `<div class="kv-no">Adım 6</div><div class="t1">Klasörü yükleyin</div>
      <div class="kv-pen"><div class="kv-adres">🔒 chrome://extensions</div><div class="kv-ic"><div class="kv-araclar on"><span class="kv-bas" data-a="1">Paketlenmemiş öğe yükle</span><span>Paketle</span></div>
      <div class="kv-indir" data-a="2.2"><span>📁 fonrota-eklenti</span><em>Seç</em></div><div class="kv-uzanti" data-a="3.6"><b>FonRota</b><span>Başvuru formlarını otomatik doldurur · 1.5</span><i></i></div></div></div>`,
    tick(e, t) { $$("[data-a]", e).forEach(x => x.classList.toggle("on", t > +x.dataset.a)); } },
  { cap: "Adres çubuğunun yanındaki yapboz simgesinden FonRota’yı sabitleyin; altın halkalı simge görünür.", html: `<div class="kv-no">Adım 7</div><div class="t1">Simgeyi sabitleyin</div>
      <div class="kv-pen"><div class="kv-adres kv-arac"><span>🔒 ornek-basvuru-sitesi.com</span><span class="kv-simge" data-a="3"></span><span class="kv-yapboz">🧩</span></div>
      <div class="kv-ic"><div class="kv-menu" data-a="1"><span>FonRota</span><em class="kv-pin" data-a="2.2">📌</em></div></div></div>`,
    tick(e, t) { $$("[data-a]", e).forEach(x => x.classList.toggle("on", t > +x.dataset.a)); } },
  { cap: "FonRota’da bir desteğin başvuru sayfasından kurumun sitesini açın: form kendiliğinden dolar, siz kontrol edip gönderirsiniz.", html: `<div class="kv-no">Adım 8</div><div class="t1">Kurumun formu kendiliğinden dolsun</div>
      <div class="kv-pen"><div class="kv-adres kv-arac"><span>🔒 ornek-basvuru-sitesi.com/basvuru</span><span class="kv-rozet" data-a="4">✓ 5 alan dolduruldu</span><span class="kv-simge on"></span></div><div class="kv-ic kv-form">${[["Firma unvanı", "Örnek Mobilya Ltd. Şti."], ["Vergi numarası", "1234567890"], ["E-posta", "info@ornekmobilya.com"], ["İl", "Samsun"], ["Çalışan sayısı", "12"]].map(([a, v]) => `<div><span>${a}</span><b data-v="${v}"></b></div>`).join("")}</div></div>`,
    tick(e, t) { $$(".kv-form [data-v]", e).forEach((b, i) => { b.textContent = t > 1 + i * .55 ? b.dataset.v : ""; b.classList.toggle("dolu", t > 1 + i * .55); }); $$("[data-a]", e).forEach(x => x.classList.toggle("on", t > +x.dataset.a)); } }
];

P.eklenti = async () => {
  // Kurulumun altında kısa "Kurduktan sonra" satırı: hesap / firma bilgisi durumu ve deneme formu
  const kutu = $("#eklenti-adimlar");
  try { const ha = $("#hesap-adim"); if (ha && await Store.user()) { ha.classList.add("tamam"); ha.querySelector(".ey-no").textContent = "✓"; ha.querySelector("p").textContent = "Hesabınız açık; eklenti bilgilerinizi buradan alır."; ha.querySelector(".ekl-dugmeler").remove(); } } catch { /* giriş kütüphanesi yok */ }
  if (kutu) {
    const u = await Store.user(), pr = u ? (await Store.profile() || {}) : null, dl = pr ? D.profilDoluluk(pr) : null;
    const durum = !u ? "Kurduysanız eklentiye FonRota hesabınızla giriş yapın; deneme formunda nasıl dolduğunu görebilirsiniz."
      : dl && dl.yuzde === 100 ? "Firma bilgileriniz eksiksiz; formlar eksiksiz dolacak."
      : `Profiliniz %${dl ? dl.yuzde : 0} dolu. Eksik alanlar kurumun formunda boş kalır${dl && dl.eksik.length ? ": " + esc(dl.eksik.slice(0, 5).join(", ")) + (dl.eksik.length > 5 ? "…" : "") : ""}.`;
    const dugme = !u ? "" : dl && dl.yuzde === 100 ? "" : `<a class="btn sm seal" ${link("hesap", "sekme=profil")}>Bilgilerimi tamamla</a>`;
    kutu.innerHTML = `<p class="kur-tarayici"><b>Kurduktan sonra</b></p><p>${durum}</p><p class="ekl-sonra-dug">${dugme} <a class="btn sm ghost" href="deneme-formu.html" target="_blank" rel="noopener" id="dene">Deneme formunda deneyin</a></p>`;
  }
  const ua = navigator.userAgent, chromium = /Chrome\/|Edg\//.test(ua) && !/Mobile/.test(ua), telefon = /iPhone|iPad|Android|Mobile/.test(ua);
  $("#eklenti-not").textContent = eklentiVar() ? `✓ Eklenti bu tarayıcıda kurulu (sürüm ${document.documentElement.dataset.fonrotaEklenti}).` : telefon ? "Eklenti bilgisayardaki Chrome, Edge ve Firefox için. Bu sayfayı bilgisayarınızda açın." : /Firefox\//.test(ua) ? "Firefox’ta Firefox’a ekle düğmesine basın; Firefox kurulum iznini sorar, onaylayın." : !chromium ? "Bu tarayıcı eklentiyi desteklemiyor; Chrome, Edge veya Firefox ile açın." : "Ücretsiz · Mağaza gerektirmez";
  eklentiSonSurum().then(son => { const n = $("#eklenti-not"); if (!son || !n) return; if (!eklentiVar()) n.textContent = `Sürüm ${son} · ` + n.textContent; });
  const dene = $("#dene");
  if (dene) dene.onclick = async e => {
    if (!eklentiVar()) return;  // eklenti yoksa bağlantı deneme formunu normal açar
    e.preventDefault(); const p = await Store.profile();
    if (!p || !p.olcek) { toast("Önce uygunluk testini yapın ya da giriş yapın; form bu bilgilerle dolacak."); return; }
    const apps = await Store.list("apps").catch(() => []);
    const son = apps.find(a => a.values && ANLATIM.some(k => a.values[k]));
    const ek = son ? son.values : anlatimTaslak({ ad: "Örnek Destek Programı", amac: p.amaclar || [], alanlar: [] }, p);
    const proje = Object.fromEntries(["projeAdi", "projeOzeti", ...ANLATIM].filter(k => ek[k]).map(k => [k, ek[k]]));
    const r = await eklentiyleAc(D.siteUrl("deneme-formu.html"), { ...p, ...proje }, "Deneme formu");
    if (!r.tamam) { toast(r.hata || "Eklenti açamadı."); open(dene.href, "_blank"); }
  };
};

// Kurulum videosu hesap bilgisini beklemeden başlar (giriş yapılmışken sunucu yavaş kalsa da boş görünmez)
P.eklenti.erken = () => { const kvEl = $("#kurulum-video"); if (kvEl && !kvEl.dataset.basladi) { kvEl.dataset.basladi = 1; player(kvEl, { autoplay: true, dongu: true, sahneler: KURULUM_SAHNE, sure: 7 }); } };

P.rapor = async () => {
  const p = await Store.profile(); const d = await D.data();
  if (!p || !p.olcek) { go("bul"); return; }
  let ids = D.LS.get("secim", []);
  if (!ids.length) ids = d.destekler.map(x => ({ x, c: D.check(x, p) })).filter(({ x, c }) => c.level === "ok" && (!(p.amaclar || []).length || (x.amac || []).some(a => p.amaclar.includes(a))) && sartDurum(x) !== "hayir")
    .sort((a, b) => b.c.score - a.c.score);
  if (ids.length && typeof ids[0] === "object") ids = cesitlendir(ids).slice(0, 8).map(r => r.x.id);
  const list = ids.map(id => d.destekler.find(x => x.id === id)).filter(Boolean).map(x => ({ x, c: D.check(x, p) }));
  const belgeler = [...new Set(list.flatMap(r => r.x.belgeler || []))];
  const sirali = [...list].sort((a, b) => sonTarih(a.x).localeCompare(sonTarih(b.x)) || b.c.score - a.c.score);
  const sz = D.classify(num(p.calisan), num(p.ciro), num(p.bilanco));
  const profKV = [["Firma", p.firmaUnvani], ["İş tanımı", p.isTanimi], ["Sektör", (p.sektorler || []).map(s => SEKTOR[s]).join(", ")], ["İl", p.il], ["Kuruluş yılı", p.kurulusYili], ["Çalışan sayısı", p.calisan || ARALIK_AD[p.calisanAralik] || ""], ["Yıllık net satış", p.ciro ? tl(num(p.ciro)) : ARALIK_AD[p.ciroAralik] || ""], ["İhtiyaçlar", (p.amaclar || []).map(a => AMAC[a]).join(", ")]];
  let giris = "";
  const render = () => {
    $("#rapor").innerHTML = `<div class="report">
      <h1>Başvuru özet raporu</h1><p class="muted">${p.firmaUnvani ? esc(p.firmaUnvani) + " · " : ""}Hazırlanma tarihi: ${D.today()}</p>
      ${giris ? `<p style="font-size:17px">${esc(giris)}</p>` : ""}
      <h2>1. İşletme profili</h2><dl class="facts">${profKV.filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <h2>2. Ölçek değerlendirmesi</h2><p><strong>${esc(OLCEK[p.olcek])}.</strong> ${esc(sz?.neden || "")} (KOBİ Yönetmeliği, 7 Ağustos 2025 değişikliği)</p>
      <h2>3. Önerilen destekler (${list.length})</h2>
      <ul class="list">${list.map(r => itemRow(r.x, r.c)).join("")}</ul>
      <h2>4. Başvuru yol haritası</h2><div class="timeline">${sirali.map((r, i) => `<div><strong>${i + 1}. ${esc(r.x.ad)}</strong><br><span class="small muted">${tarihli(r.x) ? "Son başvuru " + new Date(r.x.son_basvuru).toLocaleDateString("tr-TR") : "Çağrıya bağlı / sürekli"} · ${({ pdf: "form doldurulur", online: "online başvuru", bilgi: "bilgi raporu" })[r.x.basvuru.yontem]}</span></div>`).join("")}</div>
      <h2>5. Hazırlanması gereken belgeler</h2><ul>${belgeler.map(b => `<li>${esc(b)}</li>`).join("")}</ul>
      <p class="small muted" style="margin-top:20px">Bu rapor bilgilendirme amaçlıdır; tutar, oran ve tarihleri kurumların resmi sayfalarından doğrulayın.</p></div>`;
  };
  render();
  if (await D.aiAvailable()) { $("#ai-giris").hidden = false; $("#ai-giris").onclick = async () => { const b = $("#ai-giris"); b.disabled = true; b.textContent = "Yazılıyor…"; try { giris = await D.ai("rapor_giris", { profil: { olcek: p.olcekAdi, sektorler: p.sektorler, il: p.il, isTanimi: p.isTanimi }, destekler: list.map(r => r.x.ad) }) || ""; render(); b.hidden = true; } catch { toast("Yapay zekâ şu an yanıt vermedi."); b.disabled = false; b.textContent = "Yapay zekâ giriş paragrafı yazsın"; } }; }
  $("#pdf").onclick = async () => {
    const b = $("#pdf"); b.disabled = true; b.textContent = "Hazırlanıyor…";
    try {
      const { PDFDocument } = await D.pdfLibs(); const doc = await PDFDocument.create(); const f = await D.fonts(doc); doc.setTitle("Başvuru özet raporu");
      await D.writePdf(doc, f, [
        { h1: "Başvuru özet raporu" }, { small: `${p.firmaUnvani ? p.firmaUnvani + " · " : ""}Hazırlanma tarihi: ${D.today()}` }, ...(giris ? [{ p: giris }] : []),
        { h2: "1. İşletme profili" }, { kv: profKV.filter(([, v]) => v) },
        { h2: "2. Ölçek değerlendirmesi" }, { p: `${OLCEK[p.olcek]}. ${sz?.neden || ""} (KOBİ Yönetmeliği, 7 Ağustos 2025 değişikliği)` },
        { h2: `3. Önerilen destekler (${list.length})` }, ...list.flatMap(r => [{ p: `${r.x.ad} – ${r.x.kurum}` }, { small: `${turMetni(r.x)}${limitMetni(r.x, true) ? ", üst limit " + limitMetni(r.x, true) : ""}${r.x.destek_orani ? ", destek oranı %" + r.x.destek_orani : ""}. ${r.x.ozet}` }]),
        { h2: "4. Başvuru yol haritası" }, { ol: sirali.map(r => `${r.x.ad} (${tarihli(r.x) ? "son başvuru " + new Date(r.x.son_basvuru).toLocaleDateString("tr-TR") : "çağrıya bağlı / sürekli"})`) },
        { h2: "5. Hazırlanması gereken belgeler" }, { ul: belgeler },
        { small: "Bu rapor bilgilendirme amaçlıdır; tutar, oran ve tarihleri kurumların resmi sayfalarından doğrulayın." }
      ], "Başvuru özet raporu");
      await D.saveFile("basvuru-ozet-raporu.pdf", await doc.save());
    } catch { toast("Rapor oluşturulamadı. Tekrar deneyin."); }
    b.disabled = false; b.textContent = "PDF olarak indir";
  };
};

/* ---------- Hesap: giriş, kayıt, profil, başvurular, bildirimler ---------- */
/* Hesabım özet panosu: mevcut özellikleri (uygun destekler, yaklaşan tarihler, başvuru takibi, bildirimler, profil, rapor, karşılaştırma) tek bakışta gösterir */
function ozetPanoHTML(d, p, apps, unread) {
  const testVar = !!(p && (p.olcek || (p.sektorler || []).length));
  const hedef = x => !(p.amaclar || []).length || (x.amac || []).some(a => p.amaclar.includes(a));
  const uygun = testVar ? d.destekler.filter(x => ["ok", "kontrol", "mid"].includes(D.check(x, p).level) && hedef(x)) : [];
  const takip = new Set(apps.map(a => a.id));
  const yakin = d.destekler.filter(x => tarihli(x) && D.daysLeft(x.son_basvuru) >= 0 && D.daysLeft(x.son_basvuru) <= 30 && (takip.has(x.id) || uygun.includes(x)))
    .sort((a, b) => a.son_basvuru.localeCompare(b.son_basvuru));
  const say = {}; apps.forEach(a => { const k = DURUMLAR[durumSira(a.durum)]; say[k] = (say[k] || 0) + 1; });
  const durumMetni = DURUMLAR.filter(k => say[k]).map(k => `${say[k]} ${k.toLocaleLowerCase("tr")}`).join(" · ");
  const dl = D.profilDoluluk(p || {});
  const secim = D.LS.get("secim", []), kars = D.LS.get("kars", []);
  const kutu = (sayi, baslik, alt, href) => `<a class="pano-kutu" ${href}><b>${sayi}</b><span>${baslik}</span><small>${alt}</small></a>`;
  const gun = yakin.length ? D.daysLeft(yakin[0].son_basvuru) : null;
  return `<section class="pano" aria-label="Özet">
    <div class="pano-kutular">
      ${testVar ? kutu(uygun.length, "size uygun olabilir", "Destek listenizi görün →", link("sonuclar"))
                : kutu("—", "uygun destek", "Uygunluk testini yapın →", link("bul"))}
      ${kutu(yakin.length, "30 gün içinde kapanıyor", yakin.length ? `En yakını ${gun === 0 ? "bugün" : gun + " gün sonra"}: ${esc(yakin[0].ad.length > 40 ? yakin[0].ad.slice(0, 39) + "…" : yakin[0].ad)}` : "Yakın tarihli son başvuru yok", link("hesap", "sekme=basvurular"))}
      ${kutu(apps.length, "başvuru takipte", apps.length ? esc(durumMetni) : "Bir desteği takibe alın →", link("hesap", "sekme=basvurular"))}
      ${kutu(unread, "okunmamış bildirim", "Yeni destek ve son tarih uyarıları", link("hesap", "sekme=bildirimler"))}
      ${kutu("%" + dl.yuzde, "profil dolu", dl.eksik.length ? "Eksikleri tamamlayın; formlar daha çok dolar" : "Formlar için hazır", link("hesap", "sekme=profil"))}
    </div>
    <div class="pano-araclar">
      <a class="btn sm ghost" ${link("rapor")}>Özet raporu indir (PDF)${secim.length ? ` · ${secim.length} destek` : ""}</a>
      <a class="btn sm ghost" ${link("destekler")}>Destekleri karşılaştır${kars.length ? ` · ${kars.length} seçili` : ""}</a>
      ${eklentiVar() ? "" : `<a class="btn sm ghost" ${link("eklenti")}>Eklentiyi kur</a>`}
    </div>
  </section>`;
}
P.hesap = async () => {
  const u = await Store.user(); const box = $("#hesap"); const sekme = params().get("sekme");
  const sonraP = params().get("sonra"); if (sonraP && /^[a-z-]+$/.test(sonraP)) D.LS.set("geri", sonraP);
  const eklentiIcin = D.LS.get("geri") === "eklenti";
  const sonra = varsayilan => { const g = D.LS.get("geri"); D.LS.del("geri"); go(g || varsayilan); };
  if (u && D.LS.get("geri")) { sonra("hesap"); return; }  // e-posta onay bağlantısından dönüş
  // Şifre sıfırlama: e-postadaki bağlantı oturumu açar ve buraya döner
  if (sekme === "yeni-sifre") {
    if (!u) { box.innerHTML = `<div class="narrow" style="margin-top:26px"><h1>Bağlantının süresi dolmuş</h1><p>Şifre sıfırlama bağlantısı geçersiz ya da süresi dolmuş. Yeni bir bağlantı isteyin.</p><a class="btn seal" ${link("hesap", "sekme=sifre")}>Yeni bağlantı iste</a></div>`; return; }
    box.innerHTML = `<form id="yeni-sifre" class="narrow" style="margin-top:26px" novalidate><h1>Yeni şifrenizi belirleyin</h1>
      <label class="field" for="pw1"><span>Yeni şifre</span><input class="input" id="pw1" type="password" autocomplete="new-password" minlength="6" required><small>En az 6 karakter.</small></label>
      <label class="field" for="pw2"><span>Yeni şifre (tekrar)</span><input class="input" id="pw2" type="password" autocomplete="new-password" minlength="6" required></label>
      <p id="err" class="missing" role="alert"></p><button class="btn seal" type="submit">Şifremi değiştir</button></form>`;
    $("#yeni-sifre").onsubmit = async e => {
      e.preventDefault(); const a = $("#pw1").value, b = $("#pw2").value;
      if (a.length < 6) { $("#err").textContent = "Şifre en az 6 karakter olmalı."; return; }
      if (a !== b) { $("#err").textContent = "İki şifre aynı değil."; return; }
      try { await Store.sifreDegistir(a); toast("Şifreniz değiştirildi."); go("hesap"); } catch (err) { $("#err").textContent = err.message; }
    };
    return;
  }
  if (!u && sekme === "sifre") {
    box.innerHTML = `<form id="sifre-iste" class="narrow" style="margin-top:26px" novalidate><h1>Şifrenizi mi unuttunuz?</h1>
      <p class="muted">Hesabınızın e-posta adresini yazın; şifrenizi yenilemeniz için bir bağlantı gönderelim.</p>
      <label class="field" for="email"><span>E-posta</span><input class="input" id="email" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
      <p id="err" class="missing" role="alert"></p><button class="btn seal" type="submit">Bağlantı gönder</button>
      <p class="small" style="margin-top:14px"><a ${link("hesap", "sekme=giris")}>Girişe dön</a></p></form>`;
    $("#sifre-iste").onsubmit = async e => {
      e.preventDefault(); const em = $("#email").value.trim(); $("#err").textContent = "";
      if (!/^\S+@\S+\.\S+$/.test(em)) { $("#err").textContent = "Geçerli bir e-posta adresi yazın."; return; }
      try { await Store.sifreSifirla(em); box.innerHTML = `<div class="narrow" style="margin-top:26px"><h1>E-postanızı kontrol edin</h1><p><b>${esc(em)}</b> adresine kayıtlı bir hesap varsa şifre yenileme bağlantısı gönderdik. Gelen kutunuzda göremezseniz istenmeyen e-postalar klasörüne bakın.</p><a class="btn ghost" ${link("hesap", "sekme=giris")}>Girişe dön</a></div>`; }
      catch (err) { $("#err").textContent = err.message; }
    };
    return;
  }
  if (!u) {
    const kayit = sekme === "kayit"; const draft = { ...(await Store.profile() || {}), ...D.LS.get("draft", {}) };
    const kayitAlan = ["firmaUnvani", "vkn", "vergiDairesi", "sirketTuru", "kurulusYili", "naceKodu", "calisan", "ciro", "yetkili", "telefon", "il", "adres"];
    box.innerHTML = `<div class="giris-kart${kayit ? " genis" : ""}"><h1>${kayit ? "Ücretsiz hesap açın" : "Giriş yapın"}</h1><p class="muted giris-alt">${kayit ? "Sonuçlarınız kaydedilir; başvuru formları firma bilgilerinizle dolar." : "Kayıtlı sonuçlarınıza, başvuru hazırlıklarınıza ve eklentiye ulaşın."}</p>
      <div class="tabs"><a ${link("hesap", "sekme=giris")} aria-current="${!kayit}">Giriş yap</a><a ${link("hesap", "sekme=kayit")} aria-current="${kayit}">Ücretsiz hesap aç</a></div>
      ${Store.demo ? `<p class="small muted">Demo modu: hesap bu tarayıcıda saklanır. Supabase bağlandığında gerçek hesaplara geçer.</p>` : ""}
      ${eklentiIcin ? `<div class="eklenti-bant narrow"><b>🧩 Eklenti için 1. adım: ${kayit ? "ücretsiz hesap açın" : "giriş yapın"}</b><span>Eklenti, kurumların başvuru formlarını hesabınızdaki firma bilgileriyle doldurur. ${kayit ? "Aşağıdaki firma bilgilerini ne kadar eksiksiz girerseniz formlar o kadar dolu gelir." : ""} Ardından sizi kurulum adımlarına götüreceğiz.</span></div>` : ""}
      <form id="auth" class="narrow" novalidate>
        ${kayit ? `<label class="field" for="ad"><span>Adınız soyadınız</span><input class="input" id="ad" name="ad" autocomplete="name" required value="${esc(draft.yetkili)}"></label>` : ""}
        <label class="field" for="email"><span>E-posta</span><input class="input" id="email" name="email" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
        <label class="field" for="pw"><span>Şifre</span><input class="input" id="pw" name="password" type="password" autocomplete="${kayit ? "new-password" : "current-password"}" minlength="6" required>${kayit ? "<small>En az 6 karakter.</small>" : ""}</label>
        ${kayit && draft.olcek ? `<div class="test-aktar">✓ <span>Uygunluk testinde girdiğiniz bilgiler (alan, ölçek${draft.il ? ", il" : ""}, iş tanımı ve şart cevapları) hesabınıza otomatik kaydedilecek; testi yeniden yapmanız gerekmez.</span></div>` : ""}
        ${kayit ? `<h2 style="margin-top:28px">Firma bilgileriniz</h2><p class="muted small">${eklentiIcin ? "<b>Eklentinin formları eksiksiz doldurması için bu bilgileri girin.</b> " : ""}Başvuru formlarınız bu bilgilerle otomatik dolar. Hepsi isteğe bağlıdır, sonra da değiştirebilirsiniz.</p><div class="row">${kayitAlan.map(k => fieldHTML(k, draft[k], { pre: "k-" })).join("")}</div>
          <label class="check"><input type="checkbox" id="bAnlik" checked> Bana uygun yeni destek çıkınca anlık bildirim gönder</label>
          <label class="check"><input type="checkbox" id="bEposta" checked> E-posta ile de haber ver</label>
          <div class="onay-kutu"><label class="check"><input type="checkbox" id="kvkk-onay"> <span><a ${link("gizlilik")} target="_blank" rel="noopener">KVKK aydınlatma metnini</a> okudum; bilgilerimin bu metinde belirtilen amaçlarla işlenmesine ve yurt dışında bulunan hizmet sağlayıcılara (Supabase, Resend) aktarılmasına açık rıza veriyorum.</span></label></div>` : `<a class="sifre-unut" ${link("hesap", "sekme=sifre")}>Şifremi unuttum</a>`}
        <p id="err" class="missing" role="alert"></p>
        <button class="btn seal" type="submit">${kayit ? "Hesabımı oluştur" : "Giriş yap"}</button>
      </form></div>`;
    $("#auth").onsubmit = async e => {
      e.preventDefault(); const v = formValues(e.target); $("#err").textContent = "";
      if (!/^\S+@\S+\.\S+$/.test(v.email)) { $("#err").textContent = "Geçerli bir e-posta adresi yazın."; return; }
      if ((v.password || "").length < 6) { $("#err").textContent = "Şifre en az 6 karakter olmalı."; return; }
      if (kayit && !$("#kvkk-onay").checked) { $("#err").textContent = "Hesap açmak için KVKK aydınlatma metnini onaylayın."; $("#kvkk-onay").focus(); return; }
      try {
        if (kayit) {
          const prof = { ...draft, ...Object.fromEntries(kayitAlan.map(k => [k, v[k] || ""])), eposta: v.email, yetkili: v.yetkili || v.ad, bildirimAnlik: $("#bAnlik").checked, bildirimEposta: $("#bEposta").checked };
          const r = await Store.signUp({ email: v.email, password: v.password, ad: v.ad, profil: prof });
          if (r && r.onayGerekli) { box.innerHTML = `<div class="narrow" style="margin-top:26px"><h1>E-postanızı kontrol edin</h1><p>Hesabınız oluşturuldu. <b>${esc(v.email)}</b> adresine bir onay bağlantısı gönderdik. Bağlantıya tıkladıktan sonra giriş yapabilirsiniz.</p><a class="btn seal" ${link("hesap", "sekme=giris")}>Giriş sayfasına git</a></div>`; return; }
          if (prof.bildirimAnlik) await D.enablePush();
          toast("Hesabınız oluşturuldu."); sonra(prof.olcek || prof.sektorler ? "sonuclar" : "bul");
        } else { await Store.signIn(v); toast("Hoş geldiniz."); sonra("hesap"); }
      } catch (err) { $("#err").textContent = err.message || "Bir şey ters gitti. Tekrar deneyin."; }
    };
    return;
  }
  const admin = u.rol === "admin";
  const s = ["profil", "basvurular", "bildirimler", ...(admin ? ["yonetim"] : [])].includes(sekme) ? sekme : "profil";
  const p = await Store.profile() || {}; const d = await D.data();
  const notifs = await Store.list("notifs"); const unread = notifs.filter(n => !n.read).length;
  const tumApps = await Store.list("apps");
  box.innerHTML = `<h1 style="margin-top:26px">Merhaba ${esc(u.ad || "")}</h1>
    ${ozetPanoHTML(d, p, tumApps, unread)}
    <div class="tabs"><a ${link("hesap", "sekme=profil")} aria-current="${s === "profil"}">Firma profili</a><a ${link("hesap", "sekme=basvurular")} aria-current="${s === "basvurular"}">Başvurularım</a><a ${link("hesap", "sekme=bildirimler")} aria-current="${s === "bildirimler"}">Bildirimler${unread ? ` (${unread})` : ""}</a>${admin ? `<a ${link("hesap", "sekme=yonetim")} aria-current="${s === "yonetim"}">Yönetim</a>` : ""}</div><div id="tab"></div>`;
  const tab = $("#tab");
  if (s === "profil") {
    const alan = ["firmaUnvani", "vkn", "vergiDairesi", "sirketTuru", "kurulusYili", "naceKodu", "calisan", "ciro", "yetkili", "telefon", "eposta", "il", "adres"];
    const dl = D.profilDoluluk(p);
    tab.innerHTML = `<form id="pf" class="narrow"><div class="doluluk"><div class="dol-bar"><i style="width:${dl.yuzde}%"></i></div><span>Profiliniz %${dl.yuzde} dolu.${dl.eksik.length ? ` Eksik: ${esc(dl.eksik.join(", "))}. Eksik alanlar başvuru hazırlık formlarına boş geçer.` : " Tüm bilgiler tamam."}</span></div><p class="muted">Ölçeğiniz: <strong>${esc(OLCEK[p.olcek] || "henüz belirlenmedi")}</strong>. Sektör ve ihtiyaçlarınızı değiştirmek için <a ${link("bul")}>uygunluk testini</a> tekrar yapın.</p><div class="row">${alan.map(k => fieldHTML(k, p[k])).join("")}</div>
      <h2 class="profil-ek-baslik">Başvuru formlarında sık istenenler</h2><p class="small muted">VAP, TÜBİTAK, Ticaret Bakanlığı ve kalkınma ajansı formlarında sıkça istenen bilgiler. Girerseniz başvuru formları ve eklenti bunları da doldurur. Hepsi isteğe bağlıdır.</p>
      <div class="row">${["yetkiliUnvan", "sicilNo", "kep", "bilanco", "isletmeTuru", "cinsiyet", "uyruk", "egitim"].map(k => fieldHTML(k, p[k])).join("")}</div>
      <div class="profil-uzun">${fieldHTML("oncekiDestekler", p.oncekiDestekler)}</div>
      <div class="actions"><button class="btn seal" type="submit">Kaydet</button><button class="btn ghost" type="button" id="cikis">Çıkış yap</button></div>
      ${eklentiVar() ? "" : `<div class="eklenti-bant"><b>🧩 Bu bilgileri kurum formlarına kendiliğinden yazdırın</b><span>FonRota eklentisi, online başvuru formlarındaki unvan, vergi no, adres gibi alanları bu profilden doldurur. <a ${link("eklenti")}>Eklentiyi kurun →</a></span></div>`}</form>`;
    $("#pf").onsubmit = async e => { e.preventDefault(); await Store.saveProfile(formValues(e.target)); toast("Profilin kaydedildi."); };
    $("#cikis").onclick = async () => { await Store.signOut(); go("index"); };
  }
  if (s === "basvurular") {
    const apps = await Store.list("apps");
    const kutu = yaklasanHTML(d, p, apps);
    tab.innerHTML = kutu + (apps.length ? `<p class="muted small">Her başvurunun adımlarını işaretleyin; ilerlemeniz hesabınızda saklanır.</p><div class="takip">${apps.map(a => { const x = d.destekler.find(z => z.id === a.id); return x ? takipHTML(x, a, p) : ""; }).join("")}</div>`
      : `<div class="empty"><p>Henüz bir başvuru hazırlamadınız.</p><a class="btn seal" ${link("sonuclar")}>Uygun desteklerime bak</a></div>`);
    takipBagla(tab, d, apps);
    $$("[data-takvim]", tab).forEach(b => b.onclick = () => { const x = d.destekler.find(z => z.id === b.dataset.takvim); D.indir(`${x.id}-son-basvuru.ics`, D.icsDosya(x, D.siteUrl("destek.html?id=" + encodeURIComponent(x.id))), "text/calendar"); toast("Takvim dosyası indirildi; açınca takviminize eklenir."); });
  }
  if (s === "yonetim" && admin) {
    const L = d.destekler, say = f => L.filter(f).length;
    const kurum = {}; L.forEach(x => kurum[x.kurum] = (kurum[x.kurum] || 0) + 1);
    const hesaplar = Object.entries(D.LS.get("accounts", {}));
    const sart = SART.hesap ? Object.keys(SART.hesap).length : Object.keys(localStorage).filter(k => k.startsWith("db.sart:")).length;
    tab.innerHTML = `<div class="yonetim">
      <p class="muted small">Bu sekme yalnızca yönetici hesabında görünür.${Store.demo ? " Site demo modunda olduğu için hesaplar ve cevaplar <strong>yalnızca bu tarayıcıda</strong> tutulur; başka cihazlardaki kullanıcılar burada görünmez." : " Hesaplar ve profiller Supabase’de tutulur; tarayıcıda yalnızca oturum bilgisi kalır."}</p>
      <h3>Veri durumu</h3>
      <div class="y-kutu"><div><b>${L.length}</b><span>aktif destek</span></div><div><b>${say(x => x.resmi)}</b><span>resmi özet formlu</span></div><div><b>${say(x => x.kaynak === "kurum-sitesi")}</b><span>kurum sitesinden</span></div><div><b>${Object.keys(kurum).length}</b><span>kurum</span></div>
        <div><b>${say(x => x.tur === "hibe")} / ${say(x => x.tur === "kredi")} / ${say(x => x.tur === "vergi")}</b><span>hibe / kredi / vergi</span></div><div><b>${say(x => x.destek_orani)}</b><span>oranı belli</span></div></div>
      <p class="small muted">Son güncelleme: ${new Date(d.guncelleme).toLocaleString("tr-TR")}${surum() ? ` · Sürüm ${surum()}` : ""}. Veriler her pazartesi 07:00’de GitHub Actions ile otomatik güncellenir.</p>
      ${Store.demo ? `<h3>Bu tarayıcıdaki hesaplar (${hesaplar.length})</h3>
      <ul class="y-liste">${hesaplar.map(([e, a]) => `<li><b>${esc(e)}</b> · ${esc(a.ad || "")}${D.yonetici(e) ? " · yönetici" : ""}</li>`).join("")}</ul>`
      : `<h3>Kayıtlı hesaplar</h3><p class="small">Güvenlik gereği kullanıcı listesi sitede gösterilmez (her hesap yalnızca kendi verisini görür). Tüm hesapları <a href="https://supabase.com/dashboard/project/${esc((C.SUPABASE_URL.match(/\/\/([^.]+)/) || [])[1] || "")}/editor" target="_blank" rel="noopener">Supabase panelinde › Table Editor › profiles</a> tablosunda görebilirsiniz.</p>`}
      <p class="small muted">${sart} destek için şart cevabı kayıtlı.</p>
      <h3>Test araçları</h3>
      <div class="actions"><button type="button" class="btn sm ghost" id="y-profil">Test profilini yeniden yükle</button><a class="btn sm ghost" ${link("sonuclar")}>Sonuçları test profiliyle gör</a><button type="button" class="btn sm ghost" id="y-sart">Şart cevaplarını temizle</button>${Store.demo ? `<button type="button" class="btn sm ghost" id="y-sifirla">Bu tarayıcıdaki tüm verileri sil</button>` : ""}</div>
    </div>`;
    $("#y-profil").onclick = async () => { await Store.testProfiliYukle(); toast("Test profili yüklendi."); go("hesap", "sekme=yonetim"); };
    $("#y-sart").onclick = async () => { Object.keys(localStorage).filter(k => k.startsWith("db.sart:")).forEach(k => localStorage.removeItem(k)); if (SART.hesap) SART.hesap = {}; await Store.saveProfile({ sartlar: {} }); toast("Şart cevapları temizlendi."); go("hesap", "sekme=yonetim"); };
    if ($("#y-sifirla")) $("#y-sifirla").onclick = () => { if (!confirm("Bu tarayıcıdaki tüm FonRota verileri (hesaplar, profiller, cevaplar) silinecek. Emin misiniz?")) return; Object.keys(localStorage).filter(k => k.startsWith("db.")).forEach(k => localStorage.removeItem(k)); toast("Tüm yerel veriler silindi."); go("index"); };
  }
  if (s === "bildirimler") {
    const izin = "Notification" in window ? Notification.permission : "unsupported";
    tab.innerHTML = `<div class="panel" style="margin-bottom:18px"><h3>Bildirim ayarları</h3>
      <label class="check"><input type="checkbox" id="bAnlik" ${p.bildirimAnlik ? "checked" : ""}> Anlık bildirim (tarayıcı)${izin === "denied" ? ' <span class="missing small">Tarayıcıda engelli</span>' : ""}</label>
      <label class="check"><input type="checkbox" id="bEposta" ${p.bildirimEposta ? "checked" : ""}> E-posta (${esc(p.eposta || u.email)})</label>
      <p class="small muted">Destekler her hafta taranır. Profilinize uyan yeni bir destek çıkınca ve Başvurularım’daki bir desteğin son başvuru tarihine 7 gün kalınca haber veririz.</p></div>
      ${notifs.length ? notifs.map(n => { const x = d.destekler.find(z => z.id === n.id); const kalan = x && x.son_basvuru ? Math.round((new Date(x.son_basvuru.slice(0, 10) + "T00:00:00") - new Date(new Date().toDateString())) / 864e5) : null;
      const baslik = n.tur === "son7" ? (kalan > 0 ? `Son başvuruya ${kalan} gün: ` : kalan === 0 ? "Bugün son başvuru günü: " : "Son başvuru tarihi geçti: ") : "Size uygun yeni destek: ";
      return x ? `<div class="notif ${n.read ? "read" : "unread"}"><span class="dot"></span><div><b>${baslik}${esc(x.ad)}</b><div class="small muted">${esc(x.kurum)} · ${new Date(n.tarih).toLocaleDateString("tr-TR")}</div><a class="small" ${link("destek", "id=" + x.id)}>Ayrıntıya bak</a></div></div>` : ""; }).join("") : `<p class="muted">Henüz bildirim yok. Profilinize uyan yeni bir destek yayımlandığında burada göreceksiniz.</p>`}`;
    $("#bAnlik").onchange = async e => { if (e.target.checked && !(await D.enablePush())) e.target.checked = false; await Store.saveProfile({ bildirimAnlik: e.target.checked }); };
    $("#bEposta").onchange = async e => { await Store.saveProfile({ bildirimEposta: e.target.checked }); toast(e.target.checked ? "E-posta bildirimleri açık." : "E-posta bildirimleri kapalı."); };
    if (unread) await Store.markRead();
  }
};

/* Ayrı sayfalar: içerikleri HTML'de, ek veri gerekmez */
P.nasil = async () => {};
P.iletisim = async () => {};
P.hesaplayici = async () => {};
P.gizlilik = async () => {};

/* ---------- Başlatma ---------- */
function videolar() {
  const vs = document.querySelectorAll("video[data-oto]"); if (!vs.length || !("IntersectionObserver" in window)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && !v.dataset.elle) v.play().catch(() => {}); else if (!e.isIntersecting) v.pause(); }), { threshold: 0.5 });
  vs.forEach(v => { v.addEventListener("pause", () => { if (v.getBoundingClientRect().top < innerHeight && v.getBoundingClientRect().bottom > 0) v.dataset.elle = "1"; }); io.observe(v); });
}
async function run(page) {
  window.scrollTo(0, 0);
  ROOT = document.querySelector(`main[data-page="${page}"]`) || document;
  await layout(page);
  try { P[page]?.erken?.(); } catch (e) { console.error(e); }
  try {
    if (!Store.demo) { const u = await Store.user(); SART.hesap = u ? { ...(((await Store.profile()) || {}).sartlar || {}) } : null; }
    eklentiyeHesabiBildir();
    await (P[page] || P.index)();
  } catch (e) {
    console.error(e);
    // Sayfa kurulamadıysa boş ekran yerine açıklama ve yeniden deneme
    const m = document.querySelector("main"); if (m && !m.querySelector(".sayfa-hata")) m.insertAdjacentHTML("afterbegin", `<div class="sayfa-hata wrap" role="alert"><b>Sayfa tam yüklenemedi.</b><span>İnternet bağlantınızı kontrol edip yeniden deneyin. Sorun sürerse Bize ulaşın sayfasından bildirin.</span><button type="button" class="btn sm seal" onclick="location.reload()">Yeniden dene</button></div>`);
  }
  try { videolar(); } catch { /* video yok */ }
  eklentiGuncellemeUyarisi(page).catch(e => console.warn('ekl-guncel', e));
}
if (D.BUNDLE) {
  window.__route = () => { const page = (location.hash.slice(1) || "index"); document.querySelectorAll("main[data-page]").forEach(m => m.hidden = m.dataset.page !== page); run(page); };
  document.addEventListener("click", e => { const a = e.target.closest("a[data-q]"); if (a) window.__Q = a.dataset.q; else if (e.target.closest('a[href^="#"]')) window.__Q = ""; if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); window.__route(); } });
  addEventListener("hashchange", window.__route); window.__route();
} else run(document.body.dataset.page);
})();
