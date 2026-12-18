/*! FonRota — © 2026 FonRota proje ekibi. Tüm hakları saklıdır. İzinsiz kopyalanamaz ve dağıtılamaz. */
/* FonRota – çekirdek: yardımcılar, veri, hesap, uygunluk, yapay zekâ, PDF */
(function () {
const C = window.CONFIG || {};
const BUNDLE = !!window.__BUNDLE__;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const low = s => String(s || "").toLocaleLowerCase("tr");
const tl = n => n == null || n === "" || isNaN(n) ? "" : new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n);
const short = n => n >= 1e9 ? (n / 1e9).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " milyar ₺" : n >= 1e6 ? (n / 1e6).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " milyon ₺" : tl(n);
const num = v => { if (v === "" || v == null) return null; const n = Number(String(v).replace(/\./g, "").replace(",", ".")); return isNaN(n) ? null : n; };
const today = () => new Date().toLocaleDateString("tr-TR");
function sfx(w) { const v = [...low(w)].reverse().find(c => "aeıioöuü".includes(c)); const back = "aıou".includes(v); const hard = "fstkçşhp".includes(low(w).slice(-1)); return (hard ? "t" : "d") + (back ? "a" : "e"); }
function toast(msg, ms = 3200) { const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), ms); }

const ILLER = ["Adana","Adıyaman","Afyonkarahisar","Ağrı","Aksaray","Amasya","Ankara","Antalya","Ardahan","Artvin","Aydın","Balıkesir","Bartın","Batman","Bayburt","Bilecik","Bingöl","Bitlis","Bolu","Burdur","Bursa","Çanakkale","Çankırı","Çorum","Denizli","Diyarbakır","Düzce","Edirne","Elazığ","Erzincan","Erzurum","Eskişehir","Gaziantep","Giresun","Gümüşhane","Hakkari","Hatay","Iğdır","Isparta","İstanbul","İzmir","Kahramanmaraş","Karabük","Karaman","Kars","Kastamonu","Kayseri","Kilis","Kırıkkale","Kırklareli","Kırşehir","Kocaeli","Konya","Kütahya","Malatya","Manisa","Mardin","Mersin","Muğla","Muş","Nevşehir","Niğde","Ordu","Osmaniye","Rize","Sakarya","Samsun","Şanlıurfa","Siirt","Sinop","Şırnak","Sivas","Tekirdağ","Tokat","Trabzon","Tunceli","Uşak","Van","Yalova","Yozgat","Zonguldak"];
const OLCEK = { mikro: "Mikro işletme", kucuk: "Küçük işletme", orta: "Orta büyüklükte işletme", buyuk: "Büyük işletme" };
const SEKTOR = { imalat: "İmalat", tarim: "Tarım ve gıda", bilisim: "Bilişim", turizm: "Turizm", enerji: "Enerji", saglik: "Sağlık", ticaret: "Ticaret", hizmet: "Hizmet", insaat: "İnşaat", lojistik: "Lojistik", tumu: "Tüm sektörler" };
const AMAC = { yatirim: "Makine ve yatırım", arge: "Ar-Ge ve inovasyon", dijital: "Dijitalleşme", ihracat: "İhracat ve yurt dışı", istihdam: "İstihdam ve eğitim", finansman: "Kredi ve finansman", vergi: "Vergi ve prim avantajı", yesil: "Enerji ve yeşil dönüşüm", kurulus: "Kuruluş ve büyüme", bolgesel: "Bölgesel hibeler" };
const TUR = { hibe: "Hibe", kredi: "Kredi", vergi: "Vergi / prim avantajı", sigorta: "Sigorta / garanti" };
const SIRKET = ["Şahıs şirketi", "Limited şirket", "Anonim şirket", "Kooperatif", "Diğer"];

/* Profil alanları: etiket, tür, kayıtta sorulur mu */
const ALANLAR = {
  firmaUnvani: { e: "Firma unvanı", k: true, ac: "organization", nerede: "Vergi levhanızda ve ticaret sicil gazetenizde yazan tam unvan (ör. “… Mobilya Sanayi ve Ticaret Ltd. Şti.”). Kısaltmadan, aynen yazın." },
  vkn: { e: "Vergi kimlik no", k: true, ph: "10 haneli", nerede: "Vergi levhanızın üst kısmında “Vergi Kimlik No” olarak yazar; şirketlerde 10 hanelidir. Şahıs işletmelerinde T.C. kimlik numaranız vergi kimlik numarası yerine geçer." },
  vergiDairesi: { e: "Vergi dairesi", k: true, nerede: "Vergi levhanızda, bağlı olduğunuz vergi dairesinin adı yazar. Levhanız elinizde yoksa Gelir İdaresi’nin internet vergi dairesinden indirebilir ya da muhasebecinizden isteyebilirsiniz." },
  sirketTuru: { e: "Şirket türü", k: true, sec: SIRKET, nerede: "Unvanınızın sonundan anlaşılır: “Ltd. Şti.” limited, “A.Ş.” anonim şirkettir. Unvanınızda bunlar yoksa genellikle şahıs işletmesidir. Ticaret sicil gazetenizde de yazar." },
  kurulusYili: { e: "Kuruluş yılı", k: true, t: "number", ph: "ör. 2018", nerede: "Şirketin kurulduğu yıl. Ticaret sicil gazetenizde tescil tarihi, vergi levhanızda “işe başlama tarihi” olarak görebilirsiniz." },
  naceKodu: { e: "NACE kodu", k: true, ph: "ör. 31.00.01", nerede: "Vergi levhanızda faaliyet kodu olarak 6 haneli yazar (ör. 31.00.01). İlk 4 hane (31.00) faaliyet sınıfını gösterir; formda kaç haneli istendiyse onu yazın. Bilmiyorsanız aşağıdaki “NACE kodumu bul” ile işinize yakın kodları görebilirsiniz; kesin kodunuz vergi levhanızdakidir." },
  calisan: { e: "Çalışan sayısı", k: true, t: "number", nerede: "SGK’ya bildirdiğiniz sigortalı çalışan sayısı. Muhasebeciniz veya SGK işveren sistemindeki aylık bildirgelerden öğrenebilirsiniz. KOBİ hesabında yıllık ortalama çalışan sayısı esas alınır." },
  ciro: { e: "Yıllık net satış (TL)", k: true, t: "number", nerede: "Son kapanan yılın gelir tablosundaki “net satışlar” tutarı. Yıllık gelir veya kurumlar vergisi beyannamenizde yer alır; muhasebeciniz hemen söyleyebilir." },
  yetkili: { e: "Yetkili adı soyadı", k: true, ac: "name", nerede: "Şirket adına imza atmaya yetkili kişi. Kimin yetkili olduğu imza sirkülerinde yazar; şahıs işletmesinde işletme sahibidir." },
  telefon: { e: "Telefon", k: true, t: "tel", ac: "tel" },
  eposta: { e: "E-posta", k: true, t: "email", ac: "email" },
  il: { e: "İl", k: true, sec: ILLER, ac: "address-level1" },
  adres: { e: "Adres", k: true, ac: "street-address", nerede: "Vergi levhandaki iş yeri adresi. Başvurularda genellikle bu adres istenir." },
  // Başvuru formlarında sık istenen ek bilgiler (VAP, TÜBİTAK, Ticaret Bakanlığı, kalkınma ajansı formlarından)
  yetkiliUnvan: { e: "Yetkilinin unvanı / görevi", k: true, ph: "ör. Şirket müdürü", ac: "organization-title", nerede: "İmza sirkülerinde yetkilinin adının yanında yazar (ör. Şirket Müdürü, Yönetim Kurulu Başkanı)." },
  sicilNo: { e: "Ticaret sicil no", k: true, nerede: "Ticaret sicil gazetesinde ve oda kayıt belgenizde yazar. MERSİS’te (mersis.gtb.gov.tr) de görebilirsiniz." },
  kep: { e: "KEP adresi", k: true, ph: "ör. ornekmobilya@hs01.kep.tr", nerede: "Kayıtlı Elektronik Posta adresiniz. KEP hizmeti aldığınız firmanın (PTT, TÜRKKEP vb.) sözleşmesinde yazar." },
  bilanco: { e: "Mali bilanço toplamı (TL)", k: true, t: "number", nerede: "Son kapanan yılın bilançosundaki aktif (varlıklar) toplamı. Muhasebecinizden alabilirsiniz. KOBİ beyanında ciroyla birlikte istenir." },
  cinsiyet: { e: "Yetkilinin cinsiyeti", k: true, sec: ["Kadın", "Erkek"], nerede: "Girişimci ve kadın girişimci programlarının formlarında kutucuk olarak sorulur." },
  uyruk: { e: "Yetkilinin uyruğu", k: true, sec: ["T.C.", "Diğer"], nerede: "KOSGEB girişimci formlarında “Uyruğu: T.C. / Diğer” kutucuğu olarak sorulur." },
  egitim: { e: "Yetkilinin eğitim durumu", k: true, sec: ["Okur/yazar", "İlköğretim", "Ortaöğretim (Meslek Lisesi dâhil)", "Ön lisans", "Lisans", "Lisansüstü"], nerede: "En son mezun olduğunuz okul. Girişimci destek formlarında kutucuk olarak sorulur." },
  isletmeTuru: { e: "İşletme türü (KOBİ beyanı)", k: true, sec: ["Bağımsız işletme", "Ortak işletme", "Bağlı işletme"], nerede: "Başka bir şirkette %25 ile %50 arası payınız varsa ya da başka bir şirket sizde bu kadar paya sahipse ortak işletme, %50’den fazlaysa bağlı işletmesiniz; hiçbiri değilse bağımsız işletme." },
  oncekiDestekler: { e: "Daha önce alınan destekler", uzun: true, ph: "ör. KOSGEB Girişimci Destek Programı, 2023, 150.000 TL", nerede: "Son yıllarda aldığınız hibe, kredi ve teşvikleri programın adı, yılı ve tutarıyla yazın. Birçok formda istenir; aynı harcamaya iki kez destek verilmez." },
  projeAdi: { e: "Proje adı" },
  projeOzeti: { e: "Proje özeti", uzun: true },
  // Proje anlatımı: başvuru formlarının "proje bilgi dokümanı" bölümleri (ör. KOSGEB 2.11–2.20). Başvuruya özel saklanır.
  projeKonusu: { e: "Projenin konusu", uzun: true, anlatim: true, ph: "Projede ne yapılacağını tek paragrafta yazın.", nerede: "Projede üretilecek ürün ya da yapılacak yatırımı ve bunun hangi faaliyetlerle gerçekleşeceğini anlatın." },
  projeAmaci: { e: "Projenin amacı ve gerekçesi", uzun: true, anlatim: true, nerede: "Hangi sorunu çözmek ya da hangi fırsatı değerlendirmek istediğinizi, bunun için neden bu yatırıma ihtiyaç duyduğunuzu yazın." },
  mevcutDurum: { e: "Proje konusuyla ilgili mevcut durum", uzun: true, anlatim: true, nerede: "Bugün üretim, kapasite, makine ve satış tarafında durumunuz nedir? Rakamlarla (adet, ay, %) anlatmak puanı artırır." },
  projeHedefleri: { e: "Projenin hedefleri ve faaliyetleri", uzun: true, anlatim: true, nerede: "Proje sonunda ulaşmak istediğiniz ölçülebilir hedefleri (ör. kapasite %40 artış, 3 yeni ürün) ve bunlar için yapılacak işleri sırayla yazın." },
  projeEtkisi: { e: "Projenin pazara ve rekabete etkisi", uzun: true, anlatim: true, nerede: "Proje bittiğinde satış, ihracat, istihdam ve rekabet gücünüzde ne değişecek?" },
  riskler: { e: "Riskler ve önlemler", uzun: true, anlatim: true, nerede: "Projeyi geciktirebilecek ya da engelleyebilecek durumları (tedarik, fiyat, personel) ve bunlara karşı alacağınız önlemleri yazın." },
  surdurulebilirlik: { e: "Sürdürülebilirlik", uzun: true, anlatim: true, nerede: "Destek bittikten sonra yatırımı nasıl sürdüreceğinizi (gelir, bakım, personel, pazar) yazın." },
  isletmeTarihcesi: { e: "İşletmenin tarihçesi ve deneyimleri", uzun: true, anlatim: true, nerede: "Kuruluşunuzdan bugüne ne ürettiğinizi, ortakların deneyimini ve daha önce yürüttüğünüz projeleri anlatın." },
  urunTanitimi: { e: "Proje konusu ürünün tanıtımı", uzun: true, anlatim: true, nerede: "Proje sonunda üretilecek ürünün ne olduğunu, kullanım alanını ve öne çıkan özelliklerini yazın." },
  projeSuresi: { e: "Proje süresi (ay)", t: "number" },
  projeButcesi: { e: "Proje bütçesi (TL)", t: "number" },
  talepTutari: { e: "Talep edilen destek (TL)", t: "number" }
};

/* ---------- Sayfa geçişleri (çok sayfalı site; önizlemede tek dosya) ---------- */
function params() { return new URLSearchParams(BUNDLE ? (window.__Q || "") : location.search); }
function href(page, q = "") { return BUNDLE ? `#${page}` : `${page}.html${q ? "?" + q : ""}`; }
function link(page, q = "") { return `href="${href(page, q)}"` + (BUNDLE ? ` data-q="${esc(q)}"` : ""); }
function go(page, q = "") {
  if (!BUNDLE) { location.href = href(page, q); return; }
  window.__Q = q;
  if (location.hash === "#" + page) window.__route(); else location.hash = page;
}

/* ---------- Varlıklar (veri, PDF, font) ---------- */
function b64ToBuf(b) { const s = atob(b); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; }
async function asset(path) {
  if (window.__ASSETS__ && window.__ASSETS__[path]) return b64ToBuf(window.__ASSETS__[path]);
  const r = await fetch(path); if (!r.ok) throw new Error(path + " okunamadı"); return r.arrayBuffer();
}
async function assetJSON(path) {
  if (window.__ASSETS__ && window.__ASSETS__[path]) return JSON.parse(new TextDecoder().decode(b64ToBuf(window.__ASSETS__[path])));
  try { const r = await fetch(path, { cache: "no-store" }); return r.ok ? await r.json() : null; } catch { return null; }
}
let _data;
async function data() {
  if (_data) return _data;
  let d = null;
  if (!BUNDLE) d = await assetJSON("data.json");
  if (!d || !Array.isArray(d.destekler)) d = window.__SEED__;
  // Şimdilik yalnızca mevcut şirketler ve KOBİ'ler
  d.destekler = d.destekler.filter(x => !(x.olcek || []).every(o => o === "arastirmaci" || o === "girisimci"));
  // Programın gerçekte kime yönelik olduğu metninden çıkarılır (platform çoğu programa sektör yazmıyor)
  d.destekler = d.destekler.filter(x => !ogrenciBursu(x));
  // Son başvuru tarihi geçen destekler hiç gösterilmez (haftalık güncelleme veriden de siler; arada geçenler burada düşer)
  const bugun = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);  // yerel tarih, YYYY-AA-GG
  d.destekler = d.destekler.filter(x => !x.son_basvuru || x.son_basvuru >= bugun);
  d.destekler.forEach(faaliyetUygula);
  _data = d; return d;
}
const byId = async id => (await data()).destekler.find(x => x.id === id);

/* ---------- Tarayıcı deposu ---------- */
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem("db." + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("db." + k, JSON.stringify(v)); localStorage.setItem("db._sonIslem", Date.now()); } catch {} },
  del(k) { try { localStorage.removeItem("db." + k); } catch {} }
};
/* Yarım kalan uygunluk testi ve hesapsız (misafir) test bilgileri: sitede 10 dakika işlem yapılmazsa silinir,
   sonraki ziyarette günler önce yazılan cevaplar çıkmaz. 10 dakika içinde geri dönen kişinin bilgileri durur.
   Hesabı olanların profili sunucuda tutulduğu için etkilenmez. */
