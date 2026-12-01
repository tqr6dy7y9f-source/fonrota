"""
Kurumların kendi program sayfalarını bulur ve data.json'a ekler.

Destekler Platformu (yatirimadestek.gov.tr) birçok program için yalnızca özet bilgi formunu (PDF) yayımlar;
"Başvur" bağlantısı yine platforma döner. Bu betik, scrape.py data.json'ı oluşturduktan sonra:

  1. Kurumların (KOSGEB, TÜBİTAK, Eximbank, Ticaret Bakanlığı, SGK, İŞKUR, KGF, Sanayi Bakanlığı) resmi
     sitelerindeki destek/ürün sayfalarını gezer ve bağlantı + bağlantı metni listesini çıkarır,
  2. platforma bağlı her programı bu sayfalarla eşleştirir. Tahmin yoktur: sayfanın başlığı ya da adresi
     programın adıyla kelime kelime aynı olmalıdır ("İhracat Konsorsiyumu" ≠ "E-İhracat Konsorsiyumu"),
  3. eşleşen sayfanın gerçekten açıldığını kontrol eder,
  4. her programa şunları yazar:
       basvuru.kurum_sayfasi = {url, baslik, kontrol}   (yalnızca doğrulanmış birebir eşleşme)
       basvuru.sekil = otomatik | e-devlet | sistem | kurum | None   (özet formdaki "Başvuru yeri" metninden)
       basvuru.online = kurum sayfası; yoksa "Başvuru yeri" metninde yazan resmi adres; yoksa platform (eskisi gibi)

Bir kurumun sitesi o hafta açılmazsa önceki taramada bulunan sayfa listesi (scraper/kurum_sayfalari.json) kullanılır.
Kullanım: python scraper/kurum_sayfalari.py
"""
import html, json, re, sys, time, unicodedata
from datetime import date
from pathlib import Path
from urllib.parse import urljoin, urlparse

import requests

ROOT = Path(__file__).resolve().parent
DATA = ROOT.parent / "data.json"
CACHE = ROOT / "kurum_sayfalari.json"
UA = "Mozilla/5.0 (compatible; FonRota/1.0; +https://tqr6dy7y9f-source.github.io/fonrota/)"
DELAY = 1.5                     # saniye: sitelere nazik davranmak için
S = requests.Session(); S.headers["User-Agent"] = UA

# kurum adı (data.json'daki gibi): (başlangıç sayfaları, izinli adres deseni, derinlik)
KURUM = {
    "Türk Eximbank": (["https://www.eximbank.gov.tr/", "https://www.eximbank.gov.tr/tr/urun-ve-hizmetlerimiz/krediler"],
                      r"^https://www\.eximbank\.gov\.tr/tr/urun-ve-hizmetlerimiz/", 3),
    "KOSGEB": (["https://www.kosgeb.gov.tr/site/tr/genel/destekler/3/destekler"],
               r"^https://www\.kosgeb\.gov\.tr/site/tr/genel/(destekler|detay|destekdetay)/", 1),
    "TÜBİTAK": (["https://tubitak.gov.tr/tr/destekler/sanayi", "https://tubitak.gov.tr/tr/destekler"],
                r"^https://tubitak\.gov\.tr/tr/destekler/(sanayi|akademik/uluslararasi)", 2),
    "Ticaret Bakanlığı": (["https://www.ticaret.gov.tr/destekler"], r"^https://www\.ticaret\.gov\.tr/destekler", 2),
    "Kredi Garanti Fonu (KGF)": (["https://www.kgf.com.tr/index.php/tr/"], r"^https://www\.kgf\.com\.tr/index\.php/tr/", 1),
    "Sanayi ve Teknoloji Bakanlığı": (["https://www.sanayi.gov.tr/destek-ve-tesvikler/yatirim-tesvik-sistemleri"], r"^https://www\.sanayi\.gov\.tr/", 1),
    "İŞKUR": (["https://www.iskur.gov.tr/"], r"^https://www\.iskur\.gov\.tr/", 1),
    "SGK": (["https://www.sgk.gov.tr/"], r"^https://www\.sgk\.gov\.tr/", 1),
}
YASAK = re.compile(r"\.(pdf|docx?|xlsx?|zip|jpe?g|png)$|/PhoneBook/|/Admin/|/content/files/|/remove-cache", re.I)
A = re.compile(r'<a\b[^>]*href="([^"#]+)"[^>]*>(.*?)</a>', re.S | re.I)


def getir(url, deneme=3):
    for i in range(deneme):
        try:
            r = S.get(url, timeout=40)
            if r.status_code != 200: return r.url, None
            if not r.encoding or r.encoding.lower() == "iso-8859-1": r.encoding = r.apparent_encoding
            return r.url, r.text
        except requests.RequestException:
            time.sleep(3 + 3 * i)
    return url, None


def tara(tohum, desen, derinlik, sinir=160):
    gor, sayfa, sira, d = set(), {}, [(u, 0) for u in tohum], re.compile(desen)
    while sira and len(gor) < sinir:
        u, k = sira.pop(0)
        if u in gor: continue
        gor.add(u)
        son, s = getir(u); time.sleep(DELAY)
        if not s: continue
        for h, t in A.findall(s):
            h = urljoin(son, h).split("#")[0]
            if not d.search(h) or YASAK.search(h): continue
            t = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t))).strip()
            if not t: t = re.sub(r"[-_]+", " ", urlparse(h).path.rstrip("/").rsplit("/", 1)[-1])
            if t and (h not in sayfa or len(t) > len(sayfa[h])): sayfa[h] = t
            if k + 1 < derinlik and h not in gor: sira.append((h, k + 1))
    return [{"url": h, "metin": t} for h, t in sayfa.items()]


