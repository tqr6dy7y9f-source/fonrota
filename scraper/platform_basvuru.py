"""
Destekler Platformu'ndan (yatirimadestek.gov.tr) gelen programlar için başvuru adresini özet bilgi formundan çıkarır.

Platformdaki her programın "Özet Bilgi Formu" (PDF) var; başvurunun yapıldığı site ya da kurumun program sayfası
bu formun içinde çoğunlukla bir bağlantı olarak duruyor. Bu betik formu indirip içindeki bağlantıları (metindeki
adresler ve tıklanabilir bağlantılar) okur, en uygun olanı basvuru.ozet_link olarak yazar. Formda kullanılabilir
bağlantı yoksa kurumun kendi sitesi basvuru.kurum_site olarak yazılır. Böylece sitedeki başvuru düğmeleri
kullanıcıyı yatırımadestek.gov.tr'ye değil, başvurunun yapıldığı yere götürür.

Sıra: başvuru sistemi (giriş, PBS, e-Devlet, DYS...) > programın kurum sitesindeki sayfası > kurumun sitesi.
Mevzuat metinleri, PDF/Word dosyaları, e-posta ve faiz tablosu bağlantıları başvuru adresi sayılmaz.

Kullanım: python scraper/platform_basvuru.py   (platform_ozet.py'den sonra)
"""
import json, re, zlib
from pathlib import Path
from urllib.parse import urlparse

import requests

DATA = Path(__file__).resolve().parent.parent / "data.json"
S = requests.Session(); S.headers["User-Agent"] = "Mozilla/5.0 (compatible; FonRota/1.0)"

KURUM_SITE = {
    "Ticaret Bakanlığı": "https://www.ticaret.gov.tr/destekler",
    "Türk Eximbank": "https://www.eximbank.gov.tr",
    "Tarım ve Orman Bakanlığı": "https://www.tarimorman.gov.tr/Konular/Tarimsal-Destekler",
    "TÜBİTAK": "https://tubitak.gov.tr/tr/destekler",
    "SGK": "https://www.sgk.gov.tr",
    "Kültür ve Turizm Bakanlığı": "https://www.ktb.gov.tr",
    "Sanayi ve Teknoloji Bakanlığı": "https://www.sanayi.gov.tr",
    "KOSGEB": "https://www.kosgeb.gov.tr/site/tr/genel/destekler/3/destekler",
    "İŞKUR": "https://www.iskur.gov.tr",
    "Enerji ve Tabii Kaynaklar Bakanlığı": "https://enerji.gov.tr",
    "Sivil Toplumla İlişkiler Genel Müdürlüğü": "https://www.siviltoplum.gov.tr",
    "Türkiye Kalkınma ve Yatırım Bankası": "https://kalkinma.com.tr",
    "Çevre Şehircilik ve İklim Değişikliği Bakanlığı": "https://csb.gov.tr",
    "Kredi Garanti Fonu (KGF)": "https://www.kgf.com.tr",
}
DISLA = re.compile(r"mevzuat|kaysis\.gov\.tr|resmigazete|\.(pdf|docx?|xlsx?)(\?|$)|^mailto:|faiz-ve-kar-payi|testsite\.|yatirimadestek|"
                   r"dengemusavirlik|facebook|twitter|instagram|youtube|linkedin", re.I)
SISTEM = re.compile(r"basvur|giris|signin|login|portal|pbs\.|eteydeb|edevlet|e-?devlet|dys\.|katip|hibedestek|uygulama|online", re.I)


def pdf_baglantilari(b):
    """PDF'teki tıklanabilir bağlantılar (/URI) ve metinde geçen adresler; sıkıştırılmış nesneler de açılır."""
    parcalar = [b]
    for m in re.finditer(rb"stream\r?\n(.*?)\r?\nendstream", b, re.S):
        try: parcalar.append(zlib.decompress(m.group(1)))
        except Exception: pass
    out = []
    for p in parcalar:
        out += [m.group(1).decode("latin1") for m in re.finditer(rb"/URI\s*\(([^)]*)\)", p)]
    return out


def puan(u):
    p = urlparse(u)
    if not p.hostname or DISLA.search(u): return -1
    s = 0
    if SISTEM.search(p.hostname + p.path): s += 30
    s += min(len([x for x in p.path.split("/") if x]), 5) * 4   # programın kendi sayfası, ana sayfadan iyidir
    if p.scheme == "https": s += 1
    return s


def sec(adresler):
    aday = sorted({a.strip().rstrip(".,;)") for a in adresler if a.strip()}, key=lambda u: (-puan(u), u))
    aday = [u for u in aday if puan(u) >= 0]
    if not aday: return None
    u = aday[0]
    if not u.startswith("http"): u = "https://" + u
    return {"url": u, "ad": "Başvuru sistemi" if SISTEM.search(urlparse(u).hostname + urlparse(u).path) else "Kurumun program sayfası"}


def main():
    d = json.loads(DATA.read_text(encoding="utf-8"))
    n = bulunan = yedek = 0
    for x in d["destekler"]:
        if "yatirimadestek" not in (x.get("url") or ""): continue
        n += 1
        b = x.setdefault("basvuru", {})
        r = x.get("resmi") or {}
        adresler = []
        for belge in r.get("belgeler") or []:
            if "ozet" not in belge.get("url", "").lower(): continue
            try:
                yanit = S.get(belge["url"], timeout=40)
                if yanit.ok: adresler += pdf_baglantilari(yanit.content)
            except requests.RequestException:
                pass
        yer = next((k["metin"] for k in r.get("bolumler", []) if k["baslik"].startswith("Başvuru yeri")), "")
        adresler += re.findall(r"https?://[^\s,;)]+|www\.[^\s,;)]+", yer)
        secilen = sec(adresler)
        if secilen: b["ozet_link"] = secilen; bulunan += 1
        else: b.pop("ozet_link", None)
        if x.get("kurum") in KURUM_SITE: b["kurum_site"] = KURUM_SITE[x["kurum"]]
        if not secilen: yedek += 1
    DATA.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{n} platform programı: {bulunan} tanesinde özet formundan başvuru adresi bulundu, {yedek} tanesinde kurumun sitesi kullanılacak.")


if __name__ == "__main__":
    main()
