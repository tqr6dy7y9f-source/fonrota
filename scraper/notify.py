"""Yeni desteklere uygun kullanıcıları bulur; site içi bildirim, e-posta ve anlık bildirim gönderir.
GitHub Actions'ta scrape.py'den sonra çalışır. Gerekli gizli anahtarlar (Settings > Secrets > Actions):
SUPABASE_URL, SUPABASE_SERVICE_KEY (Supabase › Project Settings › API Keys › Secret key, sb_secret_…), RESEND_API_KEY, MAIL_FROM, SITE_URL, VAPID_PRIVATE_KEY, VAPID_SUBJECT
Eksik anahtar olan kanal atlanır."""
import html, json, os
from urllib.parse import quote
from datetime import date
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parent
ENV = os.environ.get
SB, KEY = ENV("SUPABASE_URL"), ENV("SUPABASE_SERVICE_KEY")
# Yeni Supabase gizli anahtarı (sb_secret_…) yalnızca apikey başlığında gönderilir; eski service_role anahtarı (eyJ…) JWT olduğu için Authorization'da da gider
H = {"apikey": KEY or "", "Content-Type": "application/json"}
if KEY and KEY.startswith("eyJ"): H["Authorization"] = f"Bearer {KEY}"
SITE = (ENV("SITE_URL") or "https://tqr6dy7y9f-source.github.io/fonrota").rstrip("/")


def fits(x, p):
    """Sitedeki check() ile aynı mantık: kesin koşullar sağlanmalı."""
    if p.get("olcek") and p["olcek"] not in x["olcek"]: return False
    if p.get("il") and "tumu" not in x["il"] and p["il"] not in x["il"]: return False
    sek = p.get("sektorler") or []
    if sek and "tumu" not in x["sektor"] and not set(sek) & set(x["sektor"]): return False
    yil = str(p.get("kurulusYili") or "")
    if x.get("firma_yasi_max") and yil.isdigit() and date.today().year - int(yil) > x["firma_yasi_max"]: return False
    return True


def mail(to, items, konu=None, giris=None):
    if not ENV("RESEND_API_KEY") or not ENV("MAIL_FROM") or not to: return
    # Taranan metinler e-posta HTML'ine kaçışlanarak eklenir (kurum sitesinden gelen < > & " karakterleri etiket olamaz)
    e = lambda v: html.escape(str(v or ""))
    rows = "".join(f'<li><a href="{SITE}/destek.html?id={quote(str(x["id"]), safe="")}">{e(x["ad"])}</a> – {e(x["kurum"])}{e(x.get("_not", ""))}</li>' for x in items)
    requests.post("https://api.resend.com/emails", headers={"Authorization": f"Bearer {ENV('RESEND_API_KEY')}"}, json={
        "from": ENV("MAIL_FROM"), "to": [to], "subject": konu or f"Size uygun {len(items)} yeni destek",
        "html": f"<p>Merhaba,</p><p>{e(giris or 'Profilinize uyan yeni destekler yayımlandı:')}</p><ul>{rows}</ul><p><a href='{SITE}/hesap.html?sekme=bildirimler'>Tümünü görün</a></p>"}, timeout=20)


def push(user_id, items, baslik="Size uygun yeni destek"):
    if not ENV("VAPID_PRIVATE_KEY"): return
    from pywebpush import webpush, WebPushException
    subs = requests.get(f"{SB}/rest/v1/push_subscriptions?user_id=eq.{user_id}", headers=H, timeout=20).json()
    body = json.dumps({"title": baslik, "body": items[0]["ad"] + (f" ve {len(items) - 1} destek daha" if len(items) > 1 else ""), "url": f"{SITE}/destek.html?id={items[0]['id']}"})
    for s in subs:
        try:
            webpush({"endpoint": s["endpoint"], "keys": s["keys"]}, body, vapid_private_key=ENV("VAPID_PRIVATE_KEY"), vapid_claims={"sub": ENV("VAPID_SUBJECT", "mailto:info@example.com")})
        except WebPushException as e:
            if e.response is not None and e.response.status_code in (404, 410):  # abonelik süresi dolmuş
                requests.delete(f"{SB}/rest/v1/push_subscriptions?endpoint=eq.{s['endpoint']}", headers=H, timeout=20)


