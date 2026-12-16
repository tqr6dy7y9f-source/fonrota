/*! FonRota — PDF ve Word başvuru formu doldurucu.
   Kurumun formunu (PDF ya da .docx) kullanıcının profil bilgileriyle doldurup yeni bir dosya üretir.
   Dosya hiçbir sunucuya gönderilmez; her şey tarayıcıda yapılır. Kurumun formu değiştirilmez, yalnızca
   boş alanlara yazılır.
   - Doldurulabilir PDF (AcroForm): alan adlarından tanır.
   - Düz PDF (kurumların çoğu): sayfadaki etiketleri ("İşletme Unvanı" gibi) ve tablo çizgilerini bulur,
     değeri etiketin sağındaki boş hücreye ya da etiketin yanına yazar.
   - Word (.docx): tabloda etiketin yanındaki boş hücreyi ve "Etiket: ……" satırlarını doldurur.
   Gerekenler: window.__fonrota (doldur.js: etiket kuralları), PDFLib + fontkit, pdfjsLib, JSZip. */
(() => {
  if (window.FormDoldur) return;
  const F = () => window.__fonrota;

  function tur(bytes, ad = "") {
    const b = new Uint8Array(bytes.slice(0, 8));
    if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return "pdf";        // %PDF
    if (b[0] === 0x50 && b[1] === 0x4b) return /\.(xlsx|pptx|zip)$/i.test(ad) ? "diger" : "docx";  // PK (zip)
    if (b[0] === 0xd0 && b[1] === 0xcf) return "doc";                                        // eski Word
    return "diger";
  }
  const sayi = v => { const n = Number(String(v).replace(/[^\d]/g, "")); return n ? new Intl.NumberFormat("tr-TR").format(n) : v; };
  function deger(profil, k) {
    let v = F().deger(profil, k); if (!v) return "";
    if (k === "ciro" || k === "bilanco") v = sayi(v) + " TL";
    return String(v);
  }
  const ad = (adlar, k) => F().alanAdi(adlar || {}, k);

  /* ---------------- PDF ---------------- */
  const carp = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const nokta = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

  // Sayfadaki dikey çizgiler (tablo hücre sınırları): dikdörtgenler ve çizgilerden
  async function dikeyCizgiler(sayfa) {
    const OPS = window.pdfjsLib.OPS, ol = await sayfa.getOperatorList();
    const out = [], yigin = [], kareler = [], yatay = []; out.kareler = kareler; out.yatay = yatay; let m = [1, 0, 0, 1, 0, 0];
    const yatayEkle = (x1, y1, x2, y2) => { if (Math.abs(y1 - y2) < 1.5 && Math.abs(x1 - x2) > 4) yatay.push({ y: (y1 + y2) / 2, x0: Math.min(x1, x2), x1: Math.max(x1, x2) }); };
    const dikey = (x1, y1, x2, y2) => { if (Math.abs(x1 - x2) < 1.5 && Math.abs(y1 - y2) > 4) out.push({ x: (x1 + x2) / 2, y0: Math.min(y1, y2), y1: Math.max(y1, y2) }); };
    for (let i = 0; i < ol.fnArray.length; i++) {
      const fn = ol.fnArray[i], a = ol.argsArray[i];
      if (fn === OPS.save) yigin.push(m);
      else if (fn === OPS.restore) m = yigin.pop() || [1, 0, 0, 1, 0, 0];
      else if (fn === OPS.transform) m = carp(m, a);
      else if (fn === OPS.constructPath) {
        const [ops, args] = a; let j = 0, cx = 0, cy = 0;
        for (const op of ops) {
          if (op === OPS.rectangle) {
            const [x, y, w, h] = args.slice(j, j + 4); j += 4;
            const p = [nokta(m, x, y), nokta(m, x + w, y), nokta(m, x + w, y + h), nokta(m, x, y + h)];
            const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
            const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
            if (x1 - x0 > 4.5 && x1 - x0 < 15 && y1 - y0 > 4.5 && y1 - y0 < 15 && Math.abs((x1 - x0) - (y1 - y0)) < 3) kareler.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });   // seçenek kutucuğu
            if (y1 - y0 < 3) yatayEkle(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2);     // ince dikdörtgen = yatay çizgi
            else if (x1 - x0 >= 3) { yatayEkle(x0, y0, x1, y0); yatayEkle(x0, y1, x1, y1); }
            if (x1 - x0 < 3) dikey((x0 + x1) / 2, y0, (x0 + x1) / 2, y1);         // ince dikdörtgen = dikey çizgi
            else if (y1 - y0 > 4) { dikey(x0, y0, x0, y1); dikey(x1, y0, x1, y1); }   // hücre kutusu: iki kenarı
          } else if (op === OPS.moveTo) { [cx, cy] = nokta(m, args[j], args[j + 1]); j += 2; }
          else if (op === OPS.lineTo) { const [x, y] = nokta(m, args[j], args[j + 1]); j += 2; dikey(cx, cy, x, y); yatayEkle(cx, cy, x, y); cx = x; cy = y; }
          else if (op === OPS.curveTo) j += 6; else if (op === OPS.curveTo2 || op === OPS.curveTo3) j += 4;
        }
      }
    }
    return out;
  }

  // Metin parçalarını satırlara, satırları da aralarındaki boşluğa göre öbeklere ayırır
  async function obekler(sayfa) {
    const tc = await sayfa.getTextContent();
    const p = tc.items.filter(i => i.str && i.str.trim()).map(i => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: Math.hypot(i.transform[2], i.transform[3]) || i.height || 10 }));
    p.sort((a, b) => b.y - a.y || a.x - b.x);
    const satirlar = [];
    for (const it of p) { const s = satirlar.find(l => Math.abs(l.y - it.y) < Math.max(2, it.h * 0.3)); if (s) s.p.push(it); else satirlar.push({ y: it.y, p: [it] }); }
    const sonuc = [];
    for (const l of satirlar) {
      l.p.sort((a, b) => a.x - b.x);
      let o = null; const lo = [];
      for (const it of l.p) {
        const dolguMu = t => /^[\s.…_·\-]+$/.test(t);
        if (o && it.x - (o.x1) < Math.max(4, it.h * 0.9) && dolguMu(it.s) === dolguMu(o.s)) { o.s += (it.x - o.x1 > it.h * 0.15 ? " " : "") + it.s; o.x1 = it.x + it.w; o.h = Math.max(o.h, it.h); }
        else { o = { s: it.s, x0: it.x, x1: it.x + it.w, y: it.y, h: it.h }; lo.push(o); }
      }
      for (const x of lo) {
        if (/^[\s.…_·\-]+$/.test(x.s)) { x.dolgu = true; continue; }
        // "E-posta: ……………" tek parçaysa: etiket ile dolgu ayrılır, dolgunun yaklaşık başlangıcı karakter oranından bulunur
        const m = x.s.match(/^(.*?[^\s.…_·])\s*([.…_]{3,}[\s.…_·]*)$/);
        if (m) { const x1 = x.x0 + (x.x1 - x.x0) * (m[1].length / x.s.length); x.dolguBas = x1 + 1; x.dolguSon = x.x1; x.s = m[1]; x.x1 = x1; }
      }
      lo.forEach((x, i) => { x.satir = lo; x.sira = i; }); sonuc.push(...lo);
    }
    return sonuc;
  }

  // Uzun anlatım alanları: formlarda başlığın altındaki boş kutuya yazılır (ör. "2.13. Projenin amacı ve gerekçesi")
  const UZUN = new Set(["konuAmac", "hedefEtki", "projeKonusu", "projeAmaci", "mevcutDurum", "projeHedefleri", "projeEtkisi", "riskler", "surdurulebilirlik", "isletmeTarihcesi", "urunTanitimi", "projeOzeti"]);
  // Başlığın hemen altındaki kutuyu bulur (üst kenarı aynı hizadaki dikey çizgilerin en solu ve en sağı).
  // Kutunun başında formun kendi açıklaması "( ... )" varsa yazı açıklamanın altından başlar; kutuda başka yazı varsa (tablo, kart) kutu kullanılmaz.
  function kutuBul(o, cizgi, ob) {
    const aday = cizgi.filter(c => c.y1 < o.y - 1 && c.y1 > o.y - 150 && c.y1 - c.y0 > 18);
    if (!aday.length) return null;
    const ust = Math.max(...aday.map(c => c.y1)), grup = aday.filter(c => Math.abs(c.y1 - ust) < 3);
    const sol = Math.min(...grup.map(c => c.x)), sag = Math.max(...grup.map(c => c.x)), alt = Math.max(...grup.map(c => c.y0));
    if (sag - sol < 150 || ust - alt < 14) return null;
    const ic = ob.filter(b => !b.dolgu && b !== o && b.y < ust - 1 && b.y > alt + 1 && b.x1 > sol + 2 && b.x0 < sag - 2).sort((a, b) => b.y - a.y);
    if (!ic.length) return { sol, sag, ust, alt };
    if (!/^\(/.test(ic[0].s.trim())) return null;
    const kapanis = ic.findIndex(b => /\)\s*$/.test(b.s.trim()));
    if (kapanis < 0) return null;
    const ustSatir = ic[kapanis], sonraki = ic.slice(kapanis + 1).filter(b => b.y < ustSatir.y - 1);
    if (sonraki.length) return null;
    return { sol, sag, ust: ustSatir.y - ustSatir.h * 0.45, alt };
  }
  // Kutuya sığdığı kadarını yazar; sığmayan kısım için false döner (metnin tamamı ek sayfaya da konur)
  function kutuyaYaz(sayfa, font, kutu, v, renk) {
    const gen = kutu.sag - kutu.sol - 12, yuk = kutu.ust - kutu.alt - 6;
    const satirla = b => { const out = []; for (const par of String(v).split(/\n+/)) { let l = ""; for (const w of par.split(/\s+/).filter(Boolean)) { const t = l ? l + " " + w : w; if (font.widthOfTextAtSize(t, b) <= gen || !l) l = t; else { out.push(l); l = w; } } if (l) out.push(l); } return out; };
    let b = 9.5, sat = satirla(b);
    while (sat.length * b * 1.3 > yuk && b > 7) { b -= 0.5; sat = satirla(b); }
    const sigan = Math.floor(yuk / (b * 1.3));
    if (sigan < 1) return false;
    const tamam = sat.length <= sigan;
    if (!tamam) {
      sat = sat.slice(0, sigan); let son = sat[sigan - 1];
      do { son = son.replace(/\s*\S*$/, ""); } while (son && font.widthOfTextAtSize(son + " … (devamı ekte)", b) > gen);
      sat[sigan - 1] = son + " … (devamı ekte)";
    }
    sat.forEach((t, i) => sayfa.drawText(t, { x: kutu.sol + 6, y: kutu.ust - 3 - b - i * b * 1.3, size: b, font, color: renk }));
    return tamam;
  }
  // Kutuya sığmayan anlatımlar formun sonuna "ek sayfa" olarak eklenir (başlıklarıyla)
  function ekSayfalar(doc, font, ekler, renk) {
    const W = 595.28, H = 841.89, M = 50, gen = W - 2 * M; let sayfa = null, y = 0;
    const yeni = () => { sayfa = doc.addPage([W, H]); y = H - M; sayfa.drawText("Ek: Proje bilgi dokümanının kutulara sığmayan bölümleri", { x: M, y, size: 12, font }); y -= 26; };
    const satirla = (v, b) => { const out = []; for (const par of String(v).split(/\n+/)) { let l = ""; for (const w of par.split(/\s+/).filter(Boolean)) { const t = l ? l + " " + w : w; if (font.widthOfTextAtSize(t, b) <= gen || !l) l = t; else { out.push(l); l = w; } } if (l) out.push(l); out.push(""); } return out; };
    yeni();
    for (const { baslik, v } of ekler) {
      if (y < M + 60) yeni();
      for (const t of satirla(baslik, 10.5)) { if (!t) continue; sayfa.drawText(t, { x: M, y, size: 10.5, font }); y -= 14; }
      y -= 2;
      for (const t of satirla(v, 10)) { if (y < M) yeni(); if (t) sayfa.drawText(t, { x: M, y, size: 10, font, color: renk }); y -= t ? 13 : 6; }
      y -= 10;
    }
  }

  async function pdfDoldur(bytes, profil, adlar, esleme) {
    const { PDFDocument, PDFTextField, rgb } = window.PDFLib;
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    doc.registerFontkit(window.fontkit);
    const font = await doc.embedFont(await (await fetch(FormDoldur.kok + "lib/DejaVuSans.ttf")).arrayBuffer(), { subset: true });
    const dolan = [], bos = new Set();
    // 1) Doldurulabilir alanlar
    let form = null; try { form = doc.getForm(); } catch { /* form yok */ }
    const alanlar = form ? form.getFields().filter(f => f instanceof PDFTextField) : [];
    for (const fl of alanlar) {
      const k = (Object.hasOwn(esleme, fl.getName()) && esleme[fl.getName()]) || F().etiketten(fl.getName().replace(/[_\-.]+/g, " ")); if (!k) continue;
      const v = deger(profil, k); if (!v) { bos.add(ad(adlar, k)); continue; }
      if (fl.getText()) continue;
      fl.setText(v); dolan.push({ alan: ad(adlar, k), etiket: fl.getName(), deger: v });
    }
    if (alanlar.length) { try { form.updateFieldAppearances(font); } catch { } }
    // 2) Düz PDF: etiket konumlarından
    let konumlar = [];
    if (!alanlar.length && Array.isArray(esleme.konumlar) && esleme.sha256) {
      const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
      const hex = Array.from(hash, b => b.toString(16).padStart(2, "0")).join("");
      if (hex === esleme.sha256) konumlar = esleme.konumlar;
    }
    for (const { alan, sayfa, x, y, genislik, punto = 10 } of konumlar) {
      const pg = doc.getPages()[sayfa - 1];
      if (!pg || ![x, y, genislik, punto].every(Number.isFinite) || x < 0 || y < 0 ||
          genislik <= 0 || punto <= 0 || x + genislik > pg.getWidth() || y + punto > pg.getHeight()) continue;
      const v = deger(profil, alan);
      if (!v) { bos.add(ad(adlar, alan)); continue; }
      const size = Math.min(punto, punto * genislik / font.widthOfTextAtSize(v, punto));
      if (size < 6) continue;
      pg.drawText(v, { x, y, size, font });
      dolan.push({ alan: ad(adlar, alan), etiket: alan, deger: v, sayfa });
    }
    if (!alanlar.length && !konumlar.length) {
      const pd = await window.pdfjsLib.getDocument({ data: new Uint8Array(bytes.slice(0)), isEvalSupported: false, disableFontFace: true }).promise;
      const sayfalar = doc.getPages(), mavi = rgb(0.05, 0.16, 0.48), yazilan = new Set(), ekler = [];
      for (let n = 1; n <= Math.min(pd.numPages, 40); n++) {
        const sp = await pd.getPage(n), sayfa = sayfalar[n - 1]; if (!sayfa) break;
        const genis = sp.view[2], ob = await obekler(sp);
        // Sayfa çerçevesi (boydan boya ya da sayfa kenarındaki çizgiler) hücre sınırı değildir
        const tumCizgi = await dikeyCizgiler(sp), cizgi = tumCizgi.filter(c => c.y1 - c.y0 < sp.view[3] * 0.8 && c.x > 12 && c.x < genis - 12);
        // Seçenek kutucukları: sağındaki yazı seçenektir, solundaki en yakın etiket sorudur ("İşletmenin Ölçeği", "İhracat yapıyor mu?")
        for (const kt of tumCizgi.kareler.filter((k, i, a) => a.findIndex(b => Math.abs(b.x - k.x) < 2 && Math.abs(b.y - k.y) < 2) === i)) {
          const kOrta = kt.y + kt.h / 2;
          const sec = ob.filter(o => !o.dolgu && o.x0 >= kt.x + kt.w - 1 && o.x0 - (kt.x + kt.w) < 25 && Math.abs(o.y + o.h * 0.35 - kOrta) < kt.h).sort((a, b) => a.x0 - b.x0)[0];
          if (!sec) continue;
          const soru = ob.filter(o => !o.dolgu && o.x1 < kt.x - 2 && Math.abs(o.y - kt.y) < 45).sort((a, b) => Math.abs(a.y - kt.y) - Math.abs(b.y - kt.y))[0];
          const k = F().secenek ? F().secenek(profil, soru ? soru.s : "", sec.s) : "";
          if (!k) continue;
          const { x, y, w, h } = kt, kal = Math.max(1.1, w * 0.13);
          sayfa.drawLine({ start: { x: x + w * 0.2, y: y + h * 0.5 }, end: { x: x + w * 0.42, y: y + h * 0.22 }, thickness: kal, color: mavi });
          sayfa.drawLine({ start: { x: x + w * 0.42, y: y + h * 0.22 }, end: { x: x + w * 0.85, y: y + h * 0.82 }, thickness: kal, color: mavi });
          dolan.push({ alan: ad(adlar, k), etiket: (soru ? soru.s.trim() + ": " : "") + sec.s.trim(), deger: "✓ işaretlendi", sayfa: n });
        }
        const sayac = {};
        // Sütun başlığı satırı ("Adı Soyadı | Ünvanı | Mesleği | Telefon No"): aynı satırda dört ya da daha fazla ayrı yazı
        const baslikSatiri = o => ob.filter(b => !b.dolgu && Math.abs(b.y - o.y) < o.h * 0.6).length >= 4;
        for (const o of ob) { if (/^\s*\d+(\.\d+)+\.?\s/.test(o.s) || baslikSatiri(o)) continue; const k = F().etiketten(o.s); if (k && !UZUN.has(k)) sayac[k] = (sayac[k] || 0) + 1; }
        for (const o of ob) {
          const baslik = /^\s*\d+(\.\d+)+\.?\s/.test(o.s);   // "2.11. ..." gibi numaralı bölüm başlığı
          // Paragraf satırı etiket değildir; tablo hücresindeki uzun etiket ("… itibarıyla çalışan sayısı (Kişi)") hariç
          const hucreSagda = cizgi.some(c => c.x > o.x1 && c.x - o.x1 < 150 && c.y0 - 2 <= o.y + o.h * 0.35 && c.y1 + 2 >= o.y + o.h * 0.35);
          const uzun = (o.satir.length === 1 && o.s.length > (hucreSagda ? 95 : 60) || o.s.length > 55 && /,\s+\S/.test(o.s)) && !baslik;   // virgüllü uzun satır cümledir
          if (uzun) continue;
          if (/^\s*\(|^[^(]*\)\s*$|(yazılacak|açıklanacak|belirtilecek|doldurulacak|getirilecek|atanacak)(tır)?\b/i.test(o.s) && !baslik) continue;   // formun kendi açıklama satırları ("Vergi No (… T.C. Kimlik No)" gibi parantezli etiketler değil)
          const k = F().etiketten(o.s); if (!k || yazilan.has(k + ":" + n + ":" + Math.round(o.y))) continue;
          if (baslik && !UZUN.has(k)) continue;
          if (!UZUN.has(k) && baslikSatiri(o)) continue;
          // "4. Proje Süresi ve Takvimi" gibi tek numaralı bölüm başlığı da kısa bilgi yeri değildir (iki nokta ya da dolgu yoksa)
          if (!UZUN.has(k) && /^\s*\d+\.\s+\S/.test(o.s) && !/[:：]/.test(o.s) && !o.dolguBas) continue;   // "3.1. Taahhütnamenin teslim edileceği adresler" gibi numaralı başlıklar kısa bilgi yeri değildir
          if (!baslik) {
            const s = o.s.trim(), kelime = s.split(/\s+/).length;
            // Düzyazı: noktayla/virgülle biten cümle, küçük harfle başlayan devam satırı, iki noktanın ardında zaten yazı olan satır
            if (/[.,;]$/.test(s) && kelime > 3) continue;
            if (/^[a-zçğıöşü]/.test(s) && !/^e[\s\-–]?(posta|mail|tebligat)/i.test(s)) continue;
            if (/^[^:：]{1,40}[:：]\s*[^\s.…_·\-:]/.test(s)) continue;
            // Paragraf içindeki geniş satır: hemen üstünde ya da altında aynı hizada geniş bir satır daha var
            const genisSatir = b => b.x1 - b.x0 > genis * 0.45;
            if (genisSatir(o) && ob.some(b => b !== o && genisSatir(b) && Math.abs(b.x0 - o.x0) < 15 && Math.abs(b.y - o.y) < o.h * 1.9 && Math.abs(b.y - o.y) > o.h * 0.5)) continue;
          }
          if (!baslik) {
            const ortaY = o.y + o.h * 0.35, satirdaki = () => cizgi.filter(c => c.y0 - 2 <= ortaY && c.y1 + 2 >= ortaY);
            // Sütun sayısı: sayfa çerçevesi (boydan boya, kenardaki) çizgiler hariç; çift çerçeve (36 ve 42 gibi) tek sütun sınırı sayılır
            const xs = satirdaki().filter(c => c.y1 - c.y0 < 600 && c.x > 15 && c.x < genis - 15).map(c => c.x).sort((a, b) => a - b);
            const cizgiler = xs.filter((x, i) => !i || x - xs[i - 1] > 9);
            // Çok sütunlu veri tablosu (ortaklar, iş geçmişi…): satır başlıkları etiket değildir, kişi kişi elle doldurulur
            if (cizgiler.length >= 6) continue;
            // Aynı bilgi bu sayfada birden çok satırda isteniyorsa (teklif alınan firmaların telefonu gibi) bizim bilgimiz değildir
            if (!UZUN.has(k) && sayac[k] > 1) continue;
            // Etiketin sağında iki ya da daha fazla boş hücre varsa (yıl sütunları gibi) veri tablosudur; hangi sütun olduğu bilinemez
            const sagX = cizgiler.filter(x => x > o.x1 - 1);
            const bosHucre = (a, b) => b - a > 15 && !ob.some(d => d !== o && !d.dolgu && Math.abs(d.y - o.y) < Math.max(d.h, o.h) && d.x0 < b && d.x1 > a);
            if (!UZUN.has(k) && sagX.length >= 3 && bosHucre(sagX[0], sagX[1]) && bosHucre(sagX[1], sagX[2])) continue;
            // Değer hücresindeki açıklama yazısı ("Girişimcinin ikametgâh adresi", "Sistemden otomatik getirilecektir"): soldaki komşu hücrede etiket varsa bu bir etiket değildir
            const solEtiket = ob.find(b => b !== o && !b.dolgu && Math.abs(b.y - o.y) < Math.max(b.h, o.h) && b.x1 < o.x0 - 2 && F().etiketten(b.s)
              && satirdaki().map(c => c.x).filter(x => x > b.x1 && x < o.x0).sort((a, c) => a - c).filter((x, i, a) => !i || x - a[i - 1] > 9).length <= 1);
            if (solEtiket) continue;
          }
          const v = deger(profil, k); if (!v) { bos.add(ad(adlar, k)); continue; }
          if (UZUN.has(k)) {
            if (yazilan.has(k)) continue;
            // Alt alta sıralanmış numaralı başlıklar bir içindekiler listesidir ("2.1 … 2.20 bölümleri ayrı dokümanda"): yazılacak yer değil
            if (baslik && ob.some(b => b !== o && /^\s*\d+(\.\d+)+\.?\s/.test(b.s) && Math.abs(b.x0 - o.x0) < 12 && Math.abs(o.y - b.y) < o.h * 2.4)) continue;
            const kutu = kutuBul(o, cizgi, ob);
            // Başlık satırı (ör. "2.13. ...") ya da kutusu bulunan etiket: kutuya yazılır, sığmayan ek sayfaya
            if (kutu || /^\s*\d+(\.\d+)*\.?\s/.test(o.s)) {
              const tamam = kutu ? kutuyaYaz(sayfa, font, kutu, v, mavi) : false;
              if (!tamam) ekler.push({ baslik: o.s.trim(), v });
              yazilan.add(k); dolan.push({ alan: ad(adlar, k), etiket: o.s.trim(), deger: v, sayfa: n, ek: !tamam });
              continue;
            }
          }
          const orta = o.y + o.h * 0.35;
          // Etiketin sağındaki ilk dikey çizgi = değer hücresinin başı; ondan sonraki = hücrenin sonu
          const sag = cizgi.filter(c => c.x >= o.x1 - 1 && c.x <= o.x1 + 320 && c.y0 - 2 <= orta && c.y1 + 2 >= orta).sort((a, b) => a.x - b.x);
          // Değer hücresi: etiketin sağındaki, en az 40 birim genişliğindeki ilk iki dikey çizgi arası.
          // Uygun hücre yoksa (madde listesi, serbest metin) etiketin hemen yanına yazılır.
          let x, son, ust = null, alt = null;
          const hucre = sag.map((c, i) => [c, sag.slice(i + 1).find(d => d.x > c.x + 2)]).find(([c, d]) => (d ? d.x : genis - 36) - c.x >= 40);
          if (hucre) {
            const [c, d] = hucre; x = c.x + 4; son = (d ? d.x : genis - 36) - 4; ust = Math.min(c.y1, d ? d.y1 : c.y1); alt = Math.max(c.y0, d ? d.y0 : c.y0);
            // Dikey çizgiler bütün tablo boyunca tek parça çizilmişse üst/alt sınır tablonun değil satırın sınırı olmalı: hücreyi kesen yatay çizgilerden bulunur
            const kesen = tumCizgi.yatay.filter(h => h.x0 <= x + 2 && h.x1 >= Math.min(son, x + 30));
            const ustte = kesen.filter(h => h.y >= o.y + o.h * 0.6).map(h => h.y), altta = kesen.filter(h => h.y <= o.y + o.h * 0.2).map(h => h.y);
            if (ustte.length) ust = Math.min(ust, Math.min(...ustte));
            if (altta.length) alt = Math.max(alt, Math.max(...altta));
          }
          else if (UZUN.has(k)) continue;   // uzun anlatım etiketin yanına tek satır sıkıştırılmaz
          else if (sag.length) continue;     // etiket bir tablonun son sütununda: sağı tablonun dışıdır, oraya yazılmaz
          else {
            x = (o.dolguBas || o.x1) + (o.dolguBas ? 2 : 8); son = genis - 36;
            // "Firma Adı            :" — iki nokta etiketten uzakta ayrı duruyorsa değer iki noktanın sağına yazılır
            const iki = ob.find(b => b !== o && /^\s*[:：]\s*$/.test(b.s) && Math.abs(b.y - o.y) < o.h * 0.6 && b.x0 >= o.x1 - 1 && b.x0 - o.x1 < 220);
            if (iki) { x = iki.x1 + 6; iki.dolgu = true; }
            // Tablo hücresi, iki nokta ya da dolgu yoksa (başlık, düzyazı) yazılacak yer belli değildir
            else if (!o.dolguBas && !/[:：]\s*$/.test(o.s)) continue;
          }
          if (UZUN.has(k) && ust != null) {   // tablo hücresindeki uzun anlatım: hücreye sığdığı kadar, devamı ek sayfaya
            if (ob.some(b => b !== o && !b.dolgu && b.y < ust - 1 && b.y > alt + 1 && b.x1 > x && b.x0 < son)) continue;
            const tamam = kutuyaYaz(sayfa, font, { sol: x - 6, sag: son + 6, ust, alt }, v, mavi);
            if (!tamam) ekler.push({ baslik: o.s.trim(), v });
            yazilan.add(k); dolan.push({ alan: ad(adlar, k), etiket: o.s.trim(), deger: v, sayfa: n, ek: !tamam });
            continue;
          }
          // Hedef alanda zaten yazı varsa (dolu hücre ya da etiketin devamı) dokunma; yalnızca nokta/çizgi dolgusu boş sayılır
          const ayni = b => b !== o && Math.abs(b.y - o.y) < o.h * 0.6 && b.x1 > x && b.x0 < son;
          if (ob.some(b => ayni(b) && !b.dolgu)) continue;
          const genislik = son - x; if (genislik < 30) continue;
          // Nokta/çizgi dolgusu beyazla örtülür, değer onun yerine yazılır
          const beyaz = (x0, x1) => sayfa.drawRectangle({ x: x0, y: o.y - o.h * 0.3, width: Math.max(0, x1 - x0), height: o.h * 1.15, color: rgb(1, 1, 1) });
          if (o.dolguBas && !hucre) beyaz(o.dolguBas, o.dolguSon + 1);
          ob.filter(b => ayni(b) && b.dolgu).forEach(b => beyaz(b.x0 - 1, b.x1 + 1));
          let boy = Math.min(10, Math.max(7, o.h * 0.9)), yaz = v;
          const sigar = (t, b) => font.widthOfTextAtSize(t, b) <= genislik;
          const satirla = b => { const out = []; let l = ""; for (const w of v.split(/\s+/)) { const t = l ? l + " " + w : w; if (sigar(t, b) || !l) l = t; else { out.push(l); l = w; } } if (l) out.push(l); return out; };
          if (!sigar(v, boy)) {
            // Hücre yeterince yüksekse alt satırlara kaydır; değilse küçült, en son kısalt
            const b2 = Math.max(7, boy - 1.5), sat = satirla(b2);
            if (ust != null && sat.length > 1 && sat.length * b2 * 1.18 <= ust - alt - 3 && sat.every(t => sigar(t, b2))) {
              sat.forEach((t, i) => sayfa.drawText(t, { x, y: ust - 2 - b2 * (i + 1) * 1.15, size: b2, font, color: mavi }));
              yazilan.add(k + ":" + n + ":" + Math.round(o.y)); dolan.push({ alan: ad(adlar, k), etiket: o.s.trim(), deger: v, sayfa: n }); continue;
            }
            while (!sigar(v, boy) && boy > 6) boy -= 0.5;
            while (!sigar(yaz, boy) && yaz.length > 4) yaz = yaz.slice(0, -2) + "…";
          }
          sayfa.drawText(yaz, { x, y: o.y, size: boy, font, color: mavi });
          yazilan.add(k + ":" + n + ":" + Math.round(o.y)); if (UZUN.has(k)) yazilan.add(k); dolan.push({ alan: ad(adlar, k), etiket: o.s.trim(), deger: yaz, sayfa: n });
        }
      }
      try { await pd.destroy(); } catch { }
      if (ekler.length) ekSayfalar(doc, font, ekler, mavi);
    }
    try { doc.setProducer("FonRota form doldurucu"); } catch { }
    const cikti = await doc.save();
    return { blob: new Blob([cikti], { type: "application/pdf" }), uzanti: "pdf", dolan, bos: [...bos] };
  }

  /* ---------------- Word (.docx) ---------------- */
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const metin = el => [...el.getElementsByTagNameNS(W, "t")].map(t => t.textContent).join("");
  const dolgu = s => /^[\s.…_:\-·]*$/.test(s);
  function kosu(xml, ornek, v) {
    const r = xml.createElementNS(W, "w:r");
    const rpr = ornek && ornek.getElementsByTagNameNS(W, "rPr")[0];
    if (rpr) { const k = rpr.cloneNode(true); ["b", "bCs", "i", "iCs", "u", "caps"].forEach(n => [...k.getElementsByTagNameNS(W, n)].forEach(e => e.remove())); r.appendChild(k); }
    const t = xml.createElementNS(W, "w:t"); t.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve"); t.textContent = v; r.appendChild(t);
    return r;
  }
  async function docxDoldur(bytes, profil, adlar) {
    const zip = await window.JSZip.loadAsync(bytes);
    const yol = "word/document.xml"; const xml = new DOMParser().parseFromString(await zip.file(yol).async("string"), "application/xml");
    const dolan = [], bos = new Set();
    // 1) Tablo: etiket hücresi + sağındaki boş hücre
    // Kişi bloğu ("Adı Soyadı" satırından hemen sonra gelen tek başına "Unvanı") kişinin görev unvanıdır, firma unvanı değil.
    let kisiSatiri = -9, satirNo = 0;
    const yalinUnvan = t => /^(unvan|unvani|unvanı)$/i.test(String(t).trim().replace(/[:\s]+$/, "").toLocaleLowerCase("tr-TR").replace(/ı/g, "i").replace(/ü/g, "u"));
    let baglam = "", sonTablo = null;
    const oncekiMetin = el => { let n = el.previousSibling; for (let i = 0; n && i < 4; i++, n = n.previousSibling) if (n.localName === "p" && metin(n).trim()) return metin(n); return ""; };
    for (const tr of [...xml.getElementsByTagNameNS(W, "tr")]) {
      satirNo++;
      const hucre = [...tr.childNodes].filter(n => n.localName === "tc");
      if (tr.parentNode !== sonTablo) { sonTablo = tr.parentNode; baglam = oncekiMetin(sonTablo); }
      // Tek hücreli ya da yalnızca başlık içeren satır ("ENERJİ YÖNETİCİSİ BİLGİLERİ"): altındaki satırların bağlamı
      const doluHucre = hucre.filter(h => metin(h).trim());
      if (doluHucre.length === 1 && (hucre.length === 1 || /bilgi|bilgileri|hakkinda/i.test(F().sade(metin(doluHucre[0]))) || (!F().etiketten(metin(doluHucre[0])) && !/kimlik|imza|ka[sş]e|tarih|numara|\bno\b|unvan|görev|gorev|meslek|sertifika|adres|telefon|posta/i.test(metin(doluHucre[0]))))) { baglam = metin(doluHucre[0]); if (hucre.length === 1) continue; }
      for (let i = 0; i < hucre.length - 1; i++) {
        const et = metin(hucre[i]); const k = F().etiketten(et); if (!k) continue;
        if (F().baskasi(baglam) && F().firmaBilgisi(k)) continue;   // başka bir kişinin/işletmenin bloğu: bizim bilgimiz yazılmaz
        if (["yetkili", "ad", "soyad"].includes(k) && !/unvan/i.test(et.toLocaleLowerCase("tr-TR").replace(/ü/g, "u"))) kisiSatiri = satirNo;
        if (k === "firmaUnvani" && yalinUnvan(et) && satirNo - kisiSatiri <= 2) continue;
        if (!dolgu(metin(hucre[i + 1]))) continue;
        const birlesik = hucre[i + 1].getElementsByTagNameNS(W, "vMerge")[0];   // dikey birleşik hücrenin devamı: görünmez, yazılmaz
        if (birlesik && birlesik.getAttributeNS(W, "val") !== "restart" && birlesik.getAttribute("w:val") !== "restart") continue;
        const v = deger(profil, k); if (!v) { bos.add(ad(adlar, k)); continue; }
        const p = hucre[i + 1].getElementsByTagNameNS(W, "p")[0] || hucre[i + 1].appendChild(xml.createElementNS(W, "w:p"));
        [...p.getElementsByTagNameNS(W, "r")].forEach(r => r.remove());   // nokta/çizgi dolgusu silinir
        p.appendChild(kosu(xml, hucre[i].getElementsByTagNameNS(W, "r")[0], v));
        dolan.push({ alan: ad(adlar, k), etiket: et.trim(), deger: v }); i++;
      }
    }
    // 2) Paragraf: "Etiket: ………" — aynı satırda birden çok olabilir ("Tel: ……… E-posta: ………").
    //    Her "etiket: dolgu" çifti ayrı ayrı tanınır; dolgu değerle değiştirilir. Satır tek bir koşu olarak yeniden yazılır.
    for (const p of [...xml.getElementsByTagNameNS(W, "p")]) {
      if (p.parentNode && p.parentNode.localName === "tc" && p.parentNode.parentNode && [...p.parentNode.parentNode.childNodes].filter(n => n.localName === "tc").length > 1) continue;  // tablo hücreleri yukarıda
      const t = metin(p); if (!/[:：]/.test(t) || t.length > 400) continue;
      const parca = []; let yeni = "", bas = 0, degisti = false; const yerler = [];
      const re = /[:：]([\s.…_·\-]*)/g; let m;
      while ((m = re.exec(t))) {
        const etiket = t.slice(bas, m.index), dolguVar = /[.…_]{2,}/.test(m[1]) || m.index + m[0].length >= t.trimEnd().length;
        const k = dolguVar ? F().etiketten(etiket.trim()) : null;
        const v = k ? deger(profil, k) : "";
        if (k && !v) bos.add(ad(adlar, k));
        if (k && v) { yeni += etiket + ": " + v + (m.index + m[0].length < t.length ? " " : ""); degisti = true; yerler.push([m.index + 1, m.index + m[0].length, " " + v + (m.index + m[0].length < t.length ? " " : "")]); dolan.push({ alan: ad(adlar, k), etiket: etiket.trim(), deger: v }); }
        else yeni += t.slice(bas, m.index + m[0].length);
        bas = m.index + m[0].length;
      }
      yeni += t.slice(bas);
      if (!degisti) continue;
      // Metin düğümlerinin satırdaki konumları; her dolgu aralığı sondan başa doğru değiştirilir.
      // Değer, dolgunun bulunduğu koşuya yazılır (etiket kalınsa değer kalın olmaz); etiketin koşularına dokunulmaz.
      const tler = [...p.getElementsByTagNameNS(W, "t")]; let ofs = 0; const konum = tler.map(e => { const a = ofs; ofs += e.textContent.length; return [e, a, ofs]; });
      for (const [a, b, deg] of yerler.reverse()) {
        let yazildi = false;
        const kesisen = konum.filter(([, s0, s1]) => s1 > a && s0 < b);
        // Değer noktaların bulunduğu koşuya yazılır (etiketin koşusu, sonundaki boşluk dahil, olduğu gibi kalır)
        const hedef = kesisen.find(([e, s0]) => /[.…_]/.test(e.textContent.slice(Math.max(0, a - s0), b - s0))) || kesisen[0];
        for (const [e, s0] of kesisen) {
          const tx = e.textContent, i0 = Math.max(0, a - s0), i1 = Math.min(tx.length, b - s0);
          e.textContent = tx.slice(0, i0) + (e === hedef[0] ? (/\s$/.test(tx.slice(0, i0)) ? deg.replace(/^\s/, "") : deg) : "") + tx.slice(i1); yazildi = true;
          e.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve");
        }
        if (!yazildi) { const son = konum[konum.length - 1]; if (son) son[0].textContent += deg; }
      }
    }
    // 3) Uzun anlatım: başlık (paragraf ya da tek hücreli satır) + altındaki boş kutu (tek hücreli tablo ya da satır)
    const tekHucre = tbl => { const satir = [...tbl.childNodes].filter(n => n.localName === "tr"); const h = satir[0] && [...satir[0].childNodes].filter(n => n.localName === "tc"); return satir.length === 1 && h && h.length === 1 ? h[0] : null; };
    const bosMu = t => t.length < 1500;   // kutuda yalnızca formun açıklaması olur; değer açıklamanın altına eklenir
    const yazUzun = (hucre, v, ornek) => { for (const satir of String(v).split(/\n+/)) { const p = xml.createElementNS(W, "w:p"); p.appendChild(kosu(xml, ornek, satir)); hucre.appendChild(p); } };
    const uzunYazilan = new Set();
    const uzunHedef = (k, et, hucre, ornek) => {
      if (!k || !UZUN.has(k) || uzunYazilan.has(k) || !hucre || !bosMu(metin(hucre))) return false;
      const v = deger(profil, k); if (!v) { bos.add(ad(adlar, k)); return false; }
      if (!metin(hucre).trim()) [...hucre.getElementsByTagNameNS(W, "p")].forEach(p => p.remove());
      yazUzun(hucre, v, ornek); uzunYazilan.add(k); dolan.push({ alan: ad(adlar, k), etiket: et.trim(), deger: v }); return true;
    };
    for (const p of [...xml.getElementsByTagNameNS(W, "p")]) {
      if (p.parentNode && p.parentNode.localName === "tc") continue;
      const t = metin(p); const k = t.length < 120 && F().etiketten(t); if (!k || !UZUN.has(k)) continue;
      let n = p.nextSibling, adim = 0;
      while (n && adim < 4 && n.localName !== "tbl") { if (n.localName === "p" && metin(n).trim() && !/^\s*\(/.test(metin(n))) break; n = n.nextSibling; adim++; }
      if (n && n.localName === "tbl") uzunHedef(k, t, tekHucre(n), p.getElementsByTagNameNS(W, "r")[0]);
    }
    for (const tbl of [...xml.getElementsByTagNameNS(W, "tbl")]) {
      const satir = [...tbl.childNodes].filter(n => n.localName === "tr");
      for (let i = 0; i < satir.length - 1; i++) {
        const h1 = [...satir[i].childNodes].filter(n => n.localName === "tc"), h2 = [...satir[i + 1].childNodes].filter(n => n.localName === "tc");
        if (h1.length !== 1 || h2.length !== 1) continue;
        const et = metin(h1[0]); const k = et.length < 120 && F().etiketten(et);
        if (uzunHedef(k, et, h2[0], h1[0].getElementsByTagNameNS(W, "r")[0])) { i++; continue; }
        // Kısa bilgi ("Şirket unvanı" satırı, altında boş satır)
        if (k && !UZUN.has(k) && !metin(h2[0]).trim() && !F().baskasi(oncekiMetin(tbl)) && !/[:：]\s*[^\s.…_·\-]/.test(et) && !/\?\s*$/.test(et)) {
          const v = deger(profil, k); if (!v) { bos.add(ad(adlar, k)); continue; }
          [...h2[0].getElementsByTagNameNS(W, "p")].forEach(p => p.remove());
          yazUzun(h2[0], v, h1[0].getElementsByTagNameNS(W, "r")[0]); dolan.push({ alan: ad(adlar, k), etiket: et.trim(), deger: v }); i++;
        }
      }
    }
    // 4) Sütun başlıklı tablo (KOBİ beyanı Tablo A): başlık satırında çalışan / net satış / bilanço sütunları,
    //    "Onaylı son hesap dönemi" satırına profildeki son yıl bilgileri yazılır. Önceki dönem bilinmediği için boş kalır.
    for (const tbl of [...xml.getElementsByTagNameNS(W, "tbl")]) {
      const satir = [...tbl.childNodes].filter(n => n.localName === "tr"), hucreler = tr => [...tr.childNodes].filter(n => n.localName === "tc");
      const bas = satir.findIndex(tr => hucreler(tr).filter(h => ["calisan", "ciro", "bilanco"].includes(F().etiketten(metin(h)))).length >= 2);
      if (bas < 0) continue;
      const sutun = hucreler(satir[bas]).map(h => { const k = F().etiketten(metin(h)); return ["calisan", "ciro", "bilanco"].includes(k) ? k : null; });
      const hedef = satir.slice(bas + 1).find(tr => /^onayli son hesap donemi$/.test(F().sade(metin(hucreler(tr)[0] || tr))));
      if (!hedef || hucreler(hedef).length !== sutun.length) continue;
      hucreler(hedef).forEach((h, i) => {
        const k = sutun[i]; if (!k || metin(h).trim()) return;
        const v = deger(profil, k); if (!v) { bos.add(ad(adlar, k)); return; }
        [...h.getElementsByTagNameNS(W, "p")].forEach(p => p.remove());
        yazUzun(h, v, hucreler(satir[bas])[i].getElementsByTagNameNS(W, "r")[0]);
        dolan.push({ alan: ad(adlar, k), etiket: metin(hucreler(satir[bas])[i]).trim() + " · Onaylı son hesap dönemi", deger: v });
      });
    }
    // 5) Seçenekler: "☐ Seçenek" ya da tek başına seçenek hücresi ("Bağımsız işletme"); profile uyan işaretlenir
    for (const p of [...xml.getElementsByTagNameNS(W, "p")]) {
      const t = metin(p).trim(); if (!t || t.length > 45) continue;
      const kutulu = /^[☐□❑]\s*/.test(t), sec = t.replace(/^[☐□❑]\s*/, "");
      const hucre = p.parentNode && p.parentNode.localName === "tc" ? p.parentNode : null;
      if (!kutulu && !(hucre && metin(hucre).trim() === t)) continue;
      const k = F().secenek(profil, "", sec);
      if (!k || (!kutulu && k !== "isletmeTuru")) continue;   // kutusuz hücrelerde yalnızca işletme türü
      const tler = [...p.getElementsByTagNameNS(W, "t")];
      if (kutulu) { const ilk = tler.find(e => /[☐□❑]/.test(e.textContent)); if (ilk) ilk.textContent = ilk.textContent.replace(/[☐□❑]/, "☒"); }
      else if (tler[0]) { tler[0].textContent = "☒ " + tler[0].textContent.replace(/^\s+/, ""); tler[0].setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve"); }
      dolan.push({ alan: ad(adlar, k), etiket: sec, deger: "✓ işaretlendi" });
    }
    zip.file(yol, new XMLSerializer().serializeToString(xml));
    const blob = await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    return { blob, uzanti: "docx", dolan, bos: [...bos] };
  }

  window.FormDoldur = {
    kok: "",   // lib/ klasörünün bulunduğu adres (eklentide chrome.runtime.getURL(""), sitede "eklenti/")
    tur,
    _ic: { obekler, dikeyCizgiler, kutuBul },   // hata ayıklama ve testler için
    async doldur(bytes, dosyaAdi, profil, adlar, esleme = {}) {
      const t = tur(bytes, dosyaAdi);
      if (t === "pdf") { window.pdfjsLib.GlobalWorkerOptions.workerSrc = FormDoldur.kok + "lib/pdf.worker.min.js"; return { tur: t, ...(await pdfDoldur(bytes, profil, adlar, esleme)) }; }
      if (t === "docx") return { tur: t, ...(await docxDoldur(bytes, profil, adlar)) };
      if (t === "doc") throw new Error("Bu dosya eski Word biçiminde (.doc). Word’de açıp “Farklı Kaydet > Word Belgesi (.docx)” ile kaydedip yeniden dene.");
      throw new Error("Bu dosya PDF ya da Word (.docx) başvuru formu değil.");
    },
    // Doldurulmuş dosyanın adı: "basvuru-formu.pdf" -> "basvuru-formu-doldurulmus.pdf"
    dosyaAdi: (ad, uzanti) => (String(ad || "basvuru-formu").replace(/\.[a-z0-9]+$/i, "").replace(/[^\wçğıöşüÇĞİÖŞÜ.\- ]+/g, "_").slice(0, 80) || "basvuru-formu") + "-doldurulmus." + uzanti,
  };
})();
