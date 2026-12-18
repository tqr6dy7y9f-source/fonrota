/*! FonRota eklentisi — hesap ve profil (Supabase). Profil yalnızca bu tarayıcıdaki eklenti deposunda tutulur; "Çıkış" siler. */
// AYAR: tools/eklenti.py config.js'den yazar (ayar.js)
const ALAN_ADI = { firmaUnvani: "Firma unvanı", vkn: "Vergi kimlik no", vergiDairesi: "Vergi dairesi", sirketTuru: "Şirket türü", kurulusYili: "Kuruluş yılı",
  naceKodu: "NACE kodu", calisan: "Çalışan sayısı", ciro: "Yıllık net satış", yetkili: "Yetkili adı soyadı", telefon: "Telefon", eposta: "E-posta", il: "İl", adres: "Adres", isTanimi: "İş tanımı", ihracat: "İhracat durumu",
  yetkiliUnvan: "Yetkilinin unvanı", sicilNo: "Ticaret sicil no", kep: "KEP adresi", bilanco: "Mali bilanço toplamı", isletmeTuru: "İşletme türü", cinsiyet: "Cinsiyet", uyruk: "Uyruk", egitim: "Eğitim durumu", oncekiDestekler: "Daha önce alınan destekler" };

// Başvuruya özel proje anlatımı: sitedeki başvuru sayfasında yazılır, "Başvuru sitesini aç" ile eklentiye gelir
const PROJE_ADI = { projeAdi: "Proje adı", projeOzeti: "Proje özeti", projeSuresi: "Proje süresi", projeKonusu: "Projenin konusu", projeAmaci: "Projenin amacı ve gerekçesi",
  mevcutDurum: "Mevcut durum", projeHedefleri: "Projenin hedefleri ve faaliyetleri", projeEtkisi: "Projenin pazara ve rekabete etkisi", riskler: "Riskler ve önlemler",
  surdurulebilirlik: "Sürdürülebilirlik", isletmeTarihcesi: "İşletmenin tarihçesi", urunTanitimi: "Ürün tanıtımı" };
const TUM_ADI = { ...ALAN_ADI, ...PROJE_ADI };
const projeAyikla = p => Object.fromEntries(Object.keys(PROJE_ADI).filter(k => p && p[k]).map(k => [k, String(p[k])]));
// Doldurmada kullanılan bilgi: profil + son hazırlanan başvurunun proje bilgileri (sekmeye özel olan önce gelir)
async function bilgiler(ek) {
  const kayit = await depo.al("profil"); if (!kayit) return null;
  const son = await depo.al("basvuru");
  return { ...kayit.p, ...((son && son.ek) || {}), ...(ek || {}) };
}

async function sb(yol, { method = "GET", body, token } = {}) {
  const r = await fetch(AYAR.SUPABASE_URL + yol, { method, headers: { apikey: AYAR.SUPABASE_ANON_KEY, Authorization: "Bearer " + (token || AYAR.SUPABASE_ANON_KEY), "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error_description || j.msg || j.message || "Sunucu hatası (" + r.status + ")");
  return j;
}
const depo = { al: k => chrome.storage.local.get(k).then(o => o[k]), yaz: (k, v) => chrome.storage.local.set({ [k]: v }), sil: k => chrome.storage.local.remove(k) };

async function girisYap(email, password) {
  let o;
  try { o = await sb("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } }); }
  catch (e) { throw new Error(/invalid|credentials/i.test(e.message) ? "E-posta veya şifre hatalı." : /confirm/i.test(e.message) ? "Önce e-postana gelen onay bağlantısına tıkla." : e.message); }
  await depo.yaz("oturum", { access: o.access_token, refresh: o.refresh_token, bitis: Date.now() + (o.expires_in - 60) * 1000, id: o.user.id, email: o.user.email });
  return profilYenile();
}
async function token() {
  const s = await depo.al("oturum"); if (!s) throw new Error("Önce FonRota hesabınla giriş yap.");
  if (Date.now() < s.bitis) return s;
  const o = await sb("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: s.refresh } });
  const y = { ...s, access: o.access_token, refresh: o.refresh_token, bitis: Date.now() + (o.expires_in - 60) * 1000 }; await depo.yaz("oturum", y); return y;
}
async function profilYenile() {
  const s = await token();
  const r = await sb(`/rest/v1/profiles?select=data,ad,email&id=eq.${encodeURIComponent(s.id)}`, { token: s.access });
  const p = (r[0] && r[0].data) || {}; if (!p.eposta) p.eposta = s.email; if (!p.yetkili && r[0] && r[0].ad) p.yetkili = r[0].ad;
  await depo.yaz("profil", { p, zaman: Date.now(), email: s.email }); return p;
}
async function cikis() { await depo.sil("oturum"); await depo.sil("profil"); await depo.sil("basvuru"); }