const MISAFIR_SURE = 10 * 60 * 1000;
(function eskiTestBilgisiniSil() {
  try {
    const son = +localStorage.getItem("db._sonIslem") || 0;
    // Zaman bilgisi hiç yoksa bilgiler bu kontrol gelmeden önce kaydedilmiştir: eski sayılır ve silinir
    if (!son || Date.now() - son > MISAFIR_SURE) {
      ["draft", "secim", "kars", "mmFiltre"].forEach(k => localStorage.removeItem("db." + k));  // test, rapor seçimi, karşılaştırma, sonuç filtresi
      if (C.SUPABASE_URL) localStorage.removeItem("db.profile");   // demo modunda (sunucusuz) profil hesabın kendisidir, silinmez
      Object.keys(localStorage).filter(k => k.startsWith("db.sart:")).forEach(k => localStorage.removeItem(k));
    }
    localStorage.setItem("db._sonIslem", Date.now());
  } catch {}
})();

/* ---------- Dil: İngilizce, Google Çeviri ile otomatik (yeni eklenen içerik de çevrilir) ---------- */
function lang() { return /(?:^|;\s*)googtrans=\/tr\/en/.test(document.cookie) ? "en" : "tr"; }
function setLang(l) {
  const exp = l === "en" ? "" : ";expires=Thu, 01 Jan 1970 00:00:00 GMT";
  document.cookie = "googtrans=" + (l === "en" ? "/tr/en" : "") + ";path=/" + exp;
  document.cookie = "googtrans=" + (l === "en" ? "/tr/en" : "") + ";path=" + location.pathname.replace(/[^/]*$/, "") + exp;
  location.reload();
}
if (lang() === "en") {
  document.documentElement.lang = "en";
  const box = document.createElement("div"); box.id = "gt"; box.style.display = "none";
  (document.body || document.documentElement).appendChild(box);
  window.gtInit = () => new google.translate.TranslateElement({ pageLanguage: "tr", includedLanguages: "en", autoDisplay: false }, "gt");
  loadScript("https://translate.google.com/translate_a/element.js?cb=gtInit").catch(() => {});
  // Sayfa, kalan metinler (kurumların resmi metinleri) Google ile çevrilene kadar gizli; en çok 1,2 saniye
  // İngilizce çeviri bitip sayfa görünür olunca içerik giriş animasyonu baştan oynasın (gizliyken oynayıp bitmesin)
  const ac = () => { const h = document.documentElement; if (!h.classList.contains("en-bekle")) return; h.classList.remove("en-bekle");
    const m = document.querySelector("main"); if (m) { m.style.animation = "none"; void m.offsetWidth; m.style.animation = ""; } };
  new MutationObserver((_, o) => { if (document.documentElement.classList.contains("translated-ltr")) { ac(); o.disconnect(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  setTimeout(ac, 1200);
}

/* ---------- Sayfa geçişi: site içindeki başka bir sayfaya giden bağlantıda içerik kısa sürede solar, sonra gidilir ---------- */
document.addEventListener("click", e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest("a[href]"); if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || !/(\.html|\/)$/.test(u.pathname) || (u.pathname === location.pathname && u.search === location.search)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  e.preventDefault(); document.documentElement.classList.add("sayfa-cikis");
  setTimeout(() => { location.href = u.href; }, 150);
});
// Geri tuşuyla önbellekten dönülünce sayfa soluk kalmasın
addEventListener("pageshow", () => document.documentElement.classList.remove("sayfa-cikis"));

/* ---------- Hesap ve kayıtlar: Supabase varsa orada, yoksa tarayıcıda (demo) ---------- */
let sb = null;
async function supa() {
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) return null;
  if (sb) return sb;
  if (supaYok) return null;
  // Giriş kütüphanesi yüklenemezse (CDN engelli, reklam engelleyici, bağlantı yok) site hesapsız modda çalışmaya devam eder
  try { await loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/dist/umd/supabase.js"); sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY); return sb; }
  catch (e) { supaYok = true; console.warn("Giriş kütüphanesi yüklenemedi; hesapsız modda devam ediliyor.", e); return null; }
}
let supaYok = false;
/* Yönetici (test) hesabı: config.js'deki YONETICI_EPOSTALARI ile tanınır; şifresi kodda yoktur, hesap sahibi belirler.
   Yönetim sekmesini görür ama yalnızca kendi profilini görür, başka kullanıcıların verisine erişemez.
   Profili boşsa ilk girişte aşağıdaki örnek (test) profil yüklenir. */
const yonetici = email => (C.YONETICI_EPOSTALARI || []).map(e => e.toLowerCase()).includes(String(email || "").toLowerCase());
const TEST_PROFIL = { firmaUnvani: "TechNova Mobilya Ltd. Şti. (TEST)", vkn: "0000000000", vergiDairesi: "Samsun", sirketTuru: "Limited şirket",
  kurulusYili: "2018", naceKodu: "31.00.01", calisan: "25", ciro: "40000000", yetkili: "Test Yönetici", telefon: "0000 000 00 00",
  eposta: "test@fonrota.local", il: "Samsun", adres: "Test adresi", isletmeTipi: "sirket", sektorler: ["imalat"], amaclar: ["yatirim", "ihracat"],
  ihracat: true, borcYok: true, isTanimi: "Samsun’da 25 kişiyle mobilya üretiyoruz. CNC makinesi almak ve ihracata başlamak istiyoruz.", test: true };
/* Supabase bağlıyken hesap verileri tarayıcıda tutulmaz. Bu anahtarlar yalnızca hesapsız (misafir) test için
   kullanılır; giriş yapılınca hesaba aktarılır ve çıkışta silinir. */
function yerelHesapVerisiniSil(cikis = true) {
  ["profile", "draft", "apps", "notifs", "secim", "user", ...(cikis ? ["kars", "mmFiltre", "geri"] : [])].forEach(k => LS.del(k));
  try { Object.keys(localStorage).filter(k => k.startsWith("db.sart:")).forEach(k => localStorage.removeItem(k)); } catch {}
}
// Hesapsızken verilen "Kimler yararlanabilir?" cevapları (giriş yapılınca hesaba aktarılır)
function misafirSartlari() {
  const o = {}; try { Object.keys(localStorage).filter(k => k.startsWith("db.sart:")).forEach(k => { o[k.slice(8)] = JSON.parse(localStorage.getItem(k)); }); } catch {}
  return o;
}
const sbHata = m => /not authorized|sending|confirmation email/i.test(m) ? "Onay e-postası gönderilemedi, bu yüzden hesap şu an açılamıyor. Biraz sonra tekrar deneyin."
  : /rate limit|too many/i.test(m) ? "Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin."
  : /invalid.*email|email.*invalid/i.test(m) ? "Bu e-posta adresi geçerli görünmüyor."
  : /network|fetch/i.test(m) ? "Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin." : m;
// Giriş sunucusu yapılandırılmış ama kütüphane yüklenemediyse (bağlantı, reklam engelleyici) hesap işlemleri durur; tarayıcıda hesap açılmaz
const BAGLANTI_YOK = "Giriş sistemine şu an bağlanılamıyor (internet bağlantısı ya da reklam engelleyici). Biraz sonra tekrar deneyin; bu sürede hesap açmadan uygunluk testini kullanabilirsiniz.";
// Yalnızca sunucusuz demo modunda: şifre tarayıcıya açık hâliyle değil, tek yönlü özet olarak yazılır
async function sifreOzet(email, password) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(email).toLowerCase() + ":" + password));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
const Store = {
  demo: !C.SUPABASE_URL,
  _pr: null,  // sayfa içi profil önbelleği (aynı sayfada tekrar tekrar sunucuya gitmemek için; tarayıcıya yazılmaz)
  async user() {
    const s = await supa(); if (!s) return LS.get("user");
    const { data: { session } } = await s.auth.getSession(); const user = session && session.user;
    return user ? { id: user.id, email: user.email, ad: user.user_metadata?.ad, ...(yonetici(user.email) ? { rol: "admin" } : {}) } : null;
  },
  async signUp({ email, password, ad, profil }) {
    const s = await supa();
    if (!s && !this.demo) throw new Error(BAGLANTI_YOK);
    if (!s) { const accounts = LS.get("accounts", {}); if (accounts[email]) throw new Error("Bu e-posta ile zaten bir hesap var. Giriş yapın."); accounts[email] = { ad, ozet: await sifreOzet(email, password) }; LS.set("accounts", accounts); LS.set("user", { email, ad, ...(yonetici(email) ? { rol: "admin" } : {}) }); await this.saveProfile(profil); return; }
    // Hesapsızken yapılan uygunluk testinin bilgileri ve şart cevapları da hesaba gider (e-posta onayı gerekse bile)
    const p = { ...profil, sartlar: { ...misafirSartlari(), ...(profil.sartlar || {}) } }; const c = classify(num(p.calisan), num(p.ciro), num(p.bilanco)); if (c) { p.olcek = c.olcek; p.olcekAdi = OLCEK[c.olcek]; }
    // Profil, kayıtla birlikte gönderilir; veritabanındaki tetikleyici hesabı ve profili birlikte kaydeder.
    const { data, error } = await s.auth.signUp({ email, password, options: { data: { ad, full_name: ad, display_name: ad, profil: p }, emailRedirectTo: location.origin + location.pathname.replace(/[^/]*$/, "") + "hesap.html" } });
    if (error) throw new Error(/registered|exists/i.test(error.message) ? "Bu e-posta ile zaten bir hesap var. Giriş yapın." : /password/i.test(error.message) ? "Şifre çok zayıf. Daha uzun bir şifre seçin." : sbHata(error.message));
    if (data.user && !(data.user.identities || []).length) throw new Error("Bu e-posta ile zaten bir hesap var. Giriş yapın.");
    if (!data.session) { yerelHesapVerisiniSil(false); return { onayGerekli: true }; }
    this._pr = null; await this.saveProfile({ ...p, sartlar: { ...misafirSartlari(), ...(p.sartlar || {}) } }, true); yerelHesapVerisiniSil(false);
  },
  async signIn({ email, password }) {
    const s = await supa();
    if (!s && !this.demo) throw new Error(BAGLANTI_YOK);
    if (!s) {
      const a = LS.get("accounts", {})[email]; if (!a || a.ozet !== await sifreOzet(email, password)) throw new Error("E-posta veya şifre hatalı.");
      LS.set("user", { email, ad: a.ad, ...(yonetici(email) ? { rol: "admin" } : {}) });
      if (yonetici(email)) { const pr = LS.get("profile"); if (!pr || !pr.olcek) await this.saveProfile(TEST_PROFIL); }
      return;
    }
    const misafir = LS.get("profile"), mSart = misafirSartlari();  // giriş öncesi hesapsız yapılan test ve cevaplar
    this._pr = null;
    const { error } = await s.auth.signInWithPassword({ email, password });
    if (error) throw new Error(/confirm/i.test(error.message) ? "Önce e-postanıza gelen onay bağlantısına tıklayın." : /invalid|credentials/i.test(error.message) ? "E-posta veya şifre hatalı." : sbHata(error.message));
    // Hesapta henüz profil yoksa misafirken doldurulan test bilgileri hesaba aktarılır; sonra tarayıcıdan silinir.
    const pr = await this.profile();
    if ((!pr || !pr.olcek) && misafir && misafir.olcek) await this.saveProfile(misafir, true);
    else if ((!pr || !pr.olcek) && yonetici(email)) await this.saveProfile(TEST_PROFIL, true);
    if (Object.keys(mSart).length) { const p2 = await this.profile() || {}; await this.saveProfile({ sartlar: { ...mSart, ...(p2.sartlar || {}) } }); }
    yerelHesapVerisiniSil(false);
  },
  async testProfiliYukle() { return this.saveProfile(TEST_PROFIL, true); },
  // Şifre sıfırlama: Supabase bağlantı gönderir; bağlantı hesap.html?sekme=yeni-sifre adresine oturum açık döner
  async sifreSifirla(email) {
    const s = await supa(); if (!s) throw new Error(this.demo ? "Demo modunda şifre sıfırlama yok." : BAGLANTI_YOK);
    const { error } = await s.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname.replace(/[^/]*$/, "") + "hesap.html?sekme=yeni-sifre" });
    if (error) throw new Error(/rate|seconds/i.test(error.message) ? "Çok sık deneme yapıldı. Bir dakika sonra tekrar deneyin." : "Bağlantı gönderilemedi. Biraz sonra tekrar deneyin.");
  },
  async sifreDegistir(password) {
    const s = await supa(); if (!s) throw new Error(this.demo ? "Demo modunda şifre değiştirilemez." : BAGLANTI_YOK);
    const { error } = await s.auth.updateUser({ password });
    if (error) throw new Error(/session|jwt|auth/i.test(error.message) ? "Bağlantının süresi dolmuş. Yeniden şifre sıfırlama isteyin." : /same|different/i.test(error.message) ? "Yeni şifre eskisiyle aynı olamaz." : "Şifre değiştirilemedi.");
  },
  async signOut() { const s = await supa(); this._pr = null; if (s) { await s.auth.signOut(); yerelHesapVerisiniSil(); } else LS.del("user"); },
  async profile() {
    const s = await supa(); const u = s && await this.user();
    if (u) {
      if (this._pr && this._pr.id === u.id) return this._pr.data ? structuredClone(this._pr.data) : null;
      const { data: r } = await s.from("profiles").select("data").eq("id", u.id).maybeSingle();
      const d = r && r.data && Object.keys(r.data).length ? r.data : null; this._pr = { id: u.id, data: d };
      return d ? structuredClone(d) : null;
    }
    return LS.get("profile");
  },
  // degistir=true: mevcut profille birleştirmeden baştan yaz
  async saveProfile(p, degistir = false) {
    p = degistir ? { ...p } : { ...(await this.profile() || {}), ...p };
    const c = classify(num(p.calisan), num(p.ciro), num(p.bilanco)); if (c) { p.olcek = c.olcek; p.olcekAdi = OLCEK[c.olcek]; }
    const s = await supa(); const u = s && await this.user();
    if (u) { const { error } = await s.from("profiles").upsert({ id: u.id, email: u.email, ad: u.ad || null, data: p, notify_email: !!p.bildirimEposta, updated_at: new Date().toISOString() }); if (error) throw new Error("Profil kaydedilemedi: " + sbHata(error.message)); this._pr = { id: u.id, data: structuredClone(p) }; }
    else LS.set("profile", p);  // hesapsız (misafir) test ya da demo modu
    return p;
  },
  async list(k) {
    const s = await supa(); const u = s && await this.user();
    if (u && k === "apps") { const { data: r, error } = await s.from("applications").select("*").eq("user_id", u.id); if (error) { toast("Başvuru kayıtlarınız yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.", 6000); return []; } return (r || []).map(a => ({ id: a.program_id, durum: a.status, tarih: a.updated_at, values: a.values })); }
    if (u && k === "notifs") { const { data: r, error } = await s.from("notifications").select("*").eq("user_id", u.id).order("created_at", { ascending: false }); if (error) { toast("Bildirimleriniz yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.", 6000); return []; } return (r || []).map(n => ({ nid: n.id, id: n.program_id, tarih: n.created_at, read: n.read, tur: n.tur || "yeni" })); }
    return LS.get(k, []);
  },
  async saveApp(a) {
    const s = await supa(); const u = s && await this.user();
    const apps = u ? await this.list("apps") : LS.get("apps", []); const i = apps.findIndex(x => x.id === a.id);
    const v = { ...(apps[i] || {}), ...a, tarih: new Date().toISOString() };
    if (u) { const { error } = await s.from("applications").upsert({ user_id: u.id, program_id: v.id, status: v.durum, values: v.values || {}, updated_at: v.tarih }, { onConflict: "user_id,program_id" }); if (error) throw new Error("Başvurunuz kaydedilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin."); return v; }
    if (i >= 0) apps[i] = v; else apps.push(v); LS.set("apps", apps);
    return v;
  },
  async markRead() {
    const s = await supa(); const u = s && await this.user(); if (u) { await s.from("notifications").update({ read: true }).eq("user_id", u.id); return; }
    LS.set("notifs", LS.get("notifs", []).map(n => ({ ...n, read: true })));
  }
};

