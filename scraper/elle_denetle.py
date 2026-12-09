"""Elle eklenen desteklerin haftalık denetimi.

Bu kayıtların kurum sayfaları düzensiz olduğu için bilgileri otomatik değiştirilmez.
Bunun yerine her hafta:
  * her kaydın sayfası açılıyor mu (kırık bağlantı),
  * yayındaki bir kaydın sayfasında "başvurular sona erdi" gibi bir ifade çıktı mı,
  * kapalı işaretli bir kaydın sayfasında "çağrı açıldı / başvurular başladı" gibi bir ifade çıktı mı
kontrol edilir. Bulunanlar scraper/elle_rapor.json dosyasına ve GitHub Actions çalıştırma
özetine yazılır; kayıt elle_kontrol.json ya da elle_destekler.json'dan elle güncellenir.
"""
import hashlib, json, os, re
from datetime import date
from pathlib import Path

import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent
UA = {"User-Agent": "Mozilla/5.0 (compatible; FonRota-denetim/1.0)", "Accept-Language": "tr-TR,tr;q=0.9"}
KAPANDI = re.compile(r"başvurular(ı)? (sona er|kapan|tamamlan)|başvuru (dönemi|süresi) (sona er|dol)|başvuruya kapalı|başvuruya kapanmış", re.I)
ACILDI = re.compile(r"(çağrı(sı)?|başvurular(ı)?|dönem(i)?) (başvuruya )?(açıldı|başladı|devam ediyor)|başvuruya açıl", re.I)


def sayfa_metni(url):
    r = requests.get(url, headers=UA, timeout=25, allow_redirects=True)
    if r.status_code >= 400:
        return r.status_code, ""
    r.encoding = r.apparent_encoding or r.encoding
    s = BeautifulSoup(r.text, "html.parser")
    for t in s(["script", "style", "noscript"]):
        t.decompose()
    return r.status_code, re.sub(r"\s+", " ", s.get_text(" "))


def cumle(metin, m):
    a, b = max(0, m.start() - 120), min(len(metin), m.end() + 120)
    return "…" + metin[a:b].strip() + "…"


def main():
    destekler = json.loads((ROOT / "elle_destekler.json").read_text(encoding="utf-8"))["destekler"]
    kontrol = json.loads((ROOT / "elle_kontrol.json").read_text(encoding="utf-8"))
    bugun = date.today().isoformat()
    rapor = {"tarih": bugun, "kirik": [], "kapanmis_olabilir": [], "acilmis_olabilir": [], "tarihi_gecen": []}
    for x in destekler:
        url = (x.get("sayfa") or {}).get("url") or x.get("url")
        kapali = (kontrol.get(x["id"]) or {}).get("kapali")
        kayit = {"id": x["id"], "ad": x["ad"], "url": url}
        if x.get("son_basvuru") and x["son_basvuru"] < bugun:
            rapor["tarihi_gecen"].append({**kayit, "son_basvuru": x["son_basvuru"]})
        try:
            kod, metin = sayfa_metni(url)
        except requests.RequestException as e:
            rapor["kirik"].append({**kayit, "hata": type(e).__name__})
            continue
        if not metin:
            rapor["kirik"].append({**kayit, "hata": f"HTTP {kod}"})
            continue
        m = (ACILDI if kapali else KAPANDI).search(metin)
        if m:
            rapor["acilmis_olabilir" if kapali else "kapanmis_olabilir"].append({**kayit, "ifade": cumle(metin, m)})
    # Kaynak sayfalar: destek, çağrı ve başvuru geçen satırlar değişti mi (yeni program ya da kapanan çağrı olabilir)
    kaynak_yol, iz_yol = ROOT / "kaynak_sayfalar.json", ROOT / "kaynak_izleri.json"
    rapor["kaynak_degisti"], rapor["kaynak_acilmadi"] = [], []
    if kaynak_yol.exists():
        eski = json.loads(iz_yol.read_text(encoding="utf-8")) if iz_yol.exists() else {}
        yeni = {}
        ilgili = re.compile(r"destek|çağrı|program|başvuru|kredi|hibe|20\d\d", re.I)
        for k in json.loads(kaynak_yol.read_text(encoding="utf-8"))["sayfalar"]:
            try:
                kod, metin = sayfa_metni(k["url"])
            except requests.RequestException as e:
                rapor["kaynak_acilmadi"].append({**k, "hata": type(e).__name__}); yeni[k["url"]] = eski.get(k["url"]); continue
            if not metin:
                rapor["kaynak_acilmadi"].append({**k, "hata": f"HTTP {kod}"}); yeni[k["url"]] = eski.get(k["url"]); continue
            satirlar = sorted({c.strip() for c in re.split(r"(?<=[.!?])\s+|\s{3,}", metin) if ilgili.search(c) and 15 < len(c.strip()) < 300})
            iz = hashlib.sha1("\n".join(satirlar).encode()).hexdigest()
            yeni[k["url"]] = iz
            if eski.get(k["url"]) and eski[k["url"]] != iz: rapor["kaynak_degisti"].append(k)
        iz_yol.write_text(json.dumps(yeni, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (ROOT / "elle_rapor.json").write_text(json.dumps(rapor, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    basliklar = [("kirik", "Sayfası açılmayan"), ("kapanmis_olabilir", "Kapanmış olabilir (yayında)"),
                 ("acilmis_olabilir", "Yeniden açılmış olabilir (kapalı işaretli)"), ("tarihi_gecen", "Son başvuru tarihi geçti (listeden kendiliğinden çıktı)"),
                 ("kaynak_degisti", "Kaynak sayfada destek/çağrı bilgisi değişti (yeni program ya da kapanan çağrı olabilir)"), ("kaynak_acilmadi", "Kaynak sayfa açılmadı")]
    satirlar = [f"## Elle eklenen destekler: haftalık denetim ({bugun})", f"{len(destekler)} kayıt denetlendi."]
    for k, b in basliklar:
        if rapor[k]:
            satirlar.append(f"\n### {b} ({len(rapor[k])})")
            satirlar += [f"- [{r['ad']}]({r['url']})" + (f" `{r['id']}`" if r.get('id') else "") + (f": {r.get('hata') or r.get('ifade') or r.get('son_basvuru')}" if (r.get('hata') or r.get('ifade') or r.get('son_basvuru')) else "") for r in rapor[k]]
    if not any(rapor[k] for k, _ in basliklar):
        satirlar.append("Dikkat gerektiren kayıt yok.")
    ozet = "\n".join(satirlar)
    print(ozet)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write(ozet + "\n")


if __name__ == "__main__":
    main()
