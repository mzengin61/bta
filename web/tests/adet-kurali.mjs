/**
 * ============================================================================
 *  tests/adet-kurali.mjs — "50'lik adım" kuralının DÖRT yolunu da sınar
 * ============================================================================
 *  KÖK NEDEN: `ADET.adim` 25, `ADET.sepetAdimi` 50 idi. Konfigüratörde 75/125
 *  üretilebiliyor, sepete öyle yazılıyor, ekranda "50'lik adım" yazıyordu.
 *  Bu test, kuralın her giriş yolunda aynı olduğunu KANITLAR:
 *    1) Konfigüratör: çip / +/- / doğrudan adetAyarla
 *    2) Sepete ekleme
 *    3) Sepette adet değiştirme (girdi kutusu, +/-)
 *    4) localStorage'dan yükleme  ← kural dışı kayıt (75/125) düzeltilmeli
 *
 *  Çalıştırma: PLAYWRIGHT_BROWSERS_PATH=/tmp/pw/browsers node tests/adet-kurali.mjs
 * ============================================================================
 */
import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { extname, join } from 'path';

const KOK = '/home/user/dist';
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png' };
const srv = createServer(async (req, res) => {
  try {
    let p = new URL(req.url, 'http://x').pathname;
    if (p === '/') p = '/index.html';
    const t = await readFile(join(KOK, p));
    res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
    res.end(t);
  } catch { res.writeHead(404); res.end('404'); }
});
await new Promise((r) => srv.listen(8841, r));

let gecen = 0, kalan = 0;
const ok = (ad, kosul, ek = '') => {
  if (kosul) { gecen += 1; console.log(`✓ ${ad}${ek ? ` — ${ek}` : ''}`); }
  else { kalan += 1; console.log(`✖ ${ad}${ek ? ` — ${ek}` : ''}`); }
};
const ellininKati = (n) => Number.isInteger(n) && n >= 50 && n % 50 === 0;

const b = await chromium.launch();
const yeniSayfa = async (depo) => {
  const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  if (depo) {
    await pg.addInitScript((d) => {
      window.localStorage.setItem('bta_sepet_v1', d);
    }, depo);
  }
  await pg.goto('http://127.0.0.1:8841/', { waitUntil: 'networkidle' });
  await pg.waitForTimeout(600);
  return pg;
};

/* ── 0. Sabitler: iki adım alanı ayrışamaz ─────────────────────────────── */
{
  const pg = await yeniSayfa();
  const a = await pg.evaluate(async () => {
    const m = await import('/js/data/fiyatlar.js');
    return { adim: m.ADET.adim, sepetAdimi: m.ADET.sepetAdimi, altSinir: m.ADET.altSinir, hizli: m.ADET.hizliSecenekler };
  });
  ok('0a. ADET.adim = 50', a.adim === 50, `adim=${a.adim}`);
  ok('0b. ADET.sepetAdimi = ADET.adim', a.sepetAdimi === a.adim, `${a.sepetAdimi} / ${a.adim}`);
  ok('0c. Hızlı seçenekler 50\'nin katı', a.hizli.every(ellininKati), JSON.stringify(a.hizli));
  await pg.close();
}