/* ---------- KOBİ ölçeği (Resmî Gazete, 7.8.2025) ---------- */
function classify(calisan, ciro, bilanco) {
  if (calisan == null || calisan < 0) return null;
  const L = C.KOBI_SINIRLARI;
  let i = L.findIndex(l => calisan < l.calisan);
  if (i < 0) return { olcek: "buyuk", neden: "250 veya daha fazla çalışan olduğu için KOBİ sayılmıyor." };
  const byEmp = i;
  const mali = [ciro, bilanco].filter(v => v != null && !isNaN(v));
  // Ciro veya bilançodan herhangi biri sınırın altındaysa o sınıfta kalır; ikisi de aşıyorsa bir üst sınıfa geçer
  while (i < L.length && mali.length && mali.every(v => v > L[i].mali)) i++;
  if (i >= L.length) return { olcek: "buyuk", neden: "Yıllık net satış ve bilanço 1 milyar TL’yi aştığı için KOBİ sayılmıyor." };
  const l = L[i];
  const neden = i === byEmp
    ? `${l.calisan} kişiden az çalışan` + (mali.length ? ` ve ${short(l.mali)} altında yıllık net satış veya bilanço` : "") + " olduğu için."
    : `Çalışan sayısına göre ${low(OLCEK[L[byEmp].olcek])} olurdunuz, ancak ciro ve bilanço ${short(L[byEmp].mali)} sınırını aştığı için bir üst sınıftasınız.`;
  return { olcek: l.olcek, neden };
}

/* ---------- Uygunluk ---------- */
/* ---------- Terim sözlüğü (resmi metinlerdeki terimlerin üzerine gelince açıklama) ---------- */
const SOZLUK = {
  "KOBİ": "Küçük ve orta büyüklükteki işletme. Bu sitede güncel yönetmeliğe göre: 250 kişiden az çalışanı olan ve yıllık net satışı veya bilançosu 1 milyar TL’yi aşmayan işletmeler.",
  "hibe": "Geri ödenmeyen destek. Genellikle harcamayı önce siz yaparsınız, kurum desteklenen kısmı sonra öder.",
  "geri ödemeli": "Faizsiz veya düşük faizli kredi gibi çalışan destek: kurumdan gelen tutarı belirli bir süre sonra geri ödersiniz.",
  "geri ödemesiz": "Geri ödenmeyen destek (hibe).",
  "destek oranı": "Uygun harcamaların yüzde kaçının kurum tarafından karşılandığı.",
  "üst limit": "Bir başvuruda veya bir gider kaleminde alınabilecek en yüksek destek tutarı.",
  "öz katkı": "Proje bütçesinin destek dışında kalan ve sizin karşılamanız gereken kısmı.",
  "eş finansman": "Proje bütçesinin destek dışında kalan ve sizin karşılamanız gereken kısmı.",
  "işbirliği kuruluş": "TİM, TOBB, ihracatçı birlikleri, ticaret ve sanayi odaları, OSB’ler, teknoparklar gibi kuruluşlar. Bazı desteklere yalnızca bunlar başvurabilir.",
  "ihracatçı birliği": "Aynı sektördeki ihracatçıların üye olduğu, Türkiye İhracatçılar Meclisi’ne (TİM) bağlı birlik.",
  "ÇKS": "Çiftçi Kayıt Sistemi: tarım desteklerinden yararlanmak için çiftçilerin kayıtlı olması gereken sistem.",
  "Çiftçi Kayıt Sistemi": "Tarım desteklerinden yararlanmak için çiftçilerin kayıtlı olması gereken sistem (ÇKS).",
  "DYS": "Destek Yönetim Sistemi: Ticaret Bakanlığı’nın ihracat desteklerine başvurulan sistem.",
  "Destek Yönetim Sistemi": "Ticaret Bakanlığı’nın ihracat desteklerine başvurulan sistem (DYS).",
  "PRODİS": "TÜBİTAK’ın proje başvuru ve takip sistemi. Proje göndermeden önce kuruluş ön kaydı gerekir.",
  "PRODIS": "TÜBİTAK’ın proje başvuru ve takip sistemi. Proje göndermeden önce kuruluş ön kaydı gerekir.",
  "KAYS": "Kalkınma Ajansları Yönetim Sistemi: kalkınma ajansı desteklerine başvurulan sistem.",
  "KEP": "Kayıtlı Elektronik Posta: resmi yazışmalarda kullanılan, hukuken geçerli e-posta.",
  "e-imza": "Elektronik imza: ıslak imzanın yerine geçen, kişiye özel dijital imza.",
  "NACE": "Ekonomik faaliyet sınıflaması. İşletmenin faaliyet kodu vergi levhasında yazar.",
  "teşvik belgesi": "Yatırım teşvik sistemi kapsamında verilen, vergi ve prim avantajları sağlayan belge.",
  "döviz kazandırıcı": "Yurt dışına mal veya hizmet satarak ülkeye döviz getiren faaliyetler (ör. yazılım, müşavirlik, turizm).",
  "sermaye şirket": "Anonim şirket (A.Ş.) ve limited şirket (Ltd. Şti.) gibi şirketler. Şahıs işletmeleri bu kapsama girmez.",
  "tüzel kişi": "Şirket, dernek, vakıf, kooperatif gibi kendi adına hak ve borç sahibi olabilen kuruluşlar.",
  "gerçek kişi": "Bireyler. Şahıs işletmeleri de gerçek kişi sayılır.",
  "fizibilite": "Bir yatırımın yapılabilir ve kârlı olup olmadığını inceleyen ön çalışma.",
  "KOBİ Bilgi Beyannamesi": "İşletmenin KOBİ olduğunu ve ölçeğini gösteren, KOSGEB sistemine verilen beyan. Her mali yıl sonrası güncellenir."
};
// Metni (önce HTML güvenli hale getirip) terimleri açıklamalı işaretler; her terim yalnızca ilk geçtiği yerde işaretlenir
const _SOZ_RE = (() => { const v = []; Object.keys(SOZLUK).forEach(k => { v.push(k); const u = k[0].toLocaleUpperCase("tr") + k.slice(1); if (u !== k) v.push(u); });
  v.sort((a, b) => b.length - a.length);
  return new RegExp("(^|[^\\p{L}])(" + v.map(s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (s === s.toLocaleUpperCase("tr") ? "(?![\\p{Lu}])" : "")).join("|") + ")", "gu"); })();
function terim(t) {
  if (lang() === "en") return esc(t);  // İngilizcede terim baloncukları yok: cümle bölünmeden çevrilir
  const kul = new Set();
  return esc(t).replace(_SOZ_RE, (m, on, w) => {
    const key = Object.keys(SOZLUK).find(k => k.toLocaleLowerCase("tr") === w.toLocaleLowerCase("tr"));
    if (!key || kul.has(key)) return m; kul.add(key);
    // Açıklama öznitelikte değil sayfa metninde: Google Çeviri (EN) yalnızca metni çevirir
    return `${on}<span class="terim" tabindex="0">${w}<span class="terim-tip" role="tooltip">${esc(SOZLUK[key])}</span></span>`;
  });
}

