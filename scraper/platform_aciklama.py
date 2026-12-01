"""
Özet bilgi formu olmayan platform programlarına resmi metin ekler.

Destekler Platformu (yatirimadestek.gov.tr) bazı programlar için özet bilgi formu (PDF) yayımlamıyor; bu
programların sayfasında "Kimler yararlanabilir?" gibi bölümler boş kalıyor, sitede sade anlatım çıkmıyor ve
uygunluk testi kimlerin başvurabileceğini okuyamıyor. Oysa platform aynı programların açıklamasını ve
"kimler yararlanabilir" bilgisini kendi veri servisinde (api.yatirimadestek.gov.tr) tutuyor ve sayfasında gösteriyor.

Bu betik scrape.py'den sonra çalışır ve bölümü boş her platform programı için bu kaydı okuyup metni
DEĞİŞTİRMEDEN ekler:
    resmi.bolumler = [{"baslik": "Program açıklaması", ...}, {"baslik": "Kimler yararlanabilir?", ...}, {"baslik": "İletişim", ...}]
    resmi.metin_kaynagi = "platform-kaydi"   (sitede "özet bilgi formu" yerine "platformdaki program kaydı" yazılır)

Kullanım: python scraper/platform_aciklama.py
"""
import json, sys, time
from pathlib import Path

import requests

DATA = Path(__file__).resolve().parent.parent / "data.json"
API = "https://api.yatirimadestek.gov.tr/api/support_programs"
S = requests.Session(); S.headers["User-Agent"] = "Mozilla/5.0 (compatible; FonRota/1.0; +https://tqr6dy7y9f-source.github.io/fonrota/)"


def temiz(t):
    return "\n".join(l.rstrip() for l in (t or "").replace("\r\n", "\n").strip().split("\n"))


def main():
    d = json.loads(DATA.read_text(encoding="utf-8"))
    n = 0
    for x in d["destekler"]:
        r = x.get("resmi")
        if not r or "yatirimadestek.gov.tr/program/" not in (r.get("sayfa") or ""):
            continue
        eski = r.get("bolumler") or []
        if any((b.get("baslik") or "").startswith("Kimler") for b in eski):
            continue                                   # özet formu düzgün okunmuş
        if any("platform kaydı" in (b.get("baslik") or "") for b in eski) or r.get("metin_kaynagi") == "platform-kaydi":
            continue
        pid = r["sayfa"].rstrip("/").rsplit("/", 1)[-1]
        try:
            j = S.get(API, params={"select": "title,description,eligibility_criteria,contact_info", "id": "eq." + pid}, timeout=40).json()
        except Exception as e:
            print(x["id"], "okunamadı:", e, file=sys.stderr); continue
        time.sleep(0.5)
        if not j: continue
        k = j[0]
        b = [(baslik, temiz(k.get(alan))) for baslik, alan in
             (("Program açıklaması", "description"), ("Kimler yararlanabilir?", "eligibility_criteria"), ("İletişim", "contact_info"))]
        b = [{"baslik": t, "metin": m} for t, m in b if m]
        if not b: continue
        if eski:
            # özet formu var ama "Kimler yararlanabilir?" bölümü okunamamış: platform kaydı ayrıca, kaynağı başlıkta belirtilerek eklenir
            r["bolumler"] = eski + [{"baslik": k["baslik"] + " (platform kaydı)", "metin": k["metin"]} for k in b if k["baslik"] != "İletişim"]
        else:
            r["bolumler"] = b
            r["metin_kaynagi"] = "platform-kaydi"
        n += 1
    DATA.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    print(n, "programa platform kaydındaki metin eklendi")


if __name__ == "__main__":
    main()