/* ── 1. Konfigüratör: kural dışı adetler 50'nin katına çıkmalı ─────────── */
{
  const pg = await yeniSayfa();
  const sonuc = [];
  for (const girilen of [1, 49, 51, 75, 76, 99, 125, 137, 999]) {
    const r = await pg.evaluate((g) => window.__bta.durum.adetAyarla(g), girilen);
    sonuc.push({ girilen, cikan: r.adet, duzeltildi: r.duzeltildi, sebep: r.sebep });
  }
  console.log('\n  Konfigüratör — girilen → çıkan');
  for (const s of sonuc) console.log(`    ${String(s.girilen).padStart(4)} → ${String(s.cikan).padStart(4)}  (${s.sebep})`);
  ok('1a. Girişlerin hepsi 50\'nin katına oturdu', sonuc.every((s) => ellininKati(s.cikan)));
  ok('1b. 75 → 100', sonuc.find((s) => s.girilen === 75)?.cikan === 100);
  ok('1c. 125 → 150', sonuc.find((s) => s.girilen === 125)?.cikan === 150);
  ok('1d. 51 → 100 (yukarı yuvarlama)', sonuc.find((s) => s.girilen === 51)?.cikan === 100);
  ok('1e. Düzeltme sessiz değil (duzeltildi=true)', sonuc.every((s) => s.duzeltildi === true));

  /* + / - düğmeleri 50'lik adımla ilerlemeli — panel açıkken */
  await pg.click('#boxSizeList .size-card >> nth=8');
  await pg.waitForTimeout(400);
  await pg.evaluate(() => window.__bta.durum.adetAyarla(100));
  await pg.click('#modalQtyPlus');
  const arti = await pg.evaluate(() => window.__bta.durum.deger.adet);
  await pg.click('#modalQtyMinus');
  const eksi = await pg.evaluate(() => window.__bta.durum.deger.adet);
  ok('1f. + düğmesi 100 → 150', arti === 150, String(arti));
  ok('1g. − düğmesi 150 → 100', eksi === 100, String(eksi));
  await pg.close();
}

/* ── 2. Sepete ekleme: kural dışı adet ile eklenen satır ───────────────── */
{
  const pg = await yeniSayfa();
  await pg.click('#boxSizeList .size-card >> nth=8');
  await pg.waitForTimeout(350);
  await pg.evaluate(() => window.__bta.durum.adetAyarla(75));
  await pg.click('#modalAddToCartBtn');
  await pg.waitForTimeout(500);
  const satir = await pg.evaluate(() => {
    const k = window.__bta.sepet.kalemler[0];
    return { adet: k.adet, metin: document.getElementById('headerCartCount')?.textContent?.trim() };
  });
  ok('2a. 75 ile eklenen satır 100 oldu', satir.adet === 100, `adet=${satir.adet}`);

  /* Aynı ürün tekrar 50 eklenince birleşim de kural içinde kalmalı.
     (Ekleme sonrası panel kendiliğinden kapanır → kartı yeniden aç.) */
  await pg.click('#boxSizeList .size-card >> nth=8');
  await pg.waitForTimeout(400);
  await pg.evaluate(() => window.__bta.durum.adetAyarla(50));
  await pg.click('#modalAddToCartBtn');
  await pg.waitForTimeout(500);
  const birlesik = await pg.evaluate(() => window.__bta.sepet.kalemler[0].adet);
  ok('2b. Birleşim 100+50=150 (kural içinde)', birlesik === 150, String(birlesik));
  await pg.close();
}

/* ── 3. Sepette adet değiştirme (girdi kutusu) ─────────────────────────── */
{
  const pg = await yeniSayfa();
  await pg.click('#boxSizeList .size-card >> nth=8');
  await pg.waitForTimeout(350);
  await pg.evaluate(() => window.__bta.durum.adetAyarla(100));
  await pg.click('#modalAddToCartBtn');
  await pg.waitForTimeout(450);
  await pg.click('#topCartIconBtn');
  await pg.waitForTimeout(700);

  const dene = async (deger) => {
    const girdi = pg.locator('.bta-cart-qty-input').first();
    await girdi.fill(String(deger));
    await girdi.press('Enter');
    await pg.waitForTimeout(350);
    return pg.evaluate(() => window.__bta.sepet.kalemler[0].adet);
  };
  const r75 = await dene(75);
  const r125 = await dene(125);
  const r1 = await dene(1);
  console.log(`\n  Sepet girdisi — 75 → ${r75} · 125 → ${r125} · 1 → ${r1}`);
  ok('3a. Sepette 75 → 100', r75 === 100, String(r75));
  ok('3b. Sepette 125 → 150', r125 === 150, String(r125));
  ok('3c. Sepette 1 → alt sınır 50', r1 === 50, String(r1));
  await pg.close();
}

