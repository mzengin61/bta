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

const SEPETLER = [
  { ad: '1 kalem · 45×15×50 Kraft ×100', kalemler: [[6, 100]] },
  { ad: '2 kalem · 25×12×31 ×250 + 18×8×24 ×100', kalemler: [[1, 250], [0, 100]] },
  { ad: '3 kalem · karışık adetler', kalemler: [[0, 75], [3, 50], [4, 125]] },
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
      mesajAdet: al(/Toplam Adet: (\d+) Adet/),
      mesajMatrah: al(/Ara Toplam \(KDV Hariç\): ([\d.,]+ ₺)/),
      mesajKdv: al(/KDV \(%20\): ([\d.,]+ ₺)/),
      mesajToplam: al(/GENEL TOPLAM \(KDV Dahil\): ([\d.,]+ ₺)/),
      satirTutarlari: [...document.querySelectorAll('#cartItemsContainer .bta-cart-line strong')].map((e) => e.textContent.trim()),
      mesajSatirTutarlari: [...metin.matchAll(/Tutar: ([\d.,]+ ₺)/g)].map((m) => m[1]),
    };
  });

  const esit = (a, b) => a.replace(/\s/g, '') === b.replace(/\s/g, '');
  const okAdet = esit(r.ekranAdet.replace(' Adet', ''), r.mesajAdet);
  const okMatrah = esit(r.ekranMatrah, r.mesajMatrah);
  const okKdv = esit(r.ekranKdv, r.mesajKdv);
  const okToplam = esit(r.ekranToplam, r.mesajToplam);
  const okSatir = JSON.stringify(r.satirTutarlari) === JSON.stringify(r.mesajSatirTutarlari);
  const gecti = okAdet && okMatrah && okKdv && okToplam && okSatir;
  hepsiGecti = hepsiGecti && gecti;

  satirlar.push({
    senaryo: senaryo.ad,
    ekranToplam: r.ekranToplam,
    mesajToplam: r.mesajToplam,
    matrah: `${r.ekranMatrah} / ${r.mesajMatrah}`,
    kdv: `${r.ekranKdv} / ${r.mesajKdv}`,
    adet: `${r.ekranAdet} / ${r.mesajAdet}`,
    satirTutar: okSatir ? 'eşit' : 'FARK',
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
console.log(hepsiGecti ? '\n✔ 3/3 sepet: ekran toplamı = mesaj toplamı' : '\n✖ UYUŞMAZLIK VAR');
if (!hepsiGecti) process.exitCode = 1;
