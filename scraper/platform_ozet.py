"""
Destekler Platformu'ndaki (yatirimadestek.gov.tr) "Özet Bilgi" kayıtlarını ve son başvuru tarihlerini data.json'a ekler.

Platform her program sayfasında "Özet Bilgi'ye Git" düğmesiyle kısa bir özet gösteriyor: kimler yararlanabilir,
desteklenen alanlar, başvuru dönemi, başvuru yeri ve başvurunun yapılacağı site. Bu bilgiler platformun kendi veri
servisinde (api.yatirimadestek.gov.tr) "support_program_summaries" tablosunda, son başvuru tarihi ise
"support_programs.application_deadline" alanında duruyor. Bu betik scrape.py ve platform_aciklama.py'den sonra çalışır ve:

  1. Özet kaydı olan her programa resmi.ozet = {kimler, alanlar, donem, yer, site} ekler (metin DEĞİŞTİRİLMEZ,
     yalnızca HTML etiketleri temizlenir). Özet bilgi formu (PDF) okunamamış programlarda bu bölümler
     resmi.bolumler'e de yazılır; böylece sade anlatım ve uygunluk testi de kullanır.
  2. Başvuru sitesi (application_url) varsa basvuru.site olarak saklar; başvuru adresi platform sayfasıysa onu kurumun
     sitesiyle değiştirir.
  3. Son başvuru tarihi boş kalmış programlara platformdaki tarihi yazar (bugünden önceki tarihler yazılmaz).
     Platform sürekli açık programlara 30.12.2030 gibi bir tarih yazıyor; site bu tarihi olduğu gibi gösterir,
     sıralamada ve "kaç gün kaldı" hesabında ise sürekli açık sayar.

Kullanım: python scraper/platform_ozet.py
"""
import html, json, os, re, sys
from urllib.parse import urlparse
from datetime import date
from pathlib import Path

import requests

DATA = Path(__file__).resolve().parent.parent / "data.json"
API = "https://api.yatirimadestek.gov.tr/api"
S = requests.Session(); S.headers["User-Agent"] = "Mozilla/5.0 (compatible; FonRota/1.0; +https://tqr6dy7y9f-source.github.io/fonrota/)"
ALANLAR = [("kimler", "who_can_apply", "Kimler yararlanabilir?"), ("alanlar", "supported_areas", "Desteklenen alanlar ve destek unsurları"),
           ("donem", "application_period", "Başvuru dönemi"), ("yer", "application_location", "Başvuru yeri")]


def duz(h):
    """HTML'i düz metne çevirir: paragraf ve maddeler satır olur, metnin kendisi değişmez."""
    if not h: return ""
    t = re.sub(r"(?i)<li[^>]*>", "\n• ", h)
    t = re.sub(r"(?i)<br\s*/?>|</p>|</li>|</h\d>|</div>|</tr>", "\n", t)
    t = html.unescape(re.sub(r"<[^>]+>", "", t)).replace("\xa0", " ")
    satir = [re.sub(r"[ \t]+", " ", l).strip() for l in t.split("\n")]
    return "\n".join(l for l in satir if l and l != "•")


# Doğrudan bağlantıyla açılmadığı bildirilen başvuru sistemleri: düğme kurumun ana sitesine gider,
# sistemin adresi yalnızca yazı olarak gösterilir ("ana siteden giriş yaparak ulaşın").
ACILMAYAN = {"hibedestek.tarimorman.gov.tr"}


def ana_site(u):
    """https://hibedestek.tarimorman.gov.tr/ -> https://www.tarimorman.gov.tr"""
    h = urlparse(u).hostname or ""
    parca = h.split(".")
    kok = ".".join(parca[-3:]) if h.endswith((".gov.tr", ".org.tr", ".com.tr")) else ".".join(parca[-2:])
    return "https://www." + kok


def acilir(u):
    """Başvuru sistemi açılıyor mu? Yalnızca GitHub Actions'ta denenir (yerelde ağ kısıtlı olabilir)."""
    h = urlparse(u).hostname or ""
    if h in ACILMAYAN: return False
    if not os.environ.get("GITHUB_ACTIONS"): return True
    try:
        r = S.get(u, timeout=25, allow_redirects=True)
        return r.status_code < 500 and r.status_code not in (404, 410)
    except requests.RequestException:
        return False


def hepsi(tablo, sec):
    out, bas = [], 0
    while True:
        r = S.get(f"{API}/{tablo}", params={"select": sec}, headers={"Range": f"{bas}-{bas + 499}"}, timeout=60)
        r.raise_for_status(); j = r.json(); out += j
        if len(j) < 500: return out
        bas += 500


def main():
    d = json.loads(DATA.read_text(encoding="utf-8"))
    ozet = {o["support_program_id"]: o for o in hepsi("support_program_summaries", "*")}
    tarih = {p["id"]: (p.get("application_deadline") or "")[:10] for p in hepsi("support_programs", "id,application_deadline")}
    bugun = date.today().isoformat()
    n_oz = n_tar = n_site = 0
    for x in d["destekler"]:
        r = x.get("resmi") or {}
        if "yatirimadestek.gov.tr/program/" not in (r.get("sayfa") or ""): continue
        pid = r["sayfa"].rstrip("/").rsplit("/", 1)[-1]
        t = tarih.get(pid)
        if not x.get("son_basvuru") and t and t >= bugun:
            x["son_basvuru"] = t; x["son_basvuru_kaynak"] = "platform"; n_tar += 1
        o = ozet.get(pid)
        if not o: continue
        oz = {k: duz(o.get(alan)) for k, alan, _ in ALANLAR}
        site = (o.get("application_url") or "").strip()
        if site.startswith("http"): oz["site"] = site
        oz = {k: v for k, v in oz.items() if v}
        if not oz: continue
        r["ozet"] = oz; n_oz += 1
        b = x.setdefault("basvuru", {})
        b.pop("site_acilmiyor", None); b.pop("site_ana", None)
        if oz.get("site"):
            b["site"] = oz["site"]; n_site += 1
            hedef = oz["site"]
            if not acilir(oz["site"]):
                b["site_acilmiyor"] = True; b["site_ana"] = hedef = ana_site(oz["site"])
            if not b.get("online") or "yatirimadestek.gov.tr" in b["online"] or b["online"] == oz["site"]: b["online"] = hedef
        # Özet bilgi formu (PDF) okunamamışsa bölümler platformun özetinden gelir
        eski = r.get("bolumler") or []
        if not any((k.get("baslik") or "").startswith("Kimler yararlanabilir?") and "platform" not in k["baslik"] for k in eski):
            yeni = [{"baslik": bas, "metin": oz[k]} for k, _, bas in ALANLAR if oz.get(k)]
            if yeni:
                aciklama = [k for k in eski if k.get("baslik") == "Program açıklaması"]
                r["bolumler"] = aciklama + yeni
                r["metin_kaynagi"] = "platform-ozet"
    DATA.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{n_oz} programa özet bilgi, {n_site} programa başvuru sitesi, {n_tar} programa son başvuru tarihi eklendi")


if __name__ == "__main__":
    try: main()
    except requests.RequestException as e:
        print("Platform verisi okunamadı, data.json değiştirilmedi:", e, file=sys.stderr)