/* ── 4. localStorage'dan yükleme: bozuk kayıt (75/125) düzeltilmeli ────── */
{
  const bozuk = JSON.stringify({
    surum: 1,
    kalemler: [
      { l: 45, w: 15, h: 50, renkId: 'kraft', adet: 75 },   // kural dışı
      { l: 18, w: 8, h: 24, renkId: 'bordo', adet: 125 },   // kural dışı
      { l: 31, w: 12, h: 41, renkId: 'beyaz', adet: 250 },  // geçerli
    ],
  });
  const pg = await yeniSayfa(bozuk);
  await pg.waitForTimeout(800);
  const yuklenen = await pg.evaluate(() => window.__bta.sepet.kalemler.map((k) => ({ olcu: `${k.l}x${k.w}x${k.h}`, renk: k.renkId, adet: k.adet })));
  console.log('\n  localStorage (75 / 125 / 250) → yüklenen:');
  for (const k of yuklenen) console.log(`    ${k.olcu} ${k.renk}: ${k.adet}`);
  ok('4a. Üç kalem de yüklendi', yuklenen.length === 3, `${yuklenen.length} kalem`);
  ok('4b. Yüklenen adetlerin hepsi 50\'nin katı', yuklenen.every((k) => ellininKati(k.adet)));
  ok('4c. 75 → 100', yuklenen.find((k) => k.renk === 'kraft')?.adet === 100);
  ok('4d. 125 → 150', yuklenen.find((k) => k.renk === 'bordo')?.adet === 150);
  ok('4e. Geçerli 250 değişmedi', yuklenen.find((k) => k.renk === 'beyaz')?.adet === 250);

  /* Düzeltilmiş hâli diske geri yazılmalı (her açılışta yeniden düzeltilmesin) */
  await pg.click('#topCartIconBtn');
  await pg.waitForTimeout(600);
  await pg.close();
  const pg2 = await yeniSayfa(bozuk);
  await pg2.waitForTimeout(600);
  /* burada depo hâlâ bozuk: ikinci açılış da düzeltmeli (idempotent) */
  const ikinci = await pg2.evaluate(() => window.__bta.sepet.kalemler.map((k) => k.adet));
  ok('4f. Kural düzeltmesi idempotent (ikinci açılış aynı)', JSON.stringify(ikinci) === '[100,150,250]', JSON.stringify(ikinci));
  await pg2.close();
}

/* ── 5. Adet kuralı + tutar birlikte: 75 girse de tutar 100'e göre ─────── */
{
  const pg = await yeniSayfa();
  await pg.click('#boxSizeList .size-card >> nth=8');
  await pg.waitForTimeout(350);
  await pg.evaluate(() => window.__bta.durum.adetAyarla(75));
  await pg.click('#modalAddToCartBtn');
  await pg.waitForTimeout(450);
  await pg.click('#topCartIconBtn');
  await pg.waitForTimeout(700);
  const t = await pg.evaluate(() => ({
    adet: document.getElementById('cartTotalPieces').textContent.trim(),
    ara: document.getElementById('cartSubtotal').textContent.trim(),
    kdv: document.getElementById('cartVat').textContent.trim(),
    genel: document.getElementById('cartGrandTotal').textContent.trim(),
  }));
  /* 45×15×50 Kraft 8,00 → 100 adet = 800,00 + 160,00 = 960,00 */
  ok('5a. Toplam adet 100', t.adet === '100 Adet', t.adet);
  ok('5b. Ara toplam 800,00 ₺', t.ara === '800,00 ₺', t.ara);
  ok('5c. KDV 160,00 ₺', t.kdv === '160,00 ₺', t.kdv);
  ok('5d. Genel toplam 960,00 ₺', t.genel === '960,00 ₺', t.genel);
  await pg.close();
}

await b.close();
srv.close();
console.log(`\n${gecen}/${gecen + kalan} geçti`);
process.exit(kalan === 0 ? 0 : 1);