/* ---------- Takvime ekle (.ics): son başvurudan 7 gün önce hatırlatır ---------- */
function icsDosya(x, url) {
  const d = x.son_basvuru.replace(/-/g, ""), d2 = new Date(Date.parse(x.son_basvuru + "T00:00:00Z") + 864e5).toISOString().slice(0, 10).replace(/-/g, "");
  const e = s => String(s).replace(/([,;\\])/g, "\\$1");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FonRota//TR", "CALSCALE:GREGORIAN", "BEGIN:VEVENT", `UID:${x.id}@fonrota`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${d2}`,
    `SUMMARY:${e("Son başvuru: " + x.ad)}`, `DESCRIPTION:${e(x.kurum + " – " + url)}`, `URL:${url}`,
    "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", `DESCRIPTION:${e("Son başvuruya 7 gün kaldı: " + x.ad)}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
function indir(ad, icerik, tip) { const url = URL.createObjectURL(new Blob([icerik], { type: tip })); const a = Object.assign(document.createElement("a"), { href: url, download: ad }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); }
function siteUrl(yol) { return location.href.split("#")[0].split("?")[0].replace(/[^/]*$/, "") + yol; }

/* ---------- Profil doluluğu ---------- */
const DOLULUK_ALAN = ["firmaUnvani", "vkn", "vergiDairesi", "sirketTuru", "kurulusYili", "naceKodu", "calisan", "ciro", "yetkili", "telefon", "eposta", "il", "adres"];
function profilDoluluk(p) {
  p = p || {};
  const eksik = DOLULUK_ALAN.filter(k => p[k] == null || p[k] === "").map(k => ALANLAR[k].e);
  if (!p.isletmeTipi) eksik.push("Başvuruyu kim yapacak (uygunluk testi)");
  if (!(p.amaclar || []).length) eksik.push("Hedeflerin (uygunluk testi)");
  const top = DOLULUK_ALAN.length + 2;
  return { yuzde: Math.round((top - eksik.length) / top * 100), eksik };
}

/* ---------- Başvuru öncesi ön koşullar (beyanname, kayıtlar) ----------
   Kaynaklar: KOSGEB KOBİ Bilgi Sistemi, Ticaret Bakanlığı DYS genelgeleri, TÜBİTAK PRODİS ön kayıt kılavuzu,
   kalkınma ajansları KAYS başvuru rehberleri, Çiftçi Kayıt Sistemi Yönetmeliği. Yalnızca resmi kaynaklarda doğrulanan genel bilgiler. */
const ON_KOSUL = {
  kobi: { ad: "KOSGEB kaydı ve güncel KOBİ Bilgi Beyannamesi",
    nasil: "e-Devlet şifrenizle KOSGEB e-Hizmetler / KOBİ Bilgi Sistemi’ne girin, işletmenizi kaydedin ve KOBİ Bilgi Beyannamesi’ni doldurun. Kayıtlı işletmeler beyannameyi her mali yıl kapandıktan sonra bir önceki yılın kesinleşmiş bilgileriyle günceller. Onaylanmış bir beyannameyi değiştirmek için bağlı olduğunuz KOSGEB müdürlüğüne başvurman gerekebilir.",
    link: "https://www.kosgeb.gov.tr" },
  dys: { ad: "Ticaret Bakanlığı Destek Yönetim Sistemi (DYS) kaydı ve ihracatçı birliği üyeliği",
    nasil: "Ticaret Bakanlığı’nın ihracat desteklerine başvurular Destek Yönetim Sistemi (DYS) üzerinden yapılır ve yararlanıcıların DYS’ye kayıt olması zorunludur. Desteklerin çoğunda bir ihracatçı birliğine üye olmak da gerekir; şart desteğin genelgesine göre değişir.",
    link: "https://ticaret.gov.tr/destekler/destek-yonetim-sistemi-dys" },
  prodis: { ad: "TÜBİTAK PRODİS kuruluş ön kaydı onayı",
    nasil: "Proje önerisi göndermeden önce kuruluşun PRODİS’te “Firma Ön Kayıt Sorumlusu” rolüyle kuruluş bazlı ön kayıt yapması ve onay alması gerekir. Ön kayıt evrakı çağrı kapanışından en az bir iş günü önce TÜBİTAK’a ulaşmalı; onay 2-3 gün sürebilir. Çağrının açılmasını beklemeye gerek yok, bir kez onay alan kuruluş her çağrıda tekrar yapmaz.",
    link: "https://tubitak.gov.tr/sites/default/files/2025-07/on_kayit_kullanici_kilavuzu.pdf" },
  kays: { ad: "Kalkınma Ajansları Yönetim Sistemi (KAYS) kaydı ve e-imza",
    nasil: "Kalkınma ajansı başvuruları KAYS üzerinden yapılır. Kurumun KAYS’ta kaydı yoksa önce kurum kaydı oluşturulur, yetkili ve irtibat kişileri tanımlanır; giriş e-Devlet ile yapılır. Başvuru, KAYS’ta üretilen taahhütnamenin e-imzayla imzalanmasıyla tamamlanır. Adres ve ayrıntılar ajansın başvuru rehberinde yazar." },
  cks: { ad: "Çiftçi Kayıt Sistemi (ÇKS) kaydı",
    nasil: "İlk kayıt arazinin bulunduğu ilçe tarım ve orman müdürlüğüne (arazi merkez ilçedeyse il müdürlüğüne) yapılır; kayıt yenileme e-Devlet üzerinden de yapılabilir. Başvuru dönemleri her yıl Bakanlıkça duyurulur.",
    link: "https://www.tarimorman.gov.tr" },
  banka: { ad: "Aracı banka ile görüşme",
    nasil: "Bu kredi aracı bankalar üzerinden kullandırılır; başvuruyu çalıştığınız bankaya yaparsınız. Banka kendi kredi değerlendirmesini ve teminat şartlarını uygular." }
};
function onKosullar(x) {
  const metin = low([x.ad, x.kurum, ...(x.resmi?.bolumler || []).map(b => b.metin), x.sayfa?.metin || ""].join(" "));
  const k = low(x.kurum || ""), out = [];
  const var_ = (...w) => w.some(s => metin.includes(s));
  if (k.includes("kosgeb") || var_("kobi bilgi beyanname", "kobi beyanname")) out.push("kobi");
  if ((k.includes("ticaret bakanlığı") && var_("destek yönetim sistemi", "dys", "ihracatçı birliği")) || var_("destek yönetim sistemi")) out.push("dys");
  if (var_("prodis", "teydeb") || (k.includes("tübitak") && /\b1[5-8]\d\d\b/.test(x.ad))) out.push("prodis");
  if (k.includes("kalkınma ajansı") || var_("kays", "kalkınma ajansları yönetim sistemi")) out.push("kays");
  if (var_("çiftçi kayıt sistemi", "çks")) out.push("cks");
  if (var_("aracı banka")) out.push("banka");
  return out;
}
const TEMEL_BELGE = ["Vergi levhası", "İmza sirküleri", "Ticaret sicil gazetesi", "Faaliyet belgesi (oda kaydı)", "Vergi ve SGK borcu yoktur yazıları"];
/* Başvuruda istenebilecek belgeler: programın resmi/kurum metninde adı geçenler bulunur (metinde geçen cümleyle birlikte).
   Liste resmi evrak listesinin yerini tutmaz; yalnızca metinde açıkça geçenler gösterilir. */
const BELGE_DESEN = [
  ["KOBİ Bilgi Beyannamesi", /kob[iİ] bilgi beyannames/i],
  ["Vergi levhası", /vergi levha/i, 1],
  ["İmza sirküleri / imza beyannamesi", /imza sirküler|imza beyannames/i, 1],
  ["Ticaret sicil gazetesi", /ticaret sicil(i)? gazete/i, 1],
  ["Faaliyet belgesi / oda kayıt belgesi", /faaliyet belgesi|oda kayıt belgesi|odaya kayıtlı olduğunu gösteren/i, 1],
  ["Vergi borcu yoktur yazısı", /vergi borcu (bulunmadığına|yoktur)|vadesi geçmiş (vergi|borcu)/i],
  ["SGK borcu yoktur yazısı", /(sgk|sosyal güvenlik|prim) borcu (bulunmadığına|yoktur|bulunmama)|prim(,)? idari para cezası/i],
  ["Bilanço ve gelir tablosu / mali tablolar", /bilanço|gelir tablosu|mali tablo/i, 1],
  ["Aylık prim ve hizmet belgesi (SGK bildirgesi)", /prim ve hizmet belgesi|muhtasar ve prim hizmet beyannames/i, 1],
  ["Fatura, proforma fatura veya harcama belgeleri", /proforma|fatura|harcama belge|ödeme belge/i, 1],
  ["İhracat beyannamesi / gümrük belgeleri", /ihracat beyannames|gümrük beyannames|gümrük belge/i, 1],
  ["Yatırım teşvik belgesi", /yatırım teşvik belges/i],
  ["Kapasite raporu", /kapasite rapor/i, 1],
  ["Başvuru formu / iş planı / proje önerisi", /iş planı|proje öneri formu|başvuru formu/i, 1],
  ["Proje bütçesi / bütçe formu", /bütçe formu|bütçe tablosu|maliyet tablosu|gider tablosu/i, 1],
  ["Özgeçmiş / diploma (proje ekibi)", /özgeçmiş|diploma|mezuniyet belges/i, 1],
  ["Çiftçi Kayıt Sistemi (ÇKS) kaydı", /çiftçi kayıt sistemi|\bçks\b/i],
  ["Tapu, kira sözleşmesi veya tahsis belgesi", /tapu|kira sözleşmes|tahsis belges/i, 1],
  ["Taahhütname / beyan formu", /taahhütname|taahhüt belges|beyan formu/i, 1],
  ["Sözleşme veya hizmet alım belgeleri", /hizmet sözleşmes|danışmanlık sözleşmes|alım sözleşmes/i, 1],
  ["Turizm işletme belgesi", /turizm (işletme|yatırım) belges/i, 1],
  ["Ar-Ge / tasarım merkezi belgesi", /ar-?ge merkezi belges|tasarım merkezi belges/i, 1],
  ["E-imza", /e-?imza|elektronik imza/i]
];
// Belge olarak istendiğini gösteren ifadeler (1 işaretli desenlerde aynı cümlede aranır)
const SUNUM_RE = /sunul|sunma|ibraz|ekle(n|y)|ekinde|yüklen|istenir|istenecek|istenmekte|talep edil|gerekli belge|başvuru belge|ile birlikte|aslı|fotokopi|onaylı|teslim|gönderil|belgelendiril/i;
function istenenBelgeler(x) {
  const metinler = [...((x.resmi && x.resmi.bolumler) || []).map(b => b.metin), x.sayfa && x.sayfa.metin, x.sade && Object.values(x.sade).flat().filter(v => typeof v === "string").join("\n")].filter(Boolean).join("\n");
  const cumleler = metinler.split(/\n+|(?<=[.!?;])\s+/).map(s => s.replace(/^[•–\-\s]+/, "").trim()).filter(s => s.length > 12);
  const out = [];
  for (const [ad, re, baglam] of BELGE_DESEN) {
    const c = cumleler.find(s => re.test(s) && (!baglam || SUNUM_RE.test(s)));
    if (c) out.push({ ad, cumle: c.length > 320 ? c.slice(0, c.search(re) + 200).replace(/\s+\S*$/, "") + " …" : c });
  }
  return out;
}

/* ---------- Hedef kitle: resmi "Kimler yararlanabilir?" metninden kimlerin başvurabileceği ---------- */
/* Resmi "Kimler yararlanabilir?" metninden hedef kitle. Dönen küme: bu programa kimler başvurabilir.
   null => metin genel ("Şirketler", "gerçek veya tüzel kişiler") ya da metin yok: herkese gösterilir. */
function hedefKitle(x) {
  const ham = x.resmi && (x.resmi.bolumler.find(b => b.baslik.startsWith("Kimler")) || {}).metin;
  if (!ham) return null;
  // Kuruluş adları ("İhracatçılar Birliği", "İhracatçılar Meclisi") hedef kitle sanılmasın
  const k = ham.replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase()
    .replace(/(türkiye )?ihracatçı(lar|ları)? (birliği|birlikleri|meclisi)|ihracatçılar birlik/g, " ");
  const K = new Set();
  const var_ = (...w) => w.some(s => k.includes(s));
  // "İşbirliği kuruluşları (TİM, TOBB, ihracatçı birlikleri, OSB...)" ile başlayan programlara yalnızca bu kuruluşlar başvurur
  if (/^[•\s]*(i̇|i)şbirliği kuruluşlar|^[•\s]*iş birliği kuruluşlar/.test(k)) return new Set(["isbirligi"]);
  if (var_("işbirliği kuruluş", "iş birliği kuruluş")) K.add("isbirligi");
  if (var_("çiftçi", "yetiştirici", "üretici belgesi", "hayvan bilgi sistemi", "su ürünleri bilgi sistemi", "orman köylü", "üretici örgüt", "tarımsal amaçlı örgüt")) K.add("ciftci");
  if (var_("özel sektör işveren", "istihdam eden işveren")) K.add("isveren");
  if (var_("ihracatçı", "ihracata yönelik", "imalatçı-ihracatçı", "döviz kazandırıcı", "ihracat yapan", "ihraç", "döviz karşılığı", "yurt dışında yerleşiklere")) K.add("ihracatci");
  if (var_("serbest bölge")) K.add("serbest");
  if (var_("müteahhit")) K.add("muteahhit");
  if (var_("turizm yatırım", "turizm sektör", "seyahat acenta", "konaklama", "turizm işletme")) K.add("turizm");
  if (var_("film yönetmen", "yapımcı", "medya hizmet", "yayıncı", "yayımcı", "kültür girişimi", "senaryo")) K.add("medya");
  if (var_("nakliyat", "lojistik işletme", "taşıma organizatör")) K.add("lojistik");
  if (var_("gemi inşa")) K.add("gemi");
  if (var_("dış ticaret sermaye", "sektörel dış ticaret")) K.add("dts");
  if (var_("kooperatif")) K.add("kooperatif");
  if (var_("kamu kurum", "yükseköğretim", "belediye", "araştırmacı", "doktora", "eğitim ve araştırma hastane", "köy tüzel", "dernek", "vakıf") || /üniversite(?!\s*(öğrenci|mezun))/.test(k)) K.add("kamu");
  // Genel ifade varsa (ör. "Şirketler", "gerçek veya tüzel kişiler", "firma") her işletme de başvurabilir
  if (/(^|[\s•,;])(şirketler|tüzel firmalar)\b/.test(k) || var_("gerçek veya tüzel kişi", "gerçek ve tüzel kişi", "sermaye şirket", "özel kuruluş", "özel sektör kuruluş", "kobi", "sanayi kuruluş", "ticari faaliyette bulunan şirket", "yerleşik şirket", "yerleşik firma", "firmalar başvurabilir", "tasarımcı şirket", "gelir ve kurumlar vergisi mükellef", "en az biri işletme", "tüzel kişi statüsündeki firma")) K.add("genel");
  return K.size && !K.has("genel") ? K : null;
}
/* Programın faaliyet türü. Resmi platform programların neredeyse hiçbirine sektör yazmadığı için
   "kimler yararlanabilir", ad ve özet metninden çıkarılır:
   - uretim: yalnızca mal/ürün üreten işletmelere açık (imalatçı, sanayi işletmesi, teknolojik ürün…);
     metinde hizmet, müteahhitlik, döviz kazandırıcı faaliyet ya da "tüm sektörler" geçiyorsa bu kısıt konmaz.
   - arge: Ar-Ge / araştırma / yenilik programı. Adı dışında metni olmayan bu programlar toplayıcıda
     varsayılan "yatırım" hedefini alıyordu; makine-tesis yatırımı geçmiyorsa bu hedef kaldırılır. */
const kucukHarf = s => String(s || "").replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase();
function programMetni(x) {
  const kim = (x.resmi && (x.resmi.bolumler.find(b => b.baslik.startsWith("Kimler")) || {}).metin) || "";
  return kucukHarf([x.ad, x.ozet, kim, (x.kosullar || []).join(" "), x.sade ? JSON.stringify(x.sade) : ""].join(" "));
}
const ARGE_RE = /ar-ge|araştırma|inovasyon|yenilik|teknoloji transfer|eureka|ufuk avrupa|horizon|ufuk2020|mentor|teknoloji merkezi|tekmer|patent/;
const URETIM_RE = /imalatçı|mal üreten|sanayi hamlesi|üretim tesis|imalat sanayi|sanayi işletme|stratejik ürün|teknolojik ürün|verimlilik artırıcı|tüketim malı|ihraç edilecek mal|üretim yetkinli|katma değeri yüksek ürün/;
const HIZMET_DE_RE = /hizmet sektör|hizmet ihracat|hizmet işletme|hizmet sunan|hizmet veren|müteahhit|döviz kazandırıcı|tüm ihracatçılar|tüm sektör|sektör ve büyüklüğüne bakılmaksızın|her sektör/;
const YATIRIM_RE = /makine|tesis|yatırım|ekipman/;
const URETEN_SEKTOR = ["imalat", "tarim", "enerji", "bilisim"];
function ogrenciBursu(x) { return /\/burslar\//.test(x.url || "") || /\bburs/.test(kucukHarf(x.ad)); }
// Programın tüm metni (resmi bölümler + kurum sayfası + sade anlatım), küçük harfle
function tumMetin(x) {
  return kucukHarf([x.ad, x.ozet, ...((x.resmi && x.resmi.bolumler) || []).map(b => b.metin), (x.sayfa && x.sayfa.metin) || "",
    x.sade ? Object.values(x.sade).flat().filter(v => typeof v === "string").join(" ") : ""].join(" ")).replace(/\s+/g, " ");
}
/* Ölçek kısıtı resmi metinden okunur:
   - KOSGEB programları, adında KOBİ geçenler ve "KOSGEB veri tabanına kayıtlı / KOBİ olması" şartı arayanlar yalnızca KOBİ'lere açıktır;
   - "işletme sınıfının küçük veya orta" diyenler mikro işletmeleri de dışarıda bırakır;
   - metin büyük işletmeleri ya da KOBİ dışını da sayıyorsa (ör. "KOBİ dışı işletmeler", "büyük ölçekli", "tüm ihracatçılar") kısıt kaldırılır. */
const KOBI_SART_RE = /kosgeb veri ?taban|kobi olması|kobi niteliğinde olma|mikro, küçük ve orta ölçekli işletmeler desteklenir|işletme sınıfının (mikro|küçük)/;
const BUYUK_DE_RE = /kobi dışı|büyük ölçekli|büyük firma|büyük işletme|diğer işletmeler|kobi sınıfında yer almayan|tüm ihracatçılar|sanayi kuruluşları|tüm işletmeler|ölçeğine bakılmaksızın|büyüklüğüne bakılmaksızın|imalatçı-ihracatçı/;
const TUM_OLCEK = ["mikro", "kucuk", "orta", "buyuk"];
function olcekUygula(x) {
  const t = tumMetin(x), ad = kucukHarf(x.ad);
  const kobiOzel = (x.kurum === "KOSGEB" || /\bkobi/.test(ad) || KOBI_SART_RE.test(t)) && !BUYUK_DE_RE.test(t);
  if (kobiOzel) x.olcek = /işletme sınıfının küçük veya orta/.test(t) ? ["kucuk", "orta"] : ["mikro", "kucuk", "orta"];
  else if (!x.olcek.includes("buyuk") && BUYUK_DE_RE.test(t)) x.olcek = TUM_OLCEK.slice();
}
/* İhracata yönelik programlar: metin "ihracatçı" / "ihracat yapan" diye kimin başvurabileceğini yazıyorsa ihracat yapmak gerekir;
   "ihracata yönelik mal üreten" ya da "döviz kazandırıcı" da sayılıyorsa henüz ihracat yapmayan üretici de girebilir. */
const IHRACATCI_RE = /ihracatçı|ihracat yapan|ihracatı gerçekleştir|fiili ihracat|ihracat yapmış|ihracat performans/;
const IHRACAT_YOLU_RE = /ihracata yönelik mal üreten|döviz kazandırıcı|ihracata hazırlık|ihracata başla/;
function ihracatUygula(x) {
  if (!(x.amac || []).includes("ihracat")) { x._ihracat = ""; return; }
  const kim = kucukHarf(kimMetni(x) || "");
  x._ihracat = IHRACATCI_RE.test(kim) && !IHRACAT_YOLU_RE.test(kim) ? "sart" : "yonelik";
}
/* Üst limit ve destek oranı resmi metinden okunur (veride yoksa).
   Yalnızca destek/kredi sınırı olarak yazılan tutarlar alınır ("proje başına … TL'ye kadar desteklenir", "kredi üst limiti …");
   program toplam bütçesi, "… üzeri" eşikleri ve SGK prim tavanları alınmaz. TL dışı tutarlar hesaplamaya girmez, yalnızca metin olarak gösterilir. */
const PARA = "(TL|₺|Türk Lirası|ABD Doları|ABD dolar\\w*|dolar\\w*|Avro|Euro)";
const SAYI = "([\\d.]+(?:,\\d+)?)\\s*(milyar|milyon|bin)?\\s*";
const LIMIT_RE = [
  new RegExp("(?:(proje|şirket|faaliyet|firma|işletme|birim|marka|katılımcı|yararlanıcı|başvuru)\\s+(?:başına|bazında)\\s+)?(?:(yıllık|aylık)\\s+)?(?:en fazla\\s+|azami\\s+)?" + SAYI + PARA + "\\s*[’'`]?\\s*(?:ye|ya|ne|na|e|a)?\\s+kadar(?!\\s+olan)", "i"),
  new RegExp("(?:kredi(?:nin)?|program|kefalet)\\s+üst\\s+limiti\\s*(?:döviz ve TL olarak\\s*)?(?:toplam\\s*)?" + SAYI + PARA, "i"),
  new RegExp("(?:(proje|şirket|faaliyet|firma|işletme|birim|marka)\\s+başına\\s+)?(?:(yıllık|aylık)\\s+)?en fazla\\s+" + SAYI + PARA + "(?=[^.;•]{0,40}(destek|hibe|kredi|tutarında|ödenir|karşılanır))", "i"),
  // "YLDA başına en fazla 60.000.000 Türk Lirası" gibi: herhangi bir "… başına en fazla" ifadesi
  new RegExp("([A-ZÇĞİÖŞÜa-zçğıöşü]{2,})\\s+başına\\s+(?:(yıllık|aylık)\\s+)?en fazla\\s+" + SAYI + PARA, "i")
];
const LIMIT_DISLA = /toplam bütçe|bütçesi üst sınırı|\büzeri\b|prime esas|program bazında|anapara bakiye|olan projeler|programının yürütülmesi|ihracatçılar meclisi ve birlik/i;
function tutarSayi(s, carpan) {
  const n = carpan ? parseFloat(s.replace(/\./g, "").replace(",", ".")) : parseFloat(s.replace(/\./g, "").replace(",", "."));
  return n * ({ milyar: 1e9, milyon: 1e6, bin: 1e3 }[(carpan || "").toLowerCase()] || 1);
}
function tutarUygula(x) {
  const bol = ((x.resmi && x.resmi.bolumler) || []).filter(b => !/^Kimler|^Başvuru (yeri|dönemi)|^İletişim/.test(b.baslik)).map(b => b.metin);
  const metin = [...bol, x.sayfa && x.sayfa.metin, x.sade && [].concat(x.sade.tutar || []).join("\n")].filter(Boolean).join("\n");
  const cumleler = metin.split(/\n+|(?<=[.;])\s+(?=[A-ZÇĞİÖŞÜ•])/).filter(s => !LIMIT_DISLA.test(s));
  if (!x.ust_limit && !x.ust_limit_metin) {
    // Tüm kalemlerdeki sınırlar toplanır; en yükseği gösterilir (birden çok kalem varsa "kaleme göre değişir" notu düşülür)
    const bulunan = [];
    for (const s of cumleler) {
      const gorulen = new Set();
      for (const re of LIMIT_RE) for (const m of s.matchAll(new RegExp(re.source, "gi"))) {
        if ([...gorulen].some(i => Math.abs(i - m.index) < 40)) continue; gorulen.add(m.index);
        const g = m.slice(1).filter(v => v !== undefined);
        const para = g.find(v => new RegExp("^" + PARA + "$", "i").test(v)), sayiI = g.findIndex(v => /^[\d.]+(,\d+)?$/.test(v));
        const carpan = /^(milyar|milyon|bin)$/i.test(g[sayiI + 1] || "") ? g[sayiI + 1] : "";
        const tutar = tutarSayi(g[sayiI], carpan);
        if (!tutar || tutar < 1000) continue;
        const birim = g.find(v => /^(proje|şirket|faaliyet|firma|işletme|birim|marka|katılımcı|yararlanıcı|başvuru)$/i.test(v)), donem = g.find(v => /^(yıllık|aylık)$/i.test(v));
        bulunan.push({ tutar, tl: /^(TL|₺|Türk Lirası)$/i.test(para), avro: /avro|euro/i.test(para), not: [birim && kucukHarf(birim) + " başına", donem && kucukHarf(donem)].filter(Boolean).join(", "), s: s.slice(Math.max(0, m.index - 140), m.index + m[0].length + 40) });
      }
    }
    const tlL = bulunan.filter(b => b.tl), secim = (tlL.length ? tlL : bulunan).sort((a, b) => b.tutar - a.tutar)[0];
    if (secim) {
      const farkli = new Set((tlL.length ? tlL : bulunan).map(b => b.tutar)).size > 1;
      x.ust_limit_not = [secim.not, farkli && "kaleme göre değişir"].filter(Boolean).join(" · ");
      if (secim.tl) x.ust_limit = Math.round(secim.tutar);
      else { const n = secim.tutar; x.ust_limit_metin = `${n >= 1e9 ? (n / 1e9).toLocaleString("tr-TR") + " milyar" : n >= 1e6 ? (n / 1e6).toLocaleString("tr-TR") + " milyon" : n.toLocaleString("tr-TR")} ${secim.avro ? "avro" : "ABD doları"}`; }
      x._limit_kaynak = secim.s.trim().slice(0, 300);
    }
  }
  // Destek oranı: hibe/teşvik metninde "%50 oranında" gibi; birden çok oran varsa en düşüğü (hesap temkinli olsun)
  if (!x.destek_orani && x.tur !== "kredi") {
    const oranlar = [...metin.matchAll(/%\s*(\d{1,3})\s*(?:’?[uü]?|'?[uü]?)?\s*(?:oranında|oranına kadar|hibe|geri ödemesiz)/gi)].map(m => +m[1]).filter(n => n > 0 && n <= 100);
    if (oranlar.length) {
      x.destek_orani = Math.min(...oranlar);
      const enc = Math.max(...oranlar);
      if (enc !== x.destek_orani && !x.oran_metin) x.oran_metin = `%${x.destek_orani}–%${enc} (kaleme göre)`;
    }
  }
}
/* Firma yaşı sınırı: "kuruluşundan itibaren X yılı geçmemiş", "son X yıl içinde kurulmuş", "X yaşından küçük işletme" gibi ifadeler */
const YAS_RE = [
  /kurul(?:uş(?:un)?dan|duğu tarihten|uş tarihinden) itibaren\s*(\d{1,2})\s*yıl(?:ı|ını)?\s*(?:geçmemiş|doldurmamış|aşmamış)/i,
  /son\s*(\d{1,2})\s*yıl\s*içinde\s*(?:kurulmuş|kurulan|tescil edilmiş|faaliyete başlamış)/i,
  /(\d{1,2})\s*yaşından\s*(?:küçük|genç)\s*(?:işletme|şirket|firma)/i,
  /kuruluşunun\s*(\d{1,2})\.?\s*yılını\s*doldurmamış/i
];
function firmaYasUygula(x) {
  if (x.firma_yasi_max) return;
  const t = kimMetni(x) + "\n" + ((x.resmi && x.resmi.bolumler) || []).map(b => b.metin).join("\n");
  for (const re of YAS_RE) { const m = t.match(re); if (m && !/şartı aranmaksızın/.test(t.slice(m.index, m.index + 160))) { x.firma_yasi_max = +m[1]; return; } }
}
function faaliyetUygula(x) {
  olcekUygula(x); ihracatUygula(x); tutarUygula(x); firmaYasUygula(x);
  const t = programMetni(x);
  x._uretim = URETIM_RE.test(t) && !HIZMET_DE_RE.test(t);
  // Ad/özette müteahhitlik geçiyorsa (ör. Eximbank alıcı kredileri) program yurt dışında müteahhitlik veya gemi inşa yapan firmalar içindir
  x._muteahhit = /müteahhit/.test(kucukHarf([x.ad, x.ozet].join(" ")));
  if (ARGE_RE.test(t)) {
    const yat = YATIRIM_RE.test(kucukHarf([x.ad, x.ozet].join(" ")));
    let a = (x.amac || []).filter(k => yat || x.tur === "kredi" || (k !== "yatirim" && k !== "finansman"));
    if (!a.includes("arge")) a.unshift("arge");
    x.amac = a;
  }
}
/* İşletmenin özellikleri (uygunluk testi): hangi kitlelere giriyor? */
function profilKitle(p) {
  const S = new Set();
  const tip = p.isletmeTipi || "sirket";
  if (tip === "ciftci") S.add("ciftci");
  if (tip === "kooperatif") { S.add("kooperatif"); S.add("ciftci"); }
  if (tip === "isbirligi") S.add("isbirligi");
  if (tip === "kamu") S.add("kamu");
  if (p.ihracat) S.add("ihracatci");
  if ((Number(String(p.calisan || 0).replace(/\D/g, "")) || 0) > 0 || (p.calisanAralik && p.calisanAralik !== "0")) S.add("isveren");
  (p.ozelDurum || []).forEach(d => S.add(d));
  return S;
}
/* Bakanlığın alanı veya program adı belirli bir sektörü gösteriyorsa (ör. Tarım ve Orman Bakanlığı -> tarım) */
function alanSektor(x) {
  const k = (x.kurum || "").toLowerCase(), a = (x.ad || "").replace(/İ/g, "i").toLowerCase();
  if (k.includes("tarım ve orman")) return ["tarim"];
  if (/serbest bölge/.test(a)) return ["serbest"];
  if (/tgb|teknopark|teknoloji geliştirme bölge|ar-ge ve tasarım merkez/.test(a)) return ["argemerkezi"];
  if (/dernek|vakıf|belediye/.test(a)) return ["kamu"];
  if (/turizm/.test(a)) return ["turizm"];
  if (/sinema|film|dizi|yayım|yayın|eser|kültür varlığı|kültür yatırım|kültür girişim/.test(a)) return ["medya"];
  if (k.includes("kültür ve turizm")) return ["medya", "turizm"];
  if (/gemi|yat sektör/.test(a)) return ["gemi"];
  if (/bilişim/.test(a)) return ["bilisim"];
  return null;
}
function kitleUyar(x, p) {
  const S = profilKitle(p);
  const sek = alanSektor(x);
  if (sek && !sek.some(s => (p.sektorler || []).includes(s) || S.has(s) || (s === "tarim" && (S.has("ciftci") || S.has("kooperatif"))))) return false;
  const K = hedefKitle(x); if (!K) return true;
  for (const k of K) if (S.has(k)) return true;
  return false;
}
const KITLE_AD = { isbirligi: "işbirliği kuruluşları (TİM, TOBB, OSB, ihracatçı birlikleri…)", ciftci: "çiftçi kayıt sistemine kayıtlı üreticiler",
  isveren: "sigortalı çalışanı olan özel sektör işverenleri", ihracatci: "ihracatçılar ve ihracata yönelik üreticiler", serbest: "serbest bölge kullanıcıları",
  muteahhit: "yurt dışında müteahhitlik yapan firmalar", turizm: "turizm belgeli işletmeler", medya: "film, medya, yayın ve kültür işletmeleri",
  lojistik: "uluslararası nakliyat ve lojistik firmaları", gemi: "gemi inşa firmaları", dts: "dış ticaret şirketleri", kooperatif: "kooperatifler",
  kamu: "kamu kurumları, üniversiteler, dernek ve vakıflar", argemerkezi: "Ar-Ge/tasarım merkezi veya teknopark firmaları", tarim: "tarım sektörü", bilisim: "bilişim sektörü" };
function kitleMetni(x) { const s = new Set([...(alanSektor(x) || []), ...(hedefKitle(x) || [])]); return s.size ? [...s].map(k => KITLE_AD[k] || k).join("; ") : ""; }

/* "Kontrol et" notları: resmi "Kimler yararlanabilir?" metninde, sistemin emin olamadığı ama atlanmaması
   gereken şartlar. Bunlar desteği ELEMEZ; yalnızca "Kontrol et" diye işaretler ve şartı gösterir. */
function kimMetni(x) {
  const b = (x.resmi?.bolumler || []).find(k => /^Kimler/i.test(k.baslik));
  return b ? b.metin : (x.sayfa?.metin || "").slice(0, 1500);
}
function cumleBul(t, re) { const m = t.match(re); if (!m) return ""; const i = t.lastIndexOf("\n", m.index) + 1, j = t.indexOf("\n", m.index); let c = t.slice(i, j < 0 ? undefined : j).replace(/^[•\-\s]+/, "").trim(); return c.length > 200 ? c.slice(0, 200).replace(/\s+\S*$/, "") + "…" : c; }
const K_KURUM = /yükseköğretim kurum|üniversitelerde|teknoloji transfer(i)? (ofis|faaliyet|profesyonel)|uygulayıcı kuruluş|kamu kurum(?:ları)?\s+(?:ve|ile)|müşteri kurum/i;
const K_KURUM_AD = /uygulayıcı kuruluş|teknoloji transferi profesyoneli|kapasite artırılması|kamu kurumları|teknoloji merkezi destek/i;
const K_IMALAT = /C[-–\s]*İmalat sektöründe/i;
const K_FIRMA = /şirket|firma|işletme|kobi|girişimci|sanayici|ihracatçı|işveren/i;
const K_ESIK = /(asgari|en az)\s*\(?[A-Z]*\)?\s*[\d.,]+\s*(milyar|milyon)|[\d.,]+\s*(milyar|milyon)\s*(TL|ABD doları|dolar|avro|euro)?\s*(ve )?üzeri/i;
const K_YAS = /\d{2}\s*yaşını\s*doldur/i;
const K_BUYUK = /büyük ölçekli (kuruluş|işletme|firma)/i;
const K_ARASTIRMACI = /yürütücü ve araştırmacı/i;
const K_FIRMA_YAS = /\d+\s*[-–]\s*\d+\s*yaş aralığındaki işletme/i;
function kontrolNotlari(x, p) {
  const t = kimMetni(x), n = [];
  if (!p || !t && !K_KURUM_AD.test(x.ad)) return n;
  if (p.isletmeTipi !== "kamu" && (K_KURUM_AD.test(x.ad) || K_KURUM.test(t) && !K_FIRMA.test(t)))
    n.push("Bu çağrı üniversite, kamu kurumu veya uygulayıcı kuruluşlara yönelik görünüyor; şirketlerin başvurup başvuramayacağını resmi metinden kontrol edin.");
  if (K_ARASTIRMACI.test(t)) n.push("Başvuru proje ekibi (yürütücü ve araştırmacılar) üzerinden yapılıyor: " + cumleBul(t, K_ARASTIRMACI));
  if (K_ESIK.test(t)) n.push("Yüksek bir alt sınır var: " + cumleBul(t, K_ESIK));
  if (K_YAS.test(t)) n.push("Yaş şartı var: " + cumleBul(t, K_YAS));
  if (K_IMALAT.test(t) && (p.sektorler || []).length && !p.sektorler.includes("imalat")) n.push("Yalnızca imalat sektöründeki (NACE C) işletmeler başvurabiliyor: " + cumleBul(t, K_IMALAT));
  if (K_FIRMA_YAS.test(t)) n.push("İşletmenin kuruluş yaşına bağlı şart var: " + cumleBul(t, K_FIRMA_YAS));
  if (p.olcek !== "buyuk" && K_BUYUK.test(t)) n.push("Metin büyük ölçekli kuruluşları öne çıkarıyor: " + cumleBul(t, K_BUYUK));
  return n;
}
function check(x, p) {
  const r = []; if (!p) return { level: "none", r, score: 0 };
  const yil = new Date().getFullYear();
  if (p.olcek) r.push({ hard: true, ok: x.olcek.includes(p.olcek), t: "Ölçek: " + x.olcek.map(o => OLCEK[o]).join(", ") });
  if (p.sektorler && p.sektorler.length) r.push({ hard: true, ok: x.sektor.includes("tumu") || x.sektor.some(s => p.sektorler.includes(s)), t: "Sektör: " + x.sektor.map(s => SEKTOR[s] || s).join(", ") });
  if (p.il) r.push({ hard: true, ok: x.il.includes("tumu") || x.il.includes(p.il), t: "Bölge: " + (x.il.includes("tumu") ? "Türkiye geneli" : x.il.join(", ")) });
  if (x._muteahhit && !hedefKitle(x)) r.push({ hard: true, kitle: true, ok: (p.sektorler || []).includes("insaat") || (p.ozelDurum || []).some(d => d === "muteahhit" || d === "gemi"), t: "Kimler başvurabilir: müteahhitlik veya gemi inşa firmaları" });
  if (x._uretim && p.sektorler && p.sektorler.length) {
    const uretici = p.sektorler.some(s => URETEN_SEKTOR.includes(s));
    // Metin üreticilerin yanında ihracatçıları da sayıyorsa (ör. "ihracatçılar ve imalatçılar") emin değiliz: eleme, kontrol ettir
    if (!uretici && /ihracatçı/i.test(kimMetni(x))) r.push({ hard: false, kontrol: true, ok: false, t: "Metin üretici/imalatçı işletmeleri ve ihracatçıları sayıyor; sizin faaliyetinizin kapsama girip girmediğini resmi metinden kontrol edin." });
    else r.push({ hard: true, kitle: true, ok: uretici, t: "Faaliyet: mal veya ürün üreten işletmeler (imalat, tarım, enerji, yazılım)" });
  }
  // Kadın girişimcilere özel destekler: son adımda "Kadın girişimciyiz" işaretlenmediyse uymaz (adım tamamlanmadıysa kontrol ettirir)
  if (x.kadin_girisimci) {
    const t = "Kimler başvurabilir: kadın girişimciler (işletmenin sahibi ya da ortaklarının en az yarısı kadın; bazı ürünlerde kadın yönetici yeterli)";
    if (p.isletmeTipi) r.push({ hard: true, kitle: true, ok: (p.ozelDurum || []).includes("kadin"), t });
    else r.push({ hard: false, kontrol: true, ok: false, t });
  }
  if (x.kooperatif && p.isletmeTipi) r.push({ hard: true, kitle: true, ok: p.isletmeTipi === "kooperatif", t: "Kimler başvurabilir: kooperatifler" });
  if (x.firma_yasi_max && num(p.kurulusYili)) r.push({ hard: true, ok: yil - num(p.kurulusYili) <= x.firma_yasi_max, t: `İşletmenin en fazla ${x.firma_yasi_max} yıllık olması` });
  if (x.firma_yasi_min && num(p.kurulusYili)) r.push({ hard: true, ok: yil - num(p.kurulusYili) >= x.firma_yasi_min, t: `İşletmenin en az ${x.firma_yasi_min} yıllık olması` });
  if (x.ihracat_gerekli) r.push({ hard: false, ok: !!p.ihracat, t: "İhracat yapıyor olmak" });
  // Son adımı tamamlamış ve "ihracat yapıyoruz" demeyen kullanıcı: ihracata yönelik destekler "Uygun olabilir" çıkmaz
  else if (x._ihracat && p.isletmeTipi && !p.ihracat) {
    if (x._ihracat === "sart") r.push({ hard: false, ok: false, t: "Metne göre ihracat yapan firmalara yönelik; ihracat yapmadığınızı belirttiniz." });
    else r.push({ hard: false, kontrol: true, ok: false, t: "İhracata yönelik bir destek; ihracat yapmadığınızı belirttiniz. Henüz ihracat yapmayan şirketlerin başvurup başvuramayacağını resmi metinden kontrol edin." });
  }
  if (p.isletmeTipi && kitleMetni(x)) {
    const uyar = kitleUyar(x, p), calisanYok = !String(p.calisan ?? "").trim() && !p.calisanAralik;
    if (!uyar && calisanYok && (hedefKitle(x) || new Set()).has("isveren")) r.push({ hard: false, kontrol: true, ok: false, t: "Sigortalı çalışanı olan işverenlere yönelik; çalışan sayınızı girmediğiniz için kontrol edin." });
    else r.push({ hard: true, ok: uyar, kitle: true, t: "Kimler başvurabilir: " + kitleMetni(x) });
  }
  if (p.borcYok === false) r.push({ hard: false, ok: false, t: "Vergi ve SGK borcu olmaması (çoğu destekte şart)" });
  kontrolNotlari(x, p).forEach(t => r.push({ hard: false, kontrol: true, ok: false, t }));
  const hardFail = r.some(c => c.hard && !c.ok), softFail = r.some(c => !c.hard && !c.ok && !c.kontrol), kontrol = r.some(c => c.kontrol);
  const level = !r.length ? "none" : hardFail ? "no" : softFail ? "mid" : kontrol ? "kontrol" : "ok";
  const overlap = (x.amac || []).filter(a => (p.amaclar || []).includes(a)).length;
  return { level, r, score: ({ ok: 100, kontrol: 70, mid: 60, none: 40, no: 0 })[level] + overlap * 12 + (x.il.includes("tumu") ? 0 : 6) };
}
const LEVEL_TAG = { ok: `<span class="tag t-ok">Uygun olabilir</span>`, kontrol: `<span class="tag t-kontrol">Kontrol et</span>`, mid: `<span class="tag t-mid">Kısmen uygun</span>`, no: `<span class="tag t-no">Uygun değil</span>`, none: "" };
function daysLeft(s) { return s ? Math.ceil((new Date(s + "T23:59") - new Date()) / 864e5) : null; }

/* ---------- Kural tabanlı iş fikri analizi (yapay zekâ yoksa) ---------- */
const KURAL_SEKTOR = { imalat: ["üret", "imalat", "fabrika", "atölye", "makine", "mobilya", "tekstil", "döküm", "metal", "plastik", "cnc"], tarim: ["tarım", "gıda", "süt ", "sera", "hayvan", "zeytin", "fındık", "çiftlik", "un fabrika", "arıcılık"], bilisim: ["yazılım", "uygulama", "web", "e-ticaret", "dijital", "saas", "oyun", "yapay zek"], turizm: ["otel", "pansiyon", "turizm", "tur ", "konaklama"], enerji: ["güneş", " ges", "enerji", "rüzgar", "şarj"], saglik: ["sağlık", "klinik", "medikal", "tıbbi", "eczane"], ticaret: ["mağaza", "toptan", "perakende", "satış"], hizmet: ["danışmanlık", "hizmet", "ajans", "eğitim"], insaat: ["inşaat", "yapı market", "yapı malzeme", "yapı sektör", "müteahhit", "konut"], lojistik: ["lojistik", "nakliye", "kargo", "depo"] };
const KURAL_AMAC = { yatirim: ["makine", "tesis", "kapasite", "yatırım", "cnc", "hat ", "ekipman"], arge: ["ar-ge", "arge", "yeni ürün", "patent", "inovasyon", "geliştir", "prototip"], dijital: ["dijital", "yazılım", "e-ticaret", "otomasyon", "erp", "web"], ihracat: ["ihracat", "yurt dışı", "yurtdışı", "export", "avrupa", "fuar"], istihdam: ["personel", "eleman", "istihdam", "çalışan al", "işe al", "eğitim"], finansman: ["kredi", "finansman", "nakit", "sermaye", "borç"], yesil: ["enerji", "güneş", "ges", "verimlilik", "atık", "yeşil", "karbon"], kurulus: ["yeni kurdu", "yeni kurulan", "kuruluş", "büyü"] };
function ruleAnalyze(t) {
  const s = low(t);
  const sek = Object.entries(KURAL_SEKTOR).filter(([, w]) => w.some(x => s.includes(x))).map(([k]) => k).slice(0, 2);
  const am = Object.entries(KURAL_AMAC).filter(([, w]) => w.some(x => s.includes(x))).map(([k]) => k);
  return { ozet: "", sektorler: sek, amaclar: am.length ? am : ["yatirim", "finansman"], nace_onerisi: "", ipucu: "", kaynak: "kural" };
}

/* İşini anlatan metinden testin sonraki adımlarını otomatik dolduracak bilgiler:
   çalışan sayısı, kuruluş yılı (ya da "5 yıldır"), il, ciro, ihracat, kadın girişimci, şirket türü, başvuran tipi.
   Yalnızca metinde açıkça geçenler döner; bulunamayan alan boş kalır. */
function metinBilgi(t) {
  const s = low(t || "").replace(/[’'`´]/g, "'"), buYil = new Date().getFullYear(), r = {};
  const SAYI = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, onbir: 11, oniki: 12, onbeş: 15, yirmi: 20, otuz: 30, kırk: 40, elli: 50, yüz: 100 };
  const n = w => /^\d+$/.test(w) ? +w : SAYI[w.replace(/\s+/g, "")] ?? null;
  const SW = "(\\d{1,4}|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on ?bir|on ?iki|on ?beş|on|yirmi|otuz|kırk|elli|yüz)";
  // Çalışan sayısı
  if (/(tek kişi|tek başıma|tek başına|yalnızca ben|sadece ben|bir tek ben|kendi başıma|çalışan(ım|ımız)? yok|personel(im|imiz)? yok|işçi(m|miz)? yok|tek çalışan benim|bireysel olarak)/.test(s)) r.calisan = 0;
  else { const m = s.match(new RegExp(SW + "\\s*(kişi(yle|lik|lık)?|kişilik|çalışan(ımız|ım|la|ımızla)?|personel(imiz|im|le)?|işçi(miz|m|yle)?|eleman(ımız|ım|la)?)\\b")); if (m && n(m[1]) != null && n(m[1]) < 100000) r.calisan = n(m[1]); }
  // Kuruluş yılı: "2018'de kurduk", "2018 yılında kurulan", "5 yıldır", "geçen yıl kurduk", "yeni kurduk"
  const yil = s.match(/\b(19[5-9]\d|20[0-4]\d)\s*('?\s*(de|da|te|ta|den|dan|ten|tan)\b|yılında|senesinde|yılından beri|senesinden beri|tarihinde|kuruluş|kurul|beri)/);
  const kurYil = s.match(/kuruluş(umuz)?( yılı(mız)?)?[:\s]+(19[5-9]\d|20[0-4]\d)/);
  const sure = s.match(new RegExp(SW + "\\s*(yıl|sene)(dır|dir|dur|dür|dan beri|den beri|lık|lik)\\b"));
  if (kurYil) r.kurulusYili = +kurYil[4];
  else if (yil && +yil[1] <= buYil) r.kurulusYili = +yil[1];
  else if (/yeni (kurdu|kurul|açt)|(bu (yıl|sene))[^.]{0,40}?(kurdu|kurul|açt)/.test(s)) r.kurulusYili = buYil;
  else if (sure && n(sure[1]) != null && n(sure[1]) < 120 && !/^\s*(bir )?(tecrübe|deneyim|birikim|meslek)/.test(s.slice(sure.index + sure[0].length))) r.kurulusYili = buYil - n(sure[1]);
  else if (/geçen (yıl|sene)[^.]{0,40}?(kur|açt|başla)/.test(s)) r.kurulusYili = buYil - 1;
  else if (/(bu (yıl|sene)|yeni)[^.]{0,40}?(kurdu|kurul|açt|başladı)|yeni kurulan|yeni kurulmuş|yeni açtı/.test(s)) r.kurulusYili = buYil;
  // İl
  // "İstanbul'da", "istanbuldayım", "Ankaradan", "İzmirli", "Bursa'ya" gibi ekli yazımlar da tanınır
  const EK = "(?:'?(?:da|de|ta|te|dan|den|tan|ten|daki|deki|taki|teki|lı|li|lu|lü|ya|ye|a|e|ın|in|un|ün|nın|nin|nun|nün)[a-zçğıöşü]{0,6})?";
  const il = ILLER.find(i => new RegExp("(^|[^a-zçğıöşü])" + low(i) + EK + "(?=$|[^a-zçğıöşü])").test(s));
  if (il) r.il = il;
  // Ciro: "yıllık cirom 3 milyon", "ciromuz 25 milyon TL", "2,5 milyon lira satış"
  const ciro = s.match(/(ciro|satış|hasılat)[^.\d]{0,30}?(\d+(?:[.,]\d+)?)\s*(milyar|milyon|bin)/) || s.match(/(\d+(?:[.,]\d+)?)\s*(milyar|milyon|bin)\s*(tl|lira)?[^.]{0,20}(ciro|satış|hasılat)/);
  if (ciro) { const [sayi, birim] = ciro[1] && /ciro|satış|hasılat/.test(ciro[1]) ? [ciro[2], ciro[3]] : [ciro[1], ciro[2]]; r.ciro = Math.round(parseFloat(sayi.replace(",", ".")) * { milyar: 1e9, milyon: 1e6, bin: 1e3 }[birim]); }
  if (/ihracat (yapıyor|yapmaktayız|ediyoruz)|ihraç ediyoruz|yurt ?dışına (satıyor|satış yapıyor|ihracat)|ihracata (başla|açıl)|ihracat yapmak/.test(s)) r.ihracat = true;
  if (/kadın girişimci|kadın olarak|kadın ortak|sahibi kadın|ben bir kadın|kadınlar olarak/.test(s)) r.kadin = true;
  if (/şahıs (şirket|işletme|firma)/.test(s)) r.sirketTuru = "Şahıs şirketi";
  else if (/limited|ltd\.? ?şti/.test(s)) r.sirketTuru = "Limited şirket";
  else if (/anonim|a\.ş\./.test(s)) r.sirketTuru = "Anonim şirket";
  if (/kooperatif/.test(s)) { r.isletmeTipi = "kooperatif"; r.sirketTuru = r.sirketTuru || "Kooperatif"; }
  else if (/çiftçi|çks|tarla|sera(mız|m)? |hayvancılık yapıyor|arıcılık yapıyor/.test(s)) r.isletmeTipi = "ciftci";
  return r;
}

/* ---------- Yapay zekâ: önizlemede Claude, sitede api/ai.js ---------- */
let _sample;
async function sampler() {
  if (_sample !== undefined) return _sample;
  _sample = null;
  if (window.claude && window.claude.use) { try { _sample = await window.claude.use("sample"); } catch { _sample = null; } }
  return _sample;
}
async function aiAvailable() { return !!(C.AI_ENDPOINT || await sampler()); }
async function ai(task, d) {
  const parse = t => { const c = String(t).replace(/```json|```/g, "").trim(); try { return JSON.parse(c.slice(c.indexOf("{"), c.lastIndexOf("}") + 1)); } catch { return null; } };
  const wantsJSON = task === "analiz" || task === "yorum";
  if (C.AI_ENDPOINT) {
    const r = await fetch(C.AI_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task, data: d }) });
    if (!r.ok) throw new Error("Yapay zekâ şu an yanıt vermiyor.");
    const j = await r.json(); return wantsJSON ? parse(j.text) : j.text;
  }
  const s = await sampler(); if (!s) return null;
  const res = await s(window.PROMPTS[task](d), { modelTier: "default" });
  return wantsJSON ? parse(res.text) : res.text.trim();
}

/* ---------- Dosya indirme ---------- */
async function saveFile(filename, bytes) {
  if (window.claude && window.claude.use) {
    try { const dl = await window.claude.use("downloads"); if (dl) { await dl.save({ filename, data: new Blob([bytes]) }); return true; } }
    catch (e) { if (e && e.code === "declined") return false; }
  }
  const tip = /\.docx$/i.test(filename) ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "application/pdf";
  const url = URL.createObjectURL(new Blob([bytes], { type: tip }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000); return true;
}

/* ---------- PDF: form doldurma ve rapor ---------- */
function loadScript(src) { return new Promise((res, rej) => { if ($$(`script[src="${src}"]`).length) return res(); const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("Kütüphane yüklenemedi")); document.head.append(s); }); }
async function pdfLibs() {
  await loadScript("eklenti/lib/pdf-lib.min.js");
  await loadScript("eklenti/lib/fontkit.umd.min.js");
  return window.PDFLib;
}
async function fonts(doc) {
  doc.registerFontkit(window.fontkit);
  return { r: await doc.embedFont(await asset("assets/fonts/DejaVuSans.ttf")), b: await doc.embedFont(await asset("assets/fonts/DejaVuSans-Bold.ttf")) };
}
const GUESS = [["unvan", "firmaUnvani"], ["vergi_no", "vkn"], ["vkn", "vkn"], ["vergi_daire", "vergiDairesi"], ["yetkili", "yetkili"], ["telefon", "telefon"], ["tel", "telefon"], ["posta", "eposta"], ["mail", "eposta"], ["adres", "adres"], ["il", "il"], ["kurulus", "kurulusYili"], ["nace", "naceKodu"], ["calisan", "calisan"], ["personel", "calisan"], ["ciro", "ciro"], ["satis", "ciro"], ["olcek", "olcekAdi"], ["proje_adi", "projeAdi"], ["amac", "projeAmaci"], ["gerekce", "projeAmaci"], ["mevcut_durum", "mevcutDurum"], ["hedef", "projeHedefleri"], ["risk", "riskler"], ["surdurul", "surdurulebilirlik"], ["tarihce", "isletmeTarihcesi"], ["ozet", "projeOzeti"], ["sure", "projeSuresi"], ["butce", "projeButcesi"], ["talep", "talepTutari"], ["tarih", "bugun"], ["turu", "sirketTuru"]];
const ascii = s => low(s).replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c");

/* Akan metinle çok sayfalı PDF yazar. blocks: {h1|h2|p|small|kv|ul} */
// Görünmez sahiplik izi: üretilen PDF'lerin dosya bilgileri (Dosya > Özellikler)
function pdfImza(doc, kendi = true) {
  const sahip = C.SAHIP || C.SITE_ADI || "FonRota";
  try { doc.setProducer(`${C.SITE_ADI || "FonRota"} © ${new Date().getFullYear()} ${sahip}`); if (kendi) { doc.setCreator(C.SITE_ADI || "FonRota"); doc.setAuthor(sahip); doc.setKeywords([C.SITE_ADI || "FonRota", sahip]); } } catch {}
}
async function writePdf(doc, f, blocks, title) {
  pdfImza(doc, !doc.getAuthor || !doc.getAuthor());
  const { rgb } = window.PDFLib; const W = 595.28, H = 841.89, M = 50; const ink = rgb(.07, .2, .23), mut = rgb(.36, .44, .41), seal = rgb(.72, .51, .16);
  let page, y;
  const newPage = () => { page = doc.addPage([W, H]); page.drawRectangle({ x: 0, y: H - 6, width: W, height: 6, color: seal }); page.drawText((C.SITE_ADI || "FonRota") + "  |  " + title, { x: M, y: H - 30, size: 8.5, font: f.r, color: mut }); y = H - 62; };
  // Satır kaydırma; tek başına sığmayan uzun kelimeler (ör. bağlantılar) harf harf bölünür
  const kir = (w, font, size, width) => { const parts = []; let cur = ""; for (const ch of w) { if (font.widthOfTextAtSize(cur + ch, size) > width && cur) { parts.push(cur); cur = ch; } else cur += ch; } if (cur) parts.push(cur); return parts; };
  const wrap = (text, font, size, width) => { const out = []; String(text).split("\n").forEach(par => { let line = ""; par.split(/\s+/).flatMap(w => font.widthOfTextAtSize(w, size) > width ? kir(w, font, size, width) : [w]).forEach(w => { const t = line ? line + " " + w : w; if (font.widthOfTextAtSize(t, size) > width && line) { out.push(line); line = w; } else line = t; }); out.push(line); }); return out; };
  const yer = (n = 40) => { if (y < M + n) newPage(); };  // madde işareti ile metni aynı sayfada tut
  const text = (t, { font = f.r, size = 10.5, color = ink, x = M, width = W - 2 * M, gap = 4 } = {}) => {
    for (const ln of wrap(t, font, size, width)) { if (y < M + size) newPage(); page.drawText(ln, { x, y, size, font, color }); y -= size + gap; }
  };
  newPage();
  for (const b of blocks) {
    if (b.h1) { text(b.h1, { font: f.b, size: 18, gap: 6 }); y -= 4; }
    if (b.h2) { y -= 10; if (y < M + 60) newPage(); text(b.h2, { font: f.b, size: 13, gap: 5 }); page.drawLine({ start: { x: M, y: y + 12 }, end: { x: W - M, y: y + 12 }, thickness: .6, color: rgb(.83, .86, .85) }); y -= 8; }
    if (b.p) { text(b.p); y -= 4; }
    if (b.small) { text(b.small, { size: 8.5, color: mut }); y -= 2; }
    if (b.kv) for (const [k, v] of b.kv) { yer(); const start = y; text(k, { size: 9.5, color: mut, width: 160 }); const after = y; y = start; text(v === "" || v == null ? "—" : String(v), { x: M + 170, width: W - 2 * M - 170, font: f.b, size: 10 }); y = Math.min(y, after) - 3; }
    if (b.ol) b.ol.forEach((it, i) => { yer(); const start = y; text(`${i + 1}.`, { width: 16 }); y = start; text(it, { x: M + 18, width: W - 2 * M - 18 }); });
    if (b.ul) for (const it of b.ul) { yer(); const start = y; text("•", { width: 10 }); y = start; text(it, { x: M + 14, width: W - 2 * M - 14 }); }
  }
  const pages = doc.getPages(); pages.forEach((pg, i) => pg.drawText(`${today()}   ·   Sayfa ${i + 1} / ${pages.length}`, { x: M, y: 26, size: 8, font: f.r, color: mut }));
}

/* ---------- PDF / Word başvuru formu doldurucu (eklentiyle aynı motor: eklenti/formdoldur.js) ---------- */
const FORM_KOK = "eklenti/";
async function formMotoru() {
  for (const f of ["doldur.js", "lib/pdf-lib.min.js", "lib/fontkit.umd.min.js", "lib/pdf.min.js", "lib/jszip.min.js", "formdoldur.js"]) await loadScript(FORM_KOK + f);
  window.FormDoldur.kok = FORM_KOK; return window.FormDoldur;
}
const alanAdlari = () => Object.fromEntries(Object.entries(ALANLAR).map(([k, v]) => [k, v.e]));
// bytes: ArrayBuffer; döner: { tur, blob, uzanti, dolan:[{alan, etiket, deger}], bos:[] }
async function belgeDoldur(bytes, ad, values) { const FD = await formMotoru();
  const base = String(ad).split("/").pop();
  const map = /\.pdf$/i.test(base) && await assetJSON("forms/maps/" + encodeURIComponent(base.slice(0, -4)) + ".json");
  return FD.doldur(bytes, ad, values, alanAdlari(), map || {}); }
// Programın doldurulabilir başvuru belgeleri (toplayıcının indirdiği PDF/Word formları)
function formlar(x) { return (x.basvuru && x.basvuru.formlar) || []; }

async function fillForm(x, values) {
  const { PDFDocument, PDFTextField } = await pdfLibs();
  const kaynak = await asset(x.basvuru.form);
  // Kısa belgelerde (gerçek formlar) etiketlerden doldurmayı dene; uzun belgeler (uygulama esasları, çağrı metni) form değildir
  try {
    const sayfa = (await PDFDocument.load(kaynak, { ignoreEncryption: true })).getPageCount();
    if (sayfa <= 8) { const r = await belgeDoldur(kaynak.slice ? kaynak.slice(0) : kaynak, x.basvuru.form, { ...values, bugun: today() }); if (r.dolan.length) return { bytes: new Uint8Array(await r.blob.arrayBuffer()), filled: r.dolan.length, alanlar: r.dolan.map(d => d.alan) }; }
  } catch (e) { console.warn("Form motoru:", e); }
  const doc = await PDFDocument.load(kaynak);
  const f = await fonts(doc); const form = doc.getForm();
  const base = x.basvuru.form.split("/").pop().replace(/\.pdf$/i, "");
  const map = (await assetJSON(`forms/maps/${base}.json`)) || {};
  const v = { ...values, bugun: today() };
  const alanlar = [];
  for (const fld of form.getFields()) {
    if (!(fld instanceof PDFTextField)) continue;
    const name = fld.getName(); const key = map[name] || (GUESS.find(([w]) => ascii(name).includes(w)) || [])[1];
    let val = key && v[key]; if (val == null || val === "") continue;
    if (["ciro", "projeButcesi", "talepTutari"].includes(key) && num(val) != null) val = new Intl.NumberFormat("tr-TR").format(num(val));
    if (fld.getText()) continue;
    fld.setText(String(val)); alanlar.push(ALANLAR[key]?.e || name);
  }
  if (form.getFields().length) form.updateFieldAppearances(f.r);
  pdfImza(doc, false);  // kurumun resmi formu: yalnızca "üreten" bilgisi, yazar alanına dokunulmaz
  // Doldurulamayan (taranmış) formlarda bilgileri ek sayfa olarak ekle
  if (!alanlar.length) await writePdf(doc, f, [{ h1: "Başvuru bilgileri (form eki)" }, { small: "Bu form otomatik doldurulamadı. Aşağıdaki bilgileri forma elle aktarın." }, { kv: x.alanlar.map(k => [ALANLAR[k]?.e || k, values[k]]) }], x.ad);
  return { bytes: await doc.save(), filled: alanlar.length, alanlar };
}

/* Her program için doldurulmuş "Başvuru hazırlık formu" (resmi PDF formu olmayan programlar dahil).
   Firma bilgileri + resmi "Kimler yararlanabilir?" maddeleri ve kullanıcının cevapları + başvuru dönemi/yeri + resmi belgeler. */
async function infoPdf(x, values, p) {
  const { PDFDocument } = await pdfLibs(); const doc = await PDFDocument.create(); const f = await fonts(doc);
  doc.setTitle(x.ad + " – başvuru hazırlık formu");
  const eksik = x.alanlar.filter(k => values[k] == null || values[k] === "");
  const bolum = ad => x.resmi && (x.resmi.bolumler.find(b => b.baslik.startsWith(ad)) || {}).metin;
  const kimler = (bolum("Kimler") || "").split("\n").map(l => l.trim()).filter(Boolean);
  const cev = LS.get("sart:" + x.id, {}); const CEV = { e: "[Evet]", h: "[Hayır]", b: "[Emin değilim]" };
  let qi = 0;
  const sartlar = kimler.map((l, i) => { const t = l.replace(/^[•–]\s*/, ""); if (/[:;]$/.test(l)) return t; return `${CEV[cev[i]] || "[Cevaplanmadı]"}  ${t}`; });
  const resmiBelge = (x.resmi?.belgeler || []).map(d => `${d.ad}  –  ${d.url}`);
  const yer = bolum("Başvuru yeri"), donem = bolum("Başvuru dönemi");
  await writePdf(doc, f, [
    { h1: x.ad }, { small: `${x.kurum} · Hazırlanma tarihi ${today()} · FonRota başvuru hazırlık formu` },
    { small: "Bu belge kurumun resmi başvuru formu değildir. Başvuruyu hazırlamanız ve kurumun sisteminde istenen bilgileri hızlıca doldurmanız için bilgilerinizle hazırlandı." },
    { h2: "1. Başvuru sahibi ve firma bilgileri" }, { kv: x.alanlar.map(k => [ALANLAR[k]?.e || k, ["ciro", "projeButcesi", "talepTutari"].includes(k) && num(values[k]) != null ? tl(num(values[k])) : values[k]]) },
    ...(eksik.length ? [{ small: "Boş alanlar: " + eksik.map(k => ALANLAR[k]?.e || k).join(", ") }] : []),
    ...(() => { const an = ["projeAdi", "projeOzeti", ...Object.keys(ALANLAR).filter(k => ALANLAR[k].anlatim)].filter(k => !x.alanlar.includes(k) && values[k]); return an.length ? [{ h2: "Proje anlatımı" }, ...an.flatMap(k => [{ small: ALANLAR[k].e }, { p: String(values[k]) }])] : []; })(),
    ...(sartlar.length ? [{ h2: "2. Kimler yararlanabilir? (resmi metin) ve cevaplarınız" }, { ul: sartlar }, { small: "Maddeler Sanayi ve Teknoloji Bakanlığı Destekler Platformu’ndaki özet bilgi formundan değiştirilmeden alındı. Bu maddeler çoğunlukla alternatif başvuru sahibi türleridir; birine uymak yeterlidir, açıkça zorunluluk bildiren maddeler ise mutlaka karşılanmalıdır. Cevaplar sizin işaretlemelerinizdir." }]
      : x.kosullar?.length ? [{ h2: "2. Koşullar" }, { ul: x.kosullar }] : []),
    ...(onKosullar(x).length ? [{ h2: "Başvurmadan önce hazır olması gerekenler" }, { ul: onKosullar(x).map(id => `${(values.hazirlik || p?.hazirlik || {})[id] ? "[Hazır]" : "[Eksik]"}  ${ON_KOSUL[id].ad}: ${ON_KOSUL[id].nasil}`) }] : []),
    ...(donem ? [{ h2: "3. Başvuru dönemi" }, { p: donem }] : []),
    { h2: (donem ? "4" : "3") + ". Nereye ve nasıl başvurulur?" },
    ...(yer ? [{ p: yer }] : []), ...((x.basvuru.adimlar || []).length && !yer ? [{ ol: x.basvuru.adimlar }] : []),
    { p: "Başvuru adresi: " + basvuruSistemi(x).url },
    { h2: "Temel belgeler (çoğu başvuruda istenir)" }, { ul: TEMEL_BELGE.map(b => `${(values.belgeler || p?.belgeler || {})[b] ? "[Hazır]" : "[Eksik]"}  ${b}`) },
    ...((x.belgeler || []).length ? [{ h2: "Bu destek için hazırlanacak belgeler" }, { ul: x.belgeler }] : []),
    ...(resmiBelge.length ? [{ h2: "Resmi belgeler (çağrı metni, genelge, özet form)" }, { ul: resmiBelge }] : []),
    ...(x.sayfa?.metin ? [{ h2: "Kurumun sayfasından" }, { p: x.sayfa.metin }, { small: "Kaynak: " + x.sayfa.url }] : []),
    { small: "Güncel koşulları ve son başvuru tarihini kurumun resmi sayfasından kontrol edin. FonRota kamu kurumlarıyla resmi bağı olmayan bağımsız bir bilgilendirme platformudur." }
  ], x.ad);
  return doc.save();
}

/* ---------- Ekibe e-posta: iletişim formu, geri bildirim ve eksik destek bildirimleri FormSubmit ile ekibin adresine gider ---------- */
const EKIP_POSTA = "https://formsubmit.co/ajax/berranurkasapli@icloud.com";
async function ekibeGonder(alanlar) {
  try {
    const r = await fetch(EKIP_POSTA, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ _template: "table", _captcha: "false", ...alanlar }) });
    const j = await r.json().catch(() => ({})); return r.ok && String(j.success) === "true";
  } catch { return false; }
}

