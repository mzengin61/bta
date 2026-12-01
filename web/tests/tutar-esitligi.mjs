/**
 * tests/tutar-esitligi.mjs
 * Ekrandaki sepet toplamı === WhatsApp mesajındaki toplam (3 farklı sepet).
 * Sepete gerçek arayüzden eklenir; mesaj gerçek href'ten çözülür.
 */
import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { extname, join } from 'path';

const KOK = '/home/user/dist';
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg' };
const srv = createServer(async (req, res) => {
  try {
    let p = new URL(req.url, 'http://x').pathname;
    if (p === '/') p = '/index.html';
    const t = await readFile(join(KOK, p));
    res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
    res.end(t);
  } catch { res.writeHead(404); res.end('404'); }
});
await new Promise((r) => srv.listen(8840, r));

/* Kart sırası = fiyat tablosu sırası (9 ölçü):
   0 18×8×24 · 1 25×12×31 · 2 28×15×30 · 3 31×12×41 · 4 32×20×32
   5 40×12×40 · 6 45×15×35 · 7 45×15×40 · 8 45×15×50
   `beklenen` = EK GÖREV 3'teki kontrol örnekleri (elle verilen sayılar). */
const SEPETLER = [
  {
    ad: '45×15×50 Kraft ×100',
    kalemler: [[8, 100]],
    beklenen: { matrah: '800,00 ₺', kdv: '160,00 ₺', toplam: '960,00 ₺' },
  },
  {
    ad: '18×8×24 Renkli ×50',
    kalemler: [[0, 50]],
    renk: 'bordo',
    beklenen: { matrah: '235,00 ₺', kdv: '47,00 ₺', toplam: '282,00 ₺' },
  },
  {
    ad: '31×12×41 Beyaz ×250',
    kalemler: [[3, 250]],
    renk: 'beyaz',
    beklenen: { matrah: '1.525,00 ₺', kdv: '305,00 ₺', toplam: '1.830,00 ₺' },
  },
  {
    /* KURAL DIŞI GİRİŞ: 75 adet istenir → 50'lik adım kuralı 100'e çıkarır.
       Elle hesap: 45×15×50 Kraft 8,00 × 100 = 800,00 + 160,00 = 960,00 */
    ad: '45×15×50 Kraft ×75 → 100 (adet kuralı)',
    kalemler: [[8, 75]],
    beklenen: { matrah: '800,00 ₺', kdv: '160,00 ₺', toplam: '960,00 ₺' },
  },
  {
    /* KURAL DIŞI GİRİŞ: 125 adet istenir → 150.
       Elle hesap: 25×12×31 Kraft 4,50 × 150 = 675,00 + 135,00 = 810,00 */
    ad: '25×12×31 Kraft ×125 → 150 (adet kuralı)',
    kalemler: [[1, 125]],
    beklenen: { matrah: '675,00 ₺', kdv: '135,00 ₺', toplam: '810,00 ₺' },
  },
];

const b = await chromium.launch();
const satirlar = [];
let hepsiGecti = true;

