"""Her desteğin KENDİ resmi dosyalarından "başvurmadan önce hazır olması gerekenler" listesini çıkarır.

Kaynaklar (programın kendisine ait olanlar; genel liste kullanılmaz):
  - Destekler Platformu kayıtlarında programın genelgesi, usul ve esasları, uygulama esasları, evrak listesi (resmi.belgeler)
  - Kalkınma ajansı / kurum kayıtlarında başvuru rehberi PDF'i (basvuru.rehber)
  - Elle eklenen kayıtlarda kurumun program sayfası (sayfa.url)

Siteye yalnızca okunup doğrulanmış listeler girer (scraper/basvuru_belgeleri_elle.json): data.json'da
x.basvuru.hazirlik = {kaynak:{ad,url}, ek_kaynak?, adimlar?, belgeler:[...], not?, kontrol}.
--aday ile listesi olmayan programlar için resmi dosyalardan otomatik aday liste çıkarılır (scraper/belge_adaylari.json);
bunlar siteye girmez, doğru olanlar elle dosyasına taşınır.
Çalıştırma: python scraper/basvuru_belgeleri.py [--aday]  (--aday için pdftotext ve isteğe bağlı libreoffice gerekir)
"""
import json, re, subprocess, sys, tempfile, datetime, hashlib
from pathlib import Path
from urllib.parse import urlparse

import requests
from bs4 import BeautifulSoup

KOK = Path(__file__).resolve().parent.parent
DATA = KOK / "data.json"
ONBELLEK = Path(tempfile.gettempdir()) / "fonrota_belge_onbellek"
ONBELLEK.mkdir(exist_ok=True)
S = requests.Session(); S.headers["User-Agent"] = "Mozilla/5.0 (compatible; FonRota/1.0)"

# Bu dosyalar belge listesi içermez (özet, sunum, görsel, kanun metni, soru-cevap...)
ATLA = re.compile(r"(^|/)(ozet|sss|sorular|sunum|tanitim|liste-|turler_listesi|kefalet_verilen|tesvik_uygulama_telefon|destekler-ozet|kultur-endustrileri)|kilavuz|\.(jpe?g|png|zip|rar|xlsx?)$|kanun|2872-cevre", re.I)
# Öncelik: adı belge/evrak listesi olanlar, sonra rehber/esaslar/genelge
ONCELIK = [(re.compile(r"evrak|belge_listesi|basvuru[-_]belge|destekleyici-belge", re.I), 40),
           (re.compile(r"rehber", re.I), 30), (re.compile(r"esas|genelge|uygulama|talimat|yonerge|teblig", re.I), 20),
           (re.compile(r"karar|yonetmelik", re.I), 5)]

CAPA = re.compile(
    r"(başvuru|basvuru|istenen|gerekli|sunulacak|sunulması gereken|eklenecek|ibraz edilecek|yüklenecek|yüklenmesi gereken|destekleyici|aranan)\s+(belge|evrak|doküman)"
    r"|aşağıdaki\s+(belge|evrak)|aşağıda\s+(yer alan|belirtilen|sayılan)\s+(belge|evrak)|belgeler(in)?\s+(ile birlikte|eklenerek|sunulur|ibraz)"
    r"|evrak\s+listesi|belge\s+listesi|BAŞVURU\s+BELGELERİ|İSTENEN\s+BELGELER|GEREKLİ\s+BELGELER", re.I)
MADDE = re.compile(r"^\s*(?:(\d{1,2}|[a-zçğıöşü]|[ivx]{1,4})\s*[\.\)\-]|[-•▪●■◦○♦➢✓]|o\s)\s*(.+)$", re.I)
BELGE_KELIME = re.compile(r"belge|form|fatura|sözleşme|liste|beyan|sirküler|rapor|kopya|suret|onaylı|taahhüt|dilekçe|tablo|plan|gazete|levha|yazı|kayıt|ruhsat|tapu|özgeçmiş|diploma|sertifika|şartname|teklif|bildirge|dekont|vekaletname|fotokopi|örneği|çıktı", re.I)
DUR = re.compile(r"^\s*(\d+\.\s*)?(madde|bölüm|kısım|değerlendirme|ödeme|yürürlük|yürütme|tanımlar|amaç|kapsam|dayanak)\b", re.I)