/* ---------- Kredi geri ödeme planı ---------- */
function plan(P, k) {
  const n = k.vade_ay - k.geri_odemesiz_ay, i = (k.faiz_yillik || 0) / 1200;
  const taksit = i ? P * i / (1 - Math.pow(1 + i, -n)) : P / n; const rows = []; let kalan = P;
  for (let m = 1; m <= k.vade_ay; m++) { if (m <= k.geri_odemesiz_ay) { rows.push({ m, odeme: 0, kalan }); continue; } const faiz = kalan * i; kalan = Math.max(0, kalan - (taksit - faiz)); rows.push({ m, odeme: taksit, kalan }); }
  return { taksit, toplam: taksit * n, rows };
}
function chartSVG(p, P) {
  const W = Math.max(320, p.rows.length * 12), H = 150, pad = 22, bw = (W - pad) / p.rows.length;
  const bars = p.rows.map((r, j) => { const h = (r.kalan / P) * (H - pad - 10); return `<rect x="${pad + j * bw + 1}" y="${H - pad - h}" width="${Math.max(1, bw - 2)}" height="${h}" rx="1" fill="${r.odeme ? "var(--seal)" : "var(--line)"}"><title>${r.m}. ay, kalan ${tl(Math.round(r.kalan))}</title></rect>`; }).join("");
  const ticks = p.rows.filter(r => r.m % 12 === 0).map(r => `<text x="${pad + (r.m - .5) * bw}" y="${H - 6}" font-size="11" text-anchor="middle" fill="var(--muted)">${r.m / 12}. yıl</text>`).join("");
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Aylara göre kalan borç">${bars}${ticks}</svg>`;
}