# ---------- eşleştirme ----------
def norm(s):
    s = s.replace("İ", "i").replace("I", "ı").lower().translate(str.maketrans("çğıöşüâî", "cgiosuai"))
    return re.sub(r"[^a-z0-9 ]+", " ", unicodedata.normalize("NFKD", s))
DUR = set("ve ile icin bir bu da de programi program destegi destek desteklenmesi destekleri yonelik kapsaminda uygulanan sayili tc".split())
def kok(w):  # kaba Türkçe ek atma: 'kredileri' ~ 'kredisi' ~ 'kredi'
    while True:
        for e in ("leri", "lari", "ler", "lar", "si", "su", "i", "u"):
            if len(w) > 4 and w.endswith(e): w = w[: -len(e)]; break
        else: return w
def toks(s): return {kok(w) for w in norm(s).split() if w not in DUR}


def sayfa_bul(ad, sayfalar):
    A_, tam = toks(ad), " ".join(norm(ad).split())
    bulunan = {}
    for p in sayfalar:
        if " ".join(norm(p["metin"]).split()) == tam:
            bulunan.setdefault(p["url"].rstrip("/"), p); continue
        if len(A_) < 2: continue          # tek anlamlı kelimeli adlar ('İşkur Destekleri') yalnızca birebir eşleşir
        if toks(p["metin"]) == A_ or toks(p["url"].rstrip("/").rsplit("/", 1)[-1]) == A_:
            bulunan.setdefault(p["url"].rstrip("/"), p)
    # birden çok sayfa çıkarsa yalnızca hepsi aynı başlıklıysa (aynı sayfa iki menüde) kabul et
    if bulunan and len({" ".join(norm(p["metin"]).split()) for p in bulunan.values()}) == 1:
        return list(bulunan.values())
    return []


URL = re.compile(r"(?:https?://)?(?:[a-z0-9-]+\.)+(?:gov\.tr|com\.tr|org\.tr)(?:/[^\s)\"”,;]*)?", re.I)
def yer_adres(t):
    for m in URL.findall(t or ""):
        if "@" in m or "yatirimadestek" in m: continue
        return (m if m.startswith("http") else "https://" + m).rstrip(".,")
    return None


def sekil(t):
    l = norm(t or "")
    if re.search(r"basvuru sarti (bulunmamaktadir|aranmayacak|aranmaz)|basvuru alinmaksizin|basvuru yapilmasina gerek|otomatik olarak (kontrol|uygulan)", l): return "otomatik"
    if "e devlet" in l: return "e-devlet"
    if re.search(r"e sgk|e bildirge|prodis|edsis|prosis|e tuys|interaktif vergi|pbs tubitak|uzerinden|elektronik imza|cevrimici|online", l): return "sistem"
    if re.search(r"mudurlug|merkezine|banka|temsilcilik|daire baskanlig|kurul|evrak|baskanligina", l): return "kurum"
    return None


def acilir(url):
    for i in range(2):
        try:
            r = S.get(url, timeout=40, allow_redirects=True, stream=True); r.close()
            return r.status_code == 200
        except requests.RequestException:
            time.sleep(3)
    return False


def main():
    d = json.loads(DATA.read_text(encoding="utf-8"))
    eski = json.loads(CACHE.read_text(encoding="utf-8")) if CACHE.exists() else {}
    hedef = [x for x in d["destekler"] if "yatirimadestek.gov.tr" in ((x.get("basvuru") or {}).get("online") or "")]
    kurumlar = {x["kurum"] for x in hedef} & set(KURUM)
    sayfalar = {}
    for k in sorted(kurumlar):
        try: s = tara(*KURUM[k])
        except Exception as e: print(k, "tarama hatası:", e, file=sys.stderr); s = []
        if len(s) < 3 and eski.get(k):               # site o hafta açılmadıysa önceki liste
            print(k, "açılmadı; önceki tarama kullanılıyor", file=sys.stderr); s = eski[k]
        sayfalar[k] = s
        print(k, len(s), "bağlantı", file=sys.stderr)
    CACHE.write_text(json.dumps({**eski, **sayfalar}, ensure_ascii=False, indent=1), encoding="utf-8")

    bugun, say = date.today().isoformat(), {"kurum_sayfasi": 0, "pdf_adresi": 0, "otomatik": 0, "platformda": 0}
    for x in hedef:
        b = x["basvuru"]
        yer = next((k.get("metin") for k in (x.get("resmi") or {}).get("bolumler") or [] if "yer" in (k.get("baslik") or "").lower()), "")
        b["sekil"] = sekil(yer)
        if b["sekil"] == "otomatik": say["otomatik"] += 1
        ks = next((p for p in sayfa_bul(x["ad"], sayfalar.get(x["kurum"], [])) if acilir(p["url"])), None)
        if ks:
            b["kurum_sayfasi"] = {"url": ks["url"], "baslik": ks["metin"], "kontrol": bugun}
            b["online"] = ks["url"]; say["kurum_sayfasi"] += 1
        elif yer_adres(yer):
            b["online"] = yer_adres(yer); say["pdf_adresi"] += 1
        else:
            say["platformda"] += 1
    DATA.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    print(len(hedef), "platform programı:", say)


if __name__ == "__main__":
    main()
