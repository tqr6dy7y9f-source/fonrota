"""
FonRota tarayıcı eklentisini hazırlar:
  - eklenti/ayar.js        (config.js'deki Supabase adresi, herkese açık anahtar ve site adresi)
  - eklenti/icons/*.png    (sitenin uygulama simgesinden)
  - manifest'teki Supabase izni
  - assets/fonrota-eklenti.zip (sitedeki "Eklentiyi indir" düğmesinin dosyası)
Kullanım: python tools/eklenti.py
"""
import json, re, zipfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
E = ROOT / "eklenti"
cfg = (ROOT / "config.js").read_text(encoding="utf-8")
al = lambda k: re.search(k + r':\s*"([^"]*)"', cfg)[1]
ayar = {"SUPABASE_URL": al("SUPABASE_URL"), "SUPABASE_ANON_KEY": al("SUPABASE_ANON_KEY"), "SITE_URL": al("SITE_URL")}
(E / "ayar.js").write_text("// tools/eklenti.py tarafından config.js'den üretilir; elle değiştirme.\nconst AYAR = " + json.dumps(ayar, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")

m = json.loads((E / "manifest.json").read_text(encoding="utf-8"))
from urllib.parse import urlparse
site = urlparse(ayar["SITE_URL"]); site_kok = f"{site.scheme}://{site.netloc}/*"
# Kurum siteleri: FonRota'dan açılan sekmede formu kendiliğinden doldurabilmek için (diğer sitelerde simgeden "Bu sayfayı doldur")
KURUM = ["*://*.gov.tr/*", "*://*.org.tr/*", "*://*.edu.tr/*", "*://*.bel.tr/*", "*://*.com.tr/*", "https://docs.google.com/forms/*", "https://forms.office.com/*", site_kok]
m["host_permissions"] = ([ayar["SUPABASE_URL"].rstrip("/") + "/*"] if ayar["SUPABASE_URL"] else []) + KURUM
m["content_scripts"] = [{"matches": [ayar["SITE_URL"] + "*", "http://localhost/*"], "js": ["site.js"], "run_at": "document_start"}]
(E / "manifest.json").write_text(json.dumps(m, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

(E / "icons").mkdir(exist_ok=True)
kaynak = Image.open(ROOT / "assets" / "icons" / "icon-512.png")
for s in (16, 32, 48, 128):
    kaynak.resize((s, s), Image.LANCZOS).save(E / "icons" / f"{s}.png", optimize=True)

zp = ROOT / "assets" / "fonrota-eklenti.zip"
with zipfile.ZipFile(zp, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(E.rglob("*")):
        if f.is_file() and not f.name.startswith("."):
            z.write(f, "fonrota-eklenti/" + str(f.relative_to(E)))
# Firefox paketi: arka plan sayfası (hizmet çalışanı yerine), sabit eklenti kimliği ve veri bildirimi; manifest zip'in kökünde olmalı
mf = json.loads(json.dumps(m))
mf["background"] = {"scripts": ["ayar.js", "ortak.js", "arkaplan.js"]}
mf["browser_specific_settings"] = {"gecko": {"id": "fonrota-eklenti@fonrota", "strict_min_version": "128.0",
    # Eklenti yalnızca giriş için e-posta ve şifreyi FonRota'nın sunucusuna gönderir
    "data_collection_permissions": {"required": ["authenticationInfo"]}}}
zf = ROOT / "assets" / "fonrota-eklenti-firefox.zip"
with zipfile.ZipFile(zf, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(E.rglob("*")):
        if f.is_file() and not f.name.startswith(".") and f.name != "manifest.json":
            z.write(f, str(f.relative_to(E)))
    z.writestr("manifest.json", json.dumps(mf, ensure_ascii=False, indent=2) + "\n")
# Aynı paket .xpi uzantısıyla da: Safari .zip'i indirince kendiliğinden açar, .xpi'ye dokunmaz; Mozilla ikisini de kabul eder
import shutil; shutil.copyfile(zf, ROOT / "assets" / "fonrota-eklenti-firefox.xpi")
print("firefox:", zf.relative_to(ROOT), zf.stat().st_size, "bayt")
# Sitedeki ve eklentideki "yeni sürüm var" uyarısı bu dosyayı okur
(ROOT / "assets" / "eklenti-surum.json").write_text(json.dumps({"surum": m["version"]}) + "\n", encoding="utf-8")
print("eklenti:", m["version"], "->", zp.relative_to(ROOT), zp.stat().st_size, "bayt")
