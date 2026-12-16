/*! FonRota eklentisi — arka plan: sağ tık menüsü ve FonRota sitesinden açılan sekmelerde otomatik doldurma */
// Chrome: hizmet çalışanı, yardımcı dosyaları kendisi yükler. Firefox: arka plan sayfası, dosyaları manifest yükler.
if (typeof importScripts === "function") importScripts("ayar.js", "ortak.js");
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: "fonrota", title: "FonRota ile doldur", contexts: ["editable"] });
    Object.entries(TUM_ADI).forEach(([k, ad]) => chrome.contextMenus.create({ id: "f:" + k, parentId: "fonrota", title: ad, contexts: ["editable"] }));
    // Kurum sayfasındaki PDF/Word form bağlantısı: indirip bilgilerle doldurur
    chrome.contextMenus.create({ id: "belge", title: "FonRota ile bu PDF/Word formunu doldur", contexts: ["link"],
      targetUrlPatterns: ["*://*/*.pdf", "*://*/*.pdf?*", "*://*/*.PDF", "*://*/*.docx", "*://*/*.docx?*", "*://*/*.doc", "*://*/*.doc?*"] });
  });
});
chrome.contextMenus.onClicked.addListener(info => {
  if (info.menuItemId === "belge" && info.linkUrl) chrome.tabs.create({ url: chrome.runtime.getURL("form.html?url=" + encodeURIComponent(info.linkUrl)) });
});
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!String(info.menuItemId).startsWith("f:") || !tab) return;
  const k = String(info.menuItemId).slice(2), t = (await takip.al())[tab.id], p = await bilgiler(t && t.ek);
  const hedef = { tabId: tab.id, frameIds: [info.frameId || 0] };
  if (!p) return chrome.scripting.executeScript({ target: hedef, func: () => alert("FonRota: önce FonRota sitesinde giriş yapıp “Kurumun sitesinde otomatik doldur”a bas ya da eklenti simgesinden giriş yap.") });
  await chrome.scripting.executeScript({ target: hedef, files: ["doldur.js"] });
  const [r] = await chrome.scripting.executeScript({ target: hedef, func: (p, k, a) => window.__fonrota.alanaYaz(p, k, a), args: [p, k, TUM_ADI] });
  if (r && r.result && r.result.hata) chrome.scripting.executeScript({ target: hedef, func: m => alert("FonRota: " + m), args: [r.result.hata] });
});

/* FonRota sitesi -> kurumun sitesi: sekmeyi aç, 30 dakika boyunca o sekmede yüklenen her sayfada formu doldur
   (kurumun ilk sayfası bilgi sayfasıysa, kullanıcı forma geçtiğinde de dolar). */
const SURE = 30 * 60 * 1000;
const takip = { al: async () => (await chrome.storage.session.get("takip")).takip || {}, yaz: t => chrome.storage.session.set({ takip: t }) };
// Siteden gelen hesap bilgisi: sitede kim giriş yaptıysa eklenti onun profilini kullanır.
// Eklentiye ayrıca başka bir hesapla giriş yapılmışsa o oturum kapatılır (iki hesap karışmasın).
const sitedenMi = g => g.tab && g.url && (g.url.startsWith(AYAR.SITE_URL.replace(/\/$/, "")) || /^http:\/\/localhost[:/]/.test(g.url));
chrome.runtime.onMessage.addListener((m, gonderen) => {
  if ((m.tip !== "profil" && m.tip !== "cikis") || !sitedenMi(gonderen)) return;
  (async () => {
    const eski = await depo.al("profil"), oturum = await depo.al("oturum");
    if (m.tip === "cikis") { if (eski && eski.kaynak === "site") await depo.sil("profil"); return; }
    if (!m.profil || typeof m.profil !== "object") return;
    if (oturum && oturum.email !== m.hesap) await depo.sil("oturum");
    await depo.yaz("profil", { p: m.profil, zaman: Date.now(), email: m.hesap, hesap: m.hesap, kaynak: "site" });
  })();
});
chrome.runtime.onMessage.addListener((m, gonderen, cevap) => {
  if (m.tip !== "ac" || !gonderen.tab || !gonderen.url || !gonderen.url.startsWith(AYAR.SITE_URL.replace(/\/$/, "")) && !/^http:\/\/localhost[:/]/.test(gonderen.url)) return;
  (async () => {
    if (m.profil && typeof m.profil === "object") { const e = await depo.al("profil"); await depo.yaz("profil", { p: m.profil, zaman: Date.now(), email: (e && e.hesap) || m.profil.eposta || "", hesap: e && e.hesap, kaynak: "site" }); }
    if (!(await depo.al("profil"))) return cevap({ hata: "Profil yok. FonRota sitesinde giriş yap." });
    // Proje anlatımı (proje adı, amacı, mevcut durum…) bu başvuruya özeldir: sekmeyle birlikte saklanır, son başvuru olarak da hatırlanır
    const ek = projeAyikla(m.profil);
    if (Object.keys(ek).length) await depo.yaz("basvuru", { ek, ad: m.ad || "", zaman: Date.now() });
    const tab = await chrome.tabs.create({ url: m.url, index: gonderen.tab.index + 1 });
    const t = await takip.al(); t[tab.id] = { bitis: Date.now() + SURE, ad: m.ad, ek }; await takip.yaz(t);
    cevap({ tamam: true });
  })();
  return true;
});
chrome.tabs.onUpdated.addListener(async (id, degisim, tab) => {
  if (degisim.status !== "complete" || !/^https?:/.test(tab.url || "")) return;
  const t = await takip.al(); const k = t[id]; if (!k) return;
  if (Date.now() > k.bitis) { delete t[id]; return takip.yaz(t); }
  const p = await bilgiler(k.ek); if (!p) return;
  try {
    await chrome.scripting.executeScript({ target: { tabId: id, allFrames: true }, files: ["doldur.js"] });
    await chrome.scripting.executeScript({ target: { tabId: id, allFrames: true }, func: (p, a, ad) => window.__fonrota.otomatik(p, a, ad), args: [p, TUM_ADI, k.ad || ""] });
  } catch (e) { /* bu siteye izin yok: kullanıcı eklenti simgesinden "Bu sayfayı doldur" ile doldurabilir */ chrome.action.setBadgeText({ tabId: id, text: "!" }); chrome.action.setTitle({ tabId: id, title: "FonRota: bu sayfayı doldurmak için tıkla" }); }
});
// Takip edilen sekmedeki bir bağlantı ya da pencere yeni sekme açarsa o sekme de doldurulur (kullanıcının açtığı boş sekmeler değil)
chrome.webNavigation.onCreatedNavigationTarget.addListener(async d => {
  const t = await takip.al(); const k = t[d.sourceTabId];
  if (k && Date.now() < k.bitis) { t[d.tabId] = { ...k }; await takip.yaz(t); }
});
chrome.tabs.onRemoved.addListener(async id => { const t = await takip.al(); if (t[id]) { delete t[id]; takip.yaz(t); } });