def main():
    new_ids = json.loads((ROOT / "new_ids.json").read_text()) if (ROOT / "new_ids.json").exists() else []
    if not SB or not KEY:
        print("Bildirim yok: Supabase anahtarları (SUPABASE_URL, SUPABASE_SERVICE_KEY) GitHub'a girilmemiş."); return
    # Bağlantı denetimi: yeni destek olmasa da anahtarların çalıştığı kayıtlarda görünsün
    r = requests.get(f"{SB}/rest/v1/profiles?select=id", headers={**H, "Prefer": "count=exact", "Range": "0-0"}, timeout=30)
    if r.status_code >= 400:
        print(f"Supabase bağlantısı KURULAMADI ({r.status_code}): anahtarı kontrol edin. {r.text[:200]}"); return
    print(f"Supabase bağlantısı tamam: {r.headers.get('content-range', '?').split('/')[-1]} kullanıcı profili.")
    print("E-posta kanalı:", "açık" if ENV("RESEND_API_KEY") and ENV("MAIL_FROM") else "kapalı (RESEND_API_KEY / MAIL_FROM yok)",
          "· Anlık bildirim:", "açık" if ENV("VAPID_PRIVATE_KEY") else "kapalı (VAPID_PRIVATE_KEY yok)")
    try: hatirlat()
    except Exception as e: print("Son başvuru hatırlatması çalışmadı:", e)
    if not new_ids:
        print("Yeni destek bildirimi yok: bu hafta yeni destek yok."); return
    data = {x["id"]: x for x in json.loads((ROOT.parent / "data.json").read_text(encoding="utf-8"))["destekler"]}
    new = [data[i] for i in new_ids if i in data]
    profiles = requests.get(f"{SB}/rest/v1/profiles?select=id,data,email", headers=H, timeout=30).json()
    sent = 0
    for pr in profiles:
        p = pr["data"] or {}
        items = [x for x in new if fits(x, p)]
        if not items: continue
        ekle([{"user_id": pr["id"], "program_id": x["id"], "tur": "yeni"} for x in items])
        # E-posta yalnızca sitedeki "E-posta bildirimleri" kutusunu işaretleyenlere gider
        if p.get("bildirimEposta"): mail(p.get("eposta") or pr.get("email"), items)
        if p.get("bildirimAnlik"): push(pr["id"], items)
        sent += 1
    print(f"{len(new)} yeni destek, {sent} kullanıcıya bildirildi.")


TUR_VAR = None
def ekle(satirlar):
    """Bildirim satırlarını ekler; aynısı varsa atlar. Yeni eklenenleri döndürür.
    notifications.tur sütunu yoksa (hatırlatma SQL'i çalıştırılmamış) eski biçimde ekler."""
    global TUR_VAR
    if not satirlar: return []
    if TUR_VAR is not False:
        r = requests.post(f"{SB}/rest/v1/notifications?on_conflict=user_id,program_id,tur", headers={**H, "Prefer": "resolution=ignore-duplicates,return=representation"}, json=satirlar, timeout=20)
        if r.ok:
            TUR_VAR = True; return r.json()
        TUR_VAR = False
        print("Uyarı: notifications.tur sütunu yok; son başvuru hatırlatmaları için supabase/hatirlatma.sql dosyasını Supabase'de bir kez çalıştırın.", r.status_code, r.text[:160])
    eski = [{k: v for k, v in s.items() if k != "tur"} for s in satirlar if s.get("tur", "yeni") == "yeni"]
    if eski: requests.post(f"{SB}/rest/v1/notifications", headers={**H, "Prefer": "resolution=ignore-duplicates"}, json=eski, timeout=20)
    return []


def hatirlat():
    """Başvurularım'a eklenmiş ve henüz başvurulmamış desteklerde son başvuruya 7 gün ya da daha az kalınca bir kez hatırlatır."""
    data = {x["id"]: x for x in json.loads((ROOT.parent / "data.json").read_text(encoding="utf-8"))["destekler"]}
    apps = requests.get(f"{SB}/rest/v1/applications?select=user_id,program_id,status", headers=H, timeout=30).json()
    bugun, kime = date.today(), {}
    for a in apps if isinstance(apps, list) else []:
        if a.get("status") in ("Başvurdum", "Sonuçlandı"): continue
        x = data.get(a["program_id"])
        if not x or not x.get("son_basvuru"): continue
        try: kalan = (date.fromisoformat(x["son_basvuru"][:10]) - bugun).days
        except ValueError: continue
        if 0 <= kalan <= 7: kime.setdefault(a["user_id"], []).append({**x, "_kalan": kalan})
    if not kime:
        print("Son başvuru hatırlatması: yaklaşan tarih yok."); return
    gonderilen = 0
    for uid, items in kime.items():
        yeni = ekle([{"user_id": uid, "program_id": x["id"], "tur": "son7"} for x in items])
        if TUR_VAR is False: return
        yeni_ids = {r["program_id"] for r in yeni}
        items = [x for x in items if x["id"] in yeni_ids]   # daha önce hatırlatılanlara tekrar e-posta gitmez
        if not items: continue
        pr = requests.get(f"{SB}/rest/v1/profiles?select=email,data&id=eq.{uid}", headers=H, timeout=20).json()
        p = (pr[0].get("data") if pr else None) or {}
        for x in items: x["_not"] = f" · son başvuruya {x['_kalan']} gün" if x["_kalan"] else " · bugün son gün"
        en = min(x["_kalan"] for x in items)
        if p.get("bildirimEposta"): mail(p.get("eposta") or (pr[0].get("email") if pr else None), items,
                                         konu=f"Son başvuruya {en} gün kaldı" if en else "Bugün son başvuru günü", giris="Başvurularım listenizdeki desteklerin son başvuru tarihi yaklaşıyor:")
        if p.get("bildirimAnlik"): push(uid, items, baslik=f"Son başvuruya {en} gün" if en else "Bugün son başvuru günü")
        gonderilen += 1
    print(f"Son başvuru hatırlatması: {gonderilen} kullanıcıya gönderildi.")


if __name__ == "__main__":
    main()