/* Öz kaynak grafiği: üstte bütçenin dağılımı, altta aylara göre nakit durumu */
function ozChart({ hibe, oz, kdv, ay }) {
  const en = lang() === "en";  // grafiğin içindeki ipucu ve eksen yazıları sözlükle çevrilmez, burada seçilir
  const W = 640, top = 34, tot = hibe + oz + kdv || 1, x0 = 0, bw = W;
  const seg = [[hibe, "var(--ok)", en ? "Grant" : "Hibe"], [oz, "var(--seal)", en ? "Own funds" : "Öz kaynak"], [kdv, "var(--mid)", en ? "VAT" : "KDV"]];
  let x = x0, bar = "", leg = "";
  seg.forEach(([v, c, t], i) => { const w = v / tot * bw; if (w > 0) bar += `<rect x="${x}" y="0" width="${w}" height="${top}" fill="${c}"><title>${t}: ${tl(Math.round(v))}</title></rect>` + (w > 70 ? `<text x="${x + 8}" y="22" font-size="13" font-weight="700" fill="#fff">%${Math.round(v / tot * 100)}</text>` : ""); x += w;
    leg += `<g transform="translate(${i * 150},${top + 20})"><rect width="11" height="11" rx="2" fill="${c}"/><text x="17" y="10" font-size="12.5" fill="var(--muted)">${t} ${tl(Math.round(v))}</text></g>`; });
  const n = Math.max(ay + 2, 6), CH = 120, cy0 = top + 72, cw = W / n, lo = -(hibe + oz + kdv);
  const yv = v => cy0 + 8 + (v / lo) * (CH - 30);
  let cols = "";
  for (let m = 0; m < n; m++) { const v = m < ay ? lo : lo + hibe; const y = yv(0), h = yv(v) - y;
    cols += `<rect x="${m * cw + 3}" y="${y}" width="${cw - 6}" height="${Math.max(1, h)}" rx="3" fill="${m < ay ? "var(--no)" : "var(--seal)"}" opacity="${m < ay ? .75 : .9}"><title>${en ? `Month ${m}: out of pocket ${tl(Math.round(-v))}` : `${m}. ay: cebinizden çıkmış ${tl(Math.round(-v))}`}</title></rect><text x="${m * cw + cw / 2}" y="${cy0 + CH + 4}" font-size="11" text-anchor="middle" fill="var(--muted)">${m === 0 ? (en ? "Start" : "Başlangıç") : (en ? "Month " + m : m + ". ay")}</text>`; }
  const lab = (m, v, c) => `<text x="${m * cw + cw / 2}" y="${yv(0) + 18}" font-size="12" font-weight="700" text-anchor="middle" fill="#fff">${short(Math.round(-v)).replace(" milyon", " mn")}</text>`;
  cols += lab(0, lo) + (ay < n ? lab(ay, lo + hibe) : "");
  const ok = `<text x="0" y="${top + 50}" font-size="11.5" fill="var(--muted)">${en ? "Money out of your pocket by month" : "Aylara göre cebinizden çıkan para"}</text><text x="${ay * cw + 4}" y="${cy0 - 4}" font-size="11.5" font-weight="700" fill="var(--ok)">${en ? "↑ grant paid" : "↑ hibe geldi"}</text>`;
  return `<svg width="100%" viewBox="0 0 ${W} ${cy0 + CH + 12}" role="img" aria-label="${en ? "Budget split into grant, own funds and VAT, and money out of your pocket by month" : "Bütçenin hibe, öz kaynak ve KDV dağılımı ve aylara göre cebinizden çıkan tutar"}"><g>${bar}</g>${leg}<line x1="0" x2="${W}" y1="${yv(0)}" y2="${yv(0)}" stroke="var(--line)"/>${cols}${ok}</svg>`;
}