for (const senaryo of SEPETLER) {
  const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  await pg.goto('http://127.0.0.1:8840/', { waitUntil: 'networkidle' });
  await pg.waitForTimeout(600);

  for (const [kart, adet] of senaryo.kalemler) {
    await pg.click(`#boxSizeList .size-card >> nth=${kart}`);
    await pg.waitForTimeout(350);
    if (senaryo.renk) {
      await pg.evaluate((r) => window.__bta.durum.renkSec(r), senaryo.renk);
      await pg.waitForTimeout(200);
    }
    await pg.evaluate((a) => { window.__bta.durum.adetAyarla(a); }, adet);
    await pg.waitForTimeout(120);
    await pg.click('#modalAddToCartBtn');
    await pg.waitForTimeout(450);
  }
  await pg.click('#topCartIconBtn');
  await pg.waitForTimeout(700);

  const r = await pg.evaluate(() => {
    const href = document.querySelector('[data-cart-order]').getAttribute('href');
    const metin = decodeURIComponent(href.split('text=')[1] || '');
    const al = (re) => (metin.match(re) || [])[1] ?? '';
    return {
      ekranAdet: document.getElementById('cartTotalPieces').textContent.trim(),
      ekranMatrah: document.getElementById('cartSubtotal').textContent.trim(),
      ekranKdv: document.getElementById('cartVat').textContent.trim(),
      ekranToplam: document.getElementById('cartGrandTotal').textContent.trim(),
      /* EK GÖREV 2 şablonu: "Toplam: 3 kalem, 400 adet",
         "Ara toplam (KDV hariç): …", "KDV (%20): …", "**Genel toplam: …**" */
      mesajAdet: al(/Toplam: \d+ kalem, ([\d.]+) adet/),
      ekranSatirAdetleri: [...document.querySelectorAll('#cartItemsContainer .bta-cart-qty-input')].map((e) => Number(e.value)),
      mesajMatrah: al(/Ara toplam \(KDV hariç\): ([\d.,]+ ₺)/),
      mesajKdv: al(/KDV \(%20\): ([\d.,]+ ₺)/),
      mesajToplam: al(/Genel toplam: ([\d.,]+ ₺)/),
      satirTutarlari: [...document.querySelectorAll('#cartItemsContainer .bta-cart-line strong')].map((e) => e.textContent.trim()),
      /* Satır tutarı: "100 adet × 8,00 ₺ = 800,00 ₺" → son tutar */
      mesajSatirTutarlari: [...metin.matchAll(/adet × [\d.,]+ ₺ = ([\d.,]+ ₺)/g)].map((m) => m[1]),
    };
  });

  const esit = (a, b) => a.replace(/\s/g, '') === b.replace(/\s/g, '');
  const okAdet = esit(r.ekranAdet.replace(' Adet', ''), r.mesajAdet);
  const okMatrah = esit(r.ekranMatrah, r.mesajMatrah);
  const okKdv = esit(r.ekranKdv, r.mesajKdv);
  const okToplam = esit(r.ekranToplam, r.mesajToplam);
  const okSatir = JSON.stringify(r.satirTutarlari) === JSON.stringify(r.mesajSatirTutarlari);
  /* Elle verilen kontrol örnekleriyle birebir karşılaştırma. */
  const bek = senaryo.beklenen;
  const okBeklenen =
    r.ekranMatrah === bek.matrah && r.ekranKdv === bek.kdv && r.ekranToplam === bek.toplam;
  /* Adet kuralı: ekrandaki her satır adedi 50'nin katı olmalı. */
  const okAdetKurali = r.ekranSatirAdetleri.every((n) => Number.isInteger(n) && n >= 50 && n % 50 === 0);
  const gecti = okAdet && okMatrah && okKdv && okToplam && okSatir && okBeklenen && okAdetKurali;
  hepsiGecti = hepsiGecti && gecti;

  satirlar.push({
    senaryo: senaryo.ad,
    ekranToplam: r.ekranToplam,
    mesajToplam: r.mesajToplam,
    matrah: `${r.ekranMatrah} / ${r.mesajMatrah}`,
    kdv: `${r.ekranKdv} / ${r.mesajKdv}`,
    adet: `${r.ekranAdet} / ${r.mesajAdet}`,
    satirTutar: okSatir ? 'eşit' : 'FARK',
    kontrol: okBeklenen ? 'elle verilen örnekle aynı' : `BEKLENEN ${bek.matrah}/${bek.kdv}/${bek.toplam}`,
    sonuc: gecti ? '✓ EŞİT' : '✖ FARK',
  });
  await pg.close();
}

await b.close();
srv.close();

console.log('| Sepet | Ekran toplam | WhatsApp toplam | Matrah (ekran/mesaj) | KDV (ekran/mesaj) | Adet (ekran/mesaj) | Sonuç |');
console.log('|---|---|---|---|---|---|---|');
for (const s of satirlar) {
  console.log(`| ${s.senaryo} | ${s.ekranToplam} | ${s.mesajToplam} | ${s.matrah} | ${s.kdv} | ${s.adet} | ${s.sonuc} |`);
}
console.log(
  hepsiGecti
    ? `\n✔ ${SEPETLER.length}/${SEPETLER.length} sepet: ekran = mesaj = elle hesaplanan beklenen`
    : '\n✖ UYUŞMAZLIK VAR',
);
if (!hepsiGecti) process.exitCode = 1;