def indir(url):
    ad = hashlib.sha1(url.encode()).hexdigest()[:16] + Path(urlparse(url).path).suffix.lower()
    yol = ONBELLEK / ad
    if yol.exists() and yol.stat().st_size > 0:
        return yol
    try:
        r = S.get(url, timeout=40)
        if r.status_code != 200 or len(r.content) < 200:
            return None
        yol.write_bytes(r.content)
        return yol
    except requests.RequestException:
        return None


def metne(yol):
    suf = yol.suffix.lower()
    try:
        if suf == ".pdf" or yol.read_bytes()[:4] == b"%PDF":
            return subprocess.run(["pdftotext", "-layout", str(yol), "-"], capture_output=True, text=True, timeout=120).stdout
        if suf in (".doc", ".docx", ".odt", ".rtf"):
            out = ONBELLEK / "txt"; out.mkdir(exist_ok=True)
            subprocess.run(["soffice", "--headless", "--convert-to", "txt:Text", "--outdir", str(out), str(yol)], capture_output=True, timeout=180)
            t = out / (yol.stem + ".txt")
            return t.read_text(errors="ignore") if t.exists() else ""
        if suf in (".htm", ".html", "") or b"<html" in yol.read_bytes()[:2000].lower():
            soup = BeautifulSoup(yol.read_bytes(), "html.parser")
            for s in soup(["script", "style", "nav", "header", "footer"]):
                s.decompose()
            for li in soup.find_all("li"):
                li.insert(0, "\n• "); li.append("\n")
            for b in soup.find_all(["p", "br", "div", "h1", "h2", "h3", "h4", "tr"]):
                b.append("\n")
            return soup.get_text()
    except Exception:
        return ""
    return ""


def temizle(s):
    s = re.sub(r"\s+", " ", s).strip(" .;:,-")
    s = re.sub(r"\(\s*\)", "", s)
    return s[:1].upper() + s[1:] if s else s


def maddeler(satirlar, i):
    """i. satırdaki çapadan sonra gelen madde listesini toplar."""
    out, cur, bos, bas = [], None, 0, None
    for j in range(i + 1, min(i + 120, len(satirlar))):
        ham = satirlar[j]
        s = ham.strip()
        if not s:
            bos += 1
            if bos >= 3 and out:
                break
            continue
        if re.fullmatch(r"\d{1,3}", s) or re.match(r"^(sayfa|page)\s*\d", s, re.I):
            continue  # sayfa numarası
        m = MADDE.match(ham)
        if m:
            bos = 0
            if cur:
                out.append(cur)
            cur = m.group(2)
            if bas is None:
                bas = len(ham) - len(ham.lstrip())
            continue
        if cur is None:
            if j - i > 4:
                return []
            continue  # çapa ile ilk madde arasındaki ara cümle
        if DUR.match(s) or (s.isupper() and len(s) > 8):
            break
        girinti = len(ham) - len(ham.lstrip())
        if bos and girinti <= (bas or 0):
            break
        cur += " " + s; bos = 0
        if len(cur) > 600:
            break
    if cur:
        out.append(cur)
    out = [temizle(x) for x in out]
    return [x for x in out if 4 <= len(x) <= 420]


# Başvuru sonrası (ödeme, dönem raporu, hakediş, itiraz) belgeleri başvurmadan önce hazırlanmaz
SONRA = re.compile(r"dönem rapor|ödeme|hakediş|harcama yetki|itiraz|askı|icmal|sonuç rapor|izleme|teklif zarf|ihale sonrası", re.I)


def ayikla(L):
    """Belge olmayan maddeleri (tanım, uyarı, süreç anlatımı) ayıklar; liste belge listesi değilse boş döner."""
    out = []
    for x in L:
        if re.match(r"^(dikkat|not|önemli)\b", x, re.I):
            continue
        uzun_bilgisiz = len(x) > 150 and not BELGE_KELIME.search(x[:90])
        if uzun_bilgisiz:
            break  # liste bitti, metin sürüyor
        out.append(x)
    if len(out) < 2:
        return []
    tanim = sum(1 for x in out if re.match(r"^[^:]{2,60}:\s", x))
    kirik = sum(1 for x in out if re.search(r"[a-zçğıöşü]- [a-zçğıöşü]", x))
    ort = sum(len(x) for x in out) / len(out)
    if tanim > len(out) * 0.4 or kirik >= 2 or ort > 220:
        return []
    return out