/* ---------- Bildirimler: yeni ve uygun destekleri bul ---------- */
async function checkNew() {
  const u = await Store.user(); const p = await Store.profile(); if (!u || !p) return 0;
  const d = await data(); const fit = d.destekler.filter(x => ["ok", "kontrol", "mid"].includes(check(x, p).level)).map(x => x.id);
  if (!Store.demo) return (await Store.list("notifs")).filter(n => !n.read).length; // sunucu (notify.py) üretir
  let seen = LS.get("seen"); const notifs = LS.get("notifs", []);
  if (!seen) { LS.set("seen", fit); return notifs.filter(n => !n.read).length; }
  const yeni = fit.filter(id => !seen.includes(id));
  if (yeni.length) {
    yeni.forEach(id => notifs.unshift({ id, tarih: new Date().toISOString(), read: false }));
    LS.set("notifs", notifs); LS.set("seen", [...seen, ...yeni]);
    if (p.bildirimAnlik && "Notification" in window && Notification.permission === "granted") {
      const x = d.destekler.find(z => z.id === yeni[0]);
      try { new Notification("Size uygun yeni destek", { body: x.ad + (yeni.length > 1 ? ` ve ${yeni.length - 1} destek daha` : "") }); } catch {}
    }
  }
  return notifs.filter(n => !n.read).length;
}
async function enablePush() {
  if (!("Notification" in window)) { toast("Tarayıcınız bildirimleri desteklemiyor."); return false; }
  const perm = await Notification.requestPermission(); if (perm !== "granted") { toast("Bildirim izni verilmedi. Tarayıcı ayarlarından açabilirsiniz."); return false; }
  const s = await supa();
  if (s && C.VAPID_PUBLIC_KEY && "serviceWorker" in navigator) {
    const reg = await navigator.serviceWorker.register("sw.js");
    const key = Uint8Array.from(atob(C.VAPID_PUBLIC_KEY.replace(/-/g, "+").replace(/_/g, "/") + "==".slice(0, (4 - C.VAPID_PUBLIC_KEY.length % 4) % 4)), c => c.charCodeAt(0));
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    const u = await Store.user(); await s.from("push_subscriptions").upsert({ user_id: u.id, endpoint: sub.endpoint, keys: sub.toJSON().keys });
  }
  return true;
}

try { console.info(`%c${C.SITE_ADI || "FonRota"}%c © ${new Date().getFullYear()} ${C.SAHIP || ""}. Tüm hakları saklıdır.`, "font-weight:700;color:#B9832A", "color:inherit"); } catch {}
if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
/* ---------- Online başvuru sistemi: destek için kurumun gerçek başvuru sistemi (bilgi sayfası değil) ----------
   Adresler 9 Kasım 2026'da açılarak doğrulandı (tara/portal_sonuc). e-Devlet ile girilen sistemlerde giriş kullanıcıya aittir. */
const PORTAL = {
  kosgeb: { ad: "KOSGEB e-Hizmetler", url: "https://edevlet.kosgeb.gov.tr/", giris: "e-Devlet" },
  dys: { ad: "Ticaret Bakanlığı Destek Yönetim Sistemi (DYS)", url: "https://dys.ticaret.gov.tr/", giris: "DYS kullanıcı girişi" },
  teydeb: { ad: "TÜBİTAK TEYDEB Proje Başvuru Sistemi", url: "https://eteydeb.tubitak.gov.tr/", giris: "TEYDEB kullanıcı girişi" },
  ardeb: { ad: "TÜBİTAK ARDEB Proje Başvuru Sistemi", url: "https://ardeb-pbs.tubitak.gov.tr/", giris: "e-Devlet" },
  iskur: { ad: "İŞKUR e-Şube", url: "https://esube.iskur.gov.tr/", giris: "e-Devlet veya İŞKUR şifresi" },
  sgk: { ad: "SGK İşveren Sistemi", url: "https://uyg.sgk.gov.tr/IsverenSistemi", giris: "işyeri kullanıcı girişi" },
  teda: { ad: "TEDA Başvuru Sistemi", url: "https://teda.ktb.gov.tr/", giris: "" },
  kays: { ad: "Kalkınma Ajansları Yönetim Sistemi (KAYS)", url: "https://kaysuygulama.sanayi.gov.tr/", giris: "" },
  edevlet: { ad: "e-Devlet Kapısı", url: "https://www.turkiye.gov.tr/", giris: "e-Devlet" }
};
const PLATFORM_RE = /yatirimadestek\.gov\.tr/i;
function basvuruSistemi(x) {
  const t = (x.resmi?.bolumler || []).map(b => b.metin).join(" ") + " " + (x.sayfa?.metin || "");
  const yer = (x.resmi?.bolumler || []).find(b => b.baslik.startsWith("Başvuru yeri"))?.metin || "";
  const no = +((x.ad.match(/\b(1\d{3}|3\d{3})\b/) || [])[1] || 0);
  const k = x.kurum;
  let s = null;
  if (/KOSGEB/.test(k)) s = PORTAL.kosgeb;
  else if (/Ticaret Bakanlığı/.test(k) && /DYS|Destek Yönetim Sistemi/.test(t)) s = PORTAL.dys;
  else if (/TÜBİTAK/.test(k) && no >= 1500 && no < 1900) s = PORTAL.teydeb;
  else if (/TÜBİTAK/.test(k) && (no >= 1000 && no < 1100 || no >= 3500 && no < 3600)) s = PORTAL.ardeb;
  else if (/İŞKUR/.test(k)) s = PORTAL.iskur;
  else if (/^SGK/.test(k)) s = PORTAL.sgk;
  else if (/TEDA/.test(x.ad)) s = PORTAL.teda;
  else if (/e-Devlet üzerinden/i.test(yer)) s = PORTAL.edevlet;
  else if (/Kalkınma Ajansı|\b[A-ZÇİĞÖŞÜ]{2,}KA\b|\(OKA\)/.test(k) && /\bKAYS\b/.test((x.sade?.nerede || "") + " " + yer)) s = PORTAL.kays;
  if (s) return { ...s, kaynak: "sistem" };
  // Destekler Platformu'nun özet bilgisinde yazan başvuru sitesi
  if (x.basvuru?.site) return x.basvuru.site_acilmiyor
    ? { ad: "Kurumun sitesi", url: x.basvuru.site_ana, giris: "", kaynak: "platform", sistem: x.basvuru.site }   // doğrudan bağlantı açılmıyor: ana siteden girilir
    : { ad: "Başvuru sitesi", url: x.basvuru.site, giris: "", kaynak: "platform" };
  // Başvuru yeri metnindeki bağlantı (genelge/PDF değil)
  const l = (yer.match(/https?:\/\/[^\s,;)]+|www\.[^\s,;)]+/g) || []).map(u => u.replace(/[.]+$/, "")).find(u => !/\.(pdf|docx?)$/i.test(u));
  if (l) return { ad: "Kurumun başvuru sayfası", url: /^http/.test(l) ? l : "https://" + l, giris: "", kaynak: "metin" };
  if (x.basvuru.kurum_sayfasi) return { ad: "Kurumun program sayfası", url: x.basvuru.kurum_sayfasi.url, giris: "", kaynak: "kurum" };
  // Programın özet bilgi formundaki başvuru bağlantısı (scraper/platform_basvuru.py)
  if (x.basvuru.ozet_link) return { ad: x.basvuru.ozet_link.ad, url: x.basvuru.ozet_link.url, giris: "", kaynak: "ozet" };
  // Destekler Platformu'na hiç yönlendirme: kurumun kendi sitesi
  const aday = [x.basvuru.online, x.sayfa?.url, x.url].filter(u => u && !PLATFORM_RE.test(u) && !/\b(dunya\.com|aa\.com\.tr|hurriyet|milliyet|sabah|ntv|haberturk|bloomberght|ekonomim|sozcu)\b/i.test(u) && !/\.pdf(\?|$)/i.test(u));
  const anaSayfaMi = u => { try { return new URL(u).pathname.replace(/\/+$/, "") === ""; } catch { return false; } };
  const ilk = aday.find(u => !anaSayfaMi(u)) || aday[0];
  if (!ilk && x.basvuru.kurum_site) return { ad: "Kurumun sitesi", url: x.basvuru.kurum_site, giris: "", kaynak: "kurum" };
  const u = ilk || x.sayfa?.url || x.basvuru.online || x.url;
  let alan = ""; try { alan = new URL(u).hostname.replace(/^www\./, ""); } catch {}
  return { ad: alan ? `${k} (${alan})` : k, url: u, giris: "", kaynak: "sayfa" };
}

/* ---------- NACE kodu bulucu (Ticaret Bakanlığı / TÜİK NACE Rev.2.1 listesi) ---------- */
let NACE = null;
async function naceVeri() {
  if (!NACE) NACE = assetJSON("assets/nace.json").then(v => { if (!v) throw new Error("NACE listesi okunamadı"); return { ...v, kodlar: v.kodlar.map(([k, t]) => ({ k, t, ...naceIndeks(t) })) }; });
  return NACE.catch(e => { NACE = null; throw e; });
}
const sade = t => low(t).replace(/[çğıöşüâîû]/g, c => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" })[c]);
const NACE_DUR = new Set("ve ile icin bir bu da de olarak yapan yapiyoruz yapmak istiyoruz istiyorum almak baslamak kurmak biz ben kisiyle kisi kisilik sirket sirketi firma firmasi isletme isletmesi olan gibi vb diger baska yerde siniflandirilmamis dahil haric buro burosu ofis yeni cok her tum".split(" "));
// Eş anlamlılar: kelimenin kendisine EK olarak aranır (yerine geçmez)
const NACE_ES = [[/^uret|^imal|^fabrika|^atolye/, ["imal"]], [/^sat|^ticaret/, ["ticaret"]], [/^magaza|^dukkan|^perakende/, ["perakende"]], [/^toptan/, ["toptan"]],
  [/^tamir|^onar|^servis/, ["onarim", "bakim"]], [/^oto$|^otomobil|^araba|^arac/, ["motorlu", "otomobil"]], [/^nakliy|^nakliye|^lojistik/, ["yuk", "tasimacilig"]], [/^kargo|^kurye/, ["kurye", "posta"]],
  [/^yazilim|^uygulama|^mobil uygulama/, ["programlama", "yazilim"]], [/^restoran|^lokanta/, ["lokanta"]], [/^kafe|^cafe/, ["icecek", "kafe"]], [/^firin|^pastane/, ["ekmek", "pastane", "unlu"]],
  [/^sera/, ["sebze", "ortu"]], [/^ciftlik|^tarla|^ciftci/, ["yetistir"]], [/^insaat|^muteahhit|^yapi/, ["insaat", "bina"]], [/^eticaret|^internet|^online/, ["internet"]],
  [/^konfeksiyon|^hazir|^dikim|^terzi/, ["giyim"]], [/^muhasebe|^mali musavir/, ["muhasebe", "defter"]], [/^kuafor|^berber/, ["kuafor", "berber"]], [/^danisman/, ["danismanlik"]]];
const NACE_NIYET = [[/^uret|^imal|^fabrika|^atolye|^konfeksiyon|^dikim/, k => k >= "10" && k < "33"], [/^sat|^magaza|^dukkan|^perakende/, k => k >= "45" && k < "48"], [/^tamir|^onar|^servis/, k => /^(33|45\.2|95)/.test(k)], [/^ciftlik|^tarla|^ciftci|^sera|^yetistir/, k => k < "04"]];
const NACE_IL = new Set(ILLER.map(i => sade(i)));
function naceIndeks(t) {
  const ana = sade(t.replace(/\([^)]*\)/g, " ")), ek = sade((t.match(/\(([^)]*)\)/g) || []).join(" ").replace(/[^()]*hari[cç][^()]*/gi, " "));
  const kel = x => x.split(/[^a-z0-9]+/).filter(w => w.length > 2);
  return { a: kel(ana), e: kel(ek) };
}
const naceKok = w => w.slice(0, Math.max(4, Math.min(6, w.length - 2)));
async function naceAra(q, n = 8) {
  const v = await naceVeri(); const N = v.kodlar.length;
  if (/^[\d.\s]+$/.test(q.trim())) { const kod = q.replace(/[^\d]/g, ""); return kod.length >= 2 ? v.kodlar.filter(x => x.k.replace(/\./g, "").startsWith(kod)).slice(0, n) : []; }
  const kelime = sade(q).split(/[^a-z0-9]+/).filter(w => w.length > 2 && !NACE_IL.has(w) && !/^\d+$/.test(w));
  const gruplar = kelime.map(w => [...new Set([...(NACE_DUR.has(w) ? [] : [naceKok(w)]), ...NACE_ES.filter(([r]) => r.test(w)).flatMap(([, e]) => e)])]).filter(g => g.length);
  if (!gruplar.length) return [];
  v.df = v.df || new Map();
  const idf = k => { if (!v.df.has(k)) v.df.set(k, v.kodlar.filter(x => x.a.some(w => w.startsWith(k))).length); const d = v.df.get(k); return d ? Math.log(1 + N / d) : 0; };
  const niyet = NACE_NIYET.filter(([r]) => kelime.some(w => r.test(w))).map(([, f]) => f);
  const enIdf = Math.max(...gruplar.flat().map(idf), 1);
  const puan = x => gruplar.reduce((p, g) => p + Math.max(0, ...g.map(k => x.a.some(w => w.startsWith(k)) ? idf(k) * (x.a.slice(0, 4).some(w => w.startsWith(k)) ? 1.3 : 1) : x.e.some(w => w.startsWith(k)) ? idf(k) * .35 : 0)), 0)
    + (niyet.some(f => f(x.k)) ? enIdf * .5 : 0);
  // Kamu yönetimi (84) ve üyelik kuruluşları (94) sorguda istenmedikçe geride kalsın
  const kamu = kelime.some(w => /^kamu|^belediye|^dernek|^vakif|^sendika|^oda$|^birlik/.test(w));
  const puanS = x => puan(x) * (!kamu && /^(84|94|99)/.test(x.k) ? .5 : 1);
  const r = v.kodlar.map(x => ({ x, p: puanS(x) })).filter(o => o.p > enIdf * .5 + .01 || (o.p > 0 && !niyet.length)).sort((a, b) => b.p - a.p || a.x.t.length - b.x.t.length);
  const en = r.length ? r[0].p : 0;
  return r.filter(o => o.p >= en * .55).slice(0, n).map(o => o.x);
}

window.DB = { ekibeGonder, metinBilgi, supa, belgeDoldur, formlar, C, BUNDLE, $, $$, esc, low, tl, short, num, sfx, toast, today, ILLER, OLCEK, SEKTOR, AMAC, TUR, SIRKET, ALANLAR, params, href, link, go, data, byId, LS, Store, classify, check, LEVEL_TAG, daysLeft, ruleAnalyze, aiAvailable, ai, saveFile, fillForm, infoPdf, writePdf, pdfLibs, fonts, plan, chartSVG, ozChart, checkNew, enablePush, asset, lang, setLang, kitleUyar, kitleMetni, ON_KOSUL, onKosullar, TEMEL_BELGE, istenenBelgeler, yonetici, basvuruSistemi, naceAra, naceVeri, SOZLUK, terim, icsDosya, indir, siteUrl, profilDoluluk };
})();

/* Açılır pencereler (geri bildirim, karşılaştırma, gerekenler) yumuşak kapanır: kapanma animasyonu bittikten sonra gerçekten kapatılır.
   Kurulum rehberinin (kr-dlg) kendi kapanışı var. Hareket azaltma tercih edildiyse hemen kapanır. */
(() => {
  if (typeof HTMLDialogElement === "undefined") return;
  const asil = HTMLDialogElement.prototype.close;
  const azHareket = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  HTMLDialogElement.prototype.close = function (...a) {
    if (!this.open || this.id === "kr-dlg" || azHareket()) return asil.apply(this, a);
    if (this.classList.contains("dlg-kapan")) return;
    this.classList.add("dlg-kapan");
    setTimeout(() => { this.classList.remove("dlg-kapan"); asil.apply(this, a); }, 200);
  };
  // Esc tuşu da aynı yumuşak kapanışı kullansın
  document.addEventListener("cancel", e => { const d = e.target; if (d instanceof HTMLDialogElement && d.id !== "kr-dlg" && !azHareket()) { e.preventDefault(); d.close(); } }, true);
})();