def en_iyi_liste(metin):
    satirlar = metin.replace("\x0c", "\n").splitlines()
    adaylar = []
    for i, s in enumerate(satirlar):
        if not CAPA.search(s):
            continue
        if SONRA.search(s):
            continue
        L = ayikla(maddeler(satirlar, i))
        if len(L) < 2:
            continue
        isabet = sum(1 for x in L if BELGE_KELIME.search(x))
        if isabet < max(2, len(L) * 0.5):
            continue
        puan = isabet * 3 + min(len(L), 15) + (8 if re.search(r"başvuru|basvuru", s, re.I) else 0)
        adaylar.append((puan, L, s.strip()))
    if not adaylar:
        return None
    adaylar.sort(key=lambda a: -a[0])
    return adaylar[0]


def kaynaklar(x):
    out = []
    b = x.get("basvuru") or {}
    for r in (b.get("rehber") or []):
        out.append((r["url"], r.get("ad") or "Başvuru rehberi", 50))
    for d in ((x.get("resmi") or {}).get("belgeler") or []):
        u = d["url"]
        if ATLA.search(urlparse(u).path):
            continue
        p = max([v for r, v in ONCELIK if r.search(u)] or [1])
        out.append((u, d.get("ad") or Path(urlparse(u).path).name, p))
    if x.get("kaynak") in ("elle", "kurum-sitesi") or not x.get("resmi"):
        for u in filter(None, [(x.get("sayfa") or {}).get("url"), b.get("online")]):
            if not re.search(r"yatirimadestek|\.pdf$", u, re.I) and urlparse(u).path.strip("/"):
                out.append((u, "Kurumun program sayfası", 10))
    seen, uniq = set(), []
    for u, a, p in sorted(out, key=lambda t: -t[2]):
        if u not in seen:
            seen.add(u); uniq.append((u, a, p))
    return uniq[:6]


def belge_adi(u, a):
    a = re.sub(r"\.(pdf|docx?|html?)$", "", a, flags=re.I)
    a = re.sub(r"^(ck|ek)[-_]", "", a)
    return a.replace("_", " ").replace("-", " ").strip()


ELLE = KOK / "scraper" / "basvuru_belgeleri_elle.json"
ADAY = KOK / "scraper" / "belge_adaylari.json"


def main():
    """Doğrulanmış listeleri (basvuru_belgeleri_elle.json) data.json'a uygular.
    Listesi olmayan programlar için resmi dosyalardan aday liste çıkarıp belge_adaylari.json'a yazar (siteye girmez, gözden geçirilir)."""
    raw = DATA.read_text(); girintili = raw.startswith("{\n ")
    data = json.loads(raw); L = data["destekler"]
    elle = json.loads(ELLE.read_text())["listeler"]
    bugun = datetime.date.today().isoformat()
    uygulanan, adaylar = 0, {}
    for x in L:
        b = x.setdefault("basvuru", {})
        if x["id"] in elle:
            b["hazirlik"] = {**elle[x["id"]], "kontrol": bugun}
            uygulanan += 1
            continue
        b.pop("hazirlik", None)
        if "--aday" not in sys.argv:
            continue
        en = None
        for u, a, p in kaynaklar(x):
            yol = indir(u)
            if not yol:
                continue
            sonuc = en_iyi_liste(metne(yol))
            if sonuc and (en is None or sonuc[0] + p / 10 > en[0]):
                en = (sonuc[0] + p / 10, sonuc[1], sonuc[2], u, a)
        if en:
            adaylar[x["id"]] = {"ad": x["ad"], "kaynak": en[3], "baslik": temizle(en[2])[:200], "belgeler": en[1][:20]}
    DATA.write_text(json.dumps(data, ensure_ascii=False, indent=1 if girintili else None, separators=None if girintili else (",", ":")))
    if "--aday" in sys.argv:
        ADAY.write_text(json.dumps({"_aciklama": "Otomatik bulunan, henüz doğrulanmamış belge listeleri. Doğru olanlar basvuru_belgeleri_elle.json'a taşınır.", "tarih": bugun, "adaylar": adaylar}, ensure_ascii=False, indent=1))
    print(f"{len(L)} destek: {uygulanan} tanesine kendi resmi belgesinden doğrulanmış başvuru belgesi listesi uygulandı"
          + (f"; {len(adaylar)} program için gözden geçirilecek aday liste çıkarıldı." if "--aday" in sys.argv else "."))


if __name__ == "__main__":
    main()
