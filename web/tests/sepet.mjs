/**
 * tests/sepet.mjs — Sepet davranış testi (P1 kabul kriterleri)
 * Çalıştır: PLAYWRIGHT_BROWSERS_PATH=/tmp/pw/browsers node tests/sepet.mjs
 */
import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { extname, join } from 'path';

const KOK = '/home/user/dist';
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg' };
const PORT = 8830;

const srv = createServer(async (req, res) => {
  try {
    let p = new URL(req.url, 'http://x').pathname;
    if (p === '/') p = '/index.html';
    const t = await readFile(join(KOK, p));
    res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
    res.end(t);
  } catch { res.writeHead(404); res.end('404'); }
});
await new Promise((r) => srv.listen(PORT, r));

const b = await chromium.launch();
const sonuc = [];
const ok = (ad, gec, detay = '') => {
  sonuc.push({ ad, gec, detay });
  console.log(`${gec ? '✓' : '✖'} ${ad}${detay ? ' — ' + detay : ''}`);
};

const yeniSayfa = async () => {
  const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  const hata = [];
  pg.on('pageerror', (e) => hata.push(e.message));
  pg.on('console', (m) => { if (m.type() === 'error') hata.push(m.text()); });
  await pg.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' });
  await pg.waitForTimeout(700);
  pg._hata = hata;
  return pg;
};
const ekle = async (pg, kartIndex, adet) => {
  await pg.click(`#boxSizeList .size-card >> nth=${kartIndex}`);
  await pg.waitForTimeout(450);
  if (adet !== undefined) {
    await pg.evaluate((a) => { window.__bta.durum.adetAyarla(a); }, adet);
    await pg.waitForTimeout(150);
  }
  await pg.click('#modalAddToCartBtn');
  await pg.waitForTimeout(600);
};
const sepetAc = async (pg) => { await pg.click('#topCartIconBtn'); await pg.waitForTimeout(600); };
const ozet = (pg) => pg.evaluate(() => ({
  rozet: document.getElementById('headerCartCount')?.textContent,
  satir: document.querySelectorAll('#cartItemsContainer .bta-cart-product').length,
  adet: document.getElementById('cartTotalPieces')?.textContent,
  ara: document.getElementById('cartSubtotal')?.textContent,
  kdv: document.getElementById('cartVat')?.textContent,
  toplam: document.getElementById('cartGrandTotal')?.textContent,
  blokGorunur: !document.getElementById('cartTotalsBlock').hidden,
  butonGorunur: !document.querySelector('[data-cart-order]').hidden,
}));

/* ── 1. Boş sepet ─────────────────────────────────────────────── */
{
  const pg = await yeniSayfa();
  await sepetAc(pg);
  const s = await ozet(pg);
  const bosMetin = await pg.evaluate(() => {
    const e = document.getElementById('cartEmptyState');
    return { gorunur: !e.classList.contains('hidden'), butonlar: [...e.querySelectorAll('button')].map((b) => b.textContent.trim()) };
  });
  ok('1. Boş sepet: toplam/buton gizli', !s.blokGorunur && !s.butonGorunur && s.satir === 0);
  ok('1b. Boş sepet: yalnız "Ölçü seç"', bosMetin.gorunur && bosMetin.butonlar.length === 1 && /Ölçü seç/.test(bosMetin.butonlar[0]), bosMetin.butonlar.join(','));
  await pg.close();
}

/* ── 2. Ekleme: panel açılmaz ─────────────────────────────────── */
{
  const pg = await yeniSayfa();
  await ekle(pg, 6);
  const r = await pg.evaluate(() => ({
    toast: document.getElementById('cartToastMsg')?.textContent ?? '',
    eylem: document.querySelector('[data-toast-action]')?.textContent ?? '',
    panelAcik: !document.getElementById('cartModalBackdrop').classList.contains('hidden'),
  }));
  ok('2. Ekleme: panel açılmadı', !r.panelAcik);
  ok('2b. Ekleme: "Sepeti gör" bildirimi', /Sepete eklendi/.test(r.toast) && r.eylem === 'Sepeti gör');
  await pg.close();
}

/* ── 3. Aynı ürünü tekrar ekleme: yeni satır açılmaz ──────────── */
{
  const pg = await yeniSayfa();
  await ekle(pg, 6, 100);
  await ekle(pg, 6, 100);
  await sepetAc(pg);
  const s = await ozet(pg);
  ok('3. Aynı ürün: tek satır', s.satir === 1, `satır=${s.satir}`);
  ok('3b. Aynı ürün: adet toplandı (200)', s.adet === '200 Adet', s.adet);
  await pg.close();
}

/* ── 4. Adet değiştirme: +, −, elle yazma ─────────────────────── */
{
  const pg = await yeniSayfa();
  await ekle(pg, 6, 100);
  await sepetAc(pg);
  await pg.click('#cartItemsContainer [data-action="increase"]');
  await pg.waitForTimeout(400);
  const art = (await ozet(pg)).adet;
  await pg.click('#cartItemsContainer [data-action="decrease"]');
  await pg.waitForTimeout(400);
  const az = (await ozet(pg)).adet;
  ok('4. + düğmesi 100→150', art === '150 Adet', art);
  ok('4b. − düğmesi 150→100', az === '100 Adet', az);

  /* elle geçersiz adet: 120 → 150 (adım katına yukarı) + uyarı */
  const girdi = pg.locator('#cartItemsContainer [data-action="set-qty"]');
  await girdi.fill('120');
  await girdi.press('Enter');
  await pg.waitForTimeout(500);
  const elle = await pg.evaluate(() => ({
    adet: document.getElementById('cartTotalPieces')?.textContent,
    girdiDeger: document.querySelector('[data-action="set-qty"]')?.value,
    toast: document.getElementById('cartToastMsg')?.textContent ?? '',
  }));
  ok('4c. Elle yazılan 120 → 150 (sessiz değil)', elle.girdiDeger === '150' && /adımla/.test(elle.toast), `${elle.girdiDeger} / ${elle.toast}`);

  /* alt sınır */
  await girdi.fill('20');
  await girdi.press('Enter');
  await pg.waitForTimeout(500);
  const alt = await pg.evaluate(() => ({
    girdiDeger: document.querySelector('[data-action="set-qty"]')?.value,
    toast: document.getElementById('cartToastMsg')?.textContent ?? '',
  }));
  ok('4d. 20 → 50 (alt sınır) + uyarı', alt.girdiDeger === '50' && /En az 50/.test(alt.toast), `${alt.girdiDeger} / ${alt.toast}`);
  await pg.close();
}

/* ── 5. Silme + Geri al (onay penceresi YOK) ──────────────────── */
{
  const pg = await yeniSayfa();
  await ekle(pg, 6, 100);
  await ekle(pg, 0, 100);
  await sepetAc(pg);
  const once = (await ozet(pg)).satir;
  await pg.click('#cartItemsContainer [data-action="remove"]');
  await pg.waitForTimeout(500);
  const silindi = pg.evaluate(() => ({
    satir: document.querySelectorAll('#cartItemsContainer .bta-cart-product').length,
    onayAcik: !!document.getElementById('cart-confirm')?.open,
    eylem: document.querySelector('[data-toast-action]')?.textContent ?? '',
  }));
  const sil = await silindi;
  ok('5. Silme: satır kalktı', sil.satir === once - 1, `${once}→${sil.satir}`);
  ok('5b. Silme: onay penceresi ÇIKMADI', !sil.onayAcik);
  ok('5c. Silme: "Geri al" sunuldu', sil.eylem === 'Geri al', sil.eylem);

  await pg.click('[data-toast-action]');
  await pg.waitForTimeout(600);
  const geriAlindi = (await ozet(pg)).satir;
  ok('5d. Geri al: satır döndü', geriAlindi === once, `${geriAlindi}`);
  await pg.close();
}

/* ── 6. Temizle: ONAY PENCERESİ VAR ───────────────────────────── */
{
  const pg = await yeniSayfa();
  await ekle(pg, 6, 100);
  await sepetAc(pg);
  await pg.click('#clearCartBtn');
  await pg.waitForTimeout(600);
  const onayAcik = await pg.evaluate(() => !!document.getElementById('cart-confirm')?.open);
  ok('6. Temizle: onay penceresi açıldı', onayAcik);
  await pg.evaluate(() => document.getElementById('cart-confirm-delete').click());
  await pg.waitForTimeout(600);
  const s = await ozet(pg);
  ok('6b. Temizle: sepet boşaldı, toplam gizli', s.satir === 0 && !s.blokGorunur, `satır=${s.satir}`);
  await pg.close();
}

/* ── 7. Sayfa yenileme: sepet korunur, fiyat yeniden hesaplanır ─ */
{
  const pg = await yeniSayfa();
  await ekle(pg, 6, 100);
  const once = await ozet(pg);
  await pg.reload({ waitUntil: 'networkidle' });
  await pg.waitForTimeout(900);
  const sonra = await ozet(pg);
  ok('7. Yenileme: sepet korundu', sonra.satir === 1 && sonra.adet === '100 Adet', `satır=${sonra.satir} ${sonra.adet}`);
  ok('7b. Yenileme: toplam aynı', sonra.toplam === once.toplam, `${once.toplam} → ${sonra.toplam}`);

  const depo = await pg.evaluate(() => JSON.parse(localStorage.getItem('bta_sepet_v1') || '{}'));
  const alanlar = depo?.kalemler?.[0] ? Object.keys(depo.kalemler[0]).sort().join(',') : 'yok';
  ok('7c. localStorage yalnız ölçü/renk/adet', alanlar === 'adet,h,l,renkId,w', alanlar);
  await pg.close();
}

/* ── 8. Geçersiz kalem bildirimi ──────────────────────────────── */
{
  const pg = await yeniSayfa();
  await pg.evaluate(() => localStorage.setItem('bta_sepet_v1', JSON.stringify({
    surum: 1,
    kalemler: [{ l: 99, w: 99, h: 99, renkId: 'kraft', adet: 100 }],
  })));
  await pg.reload({ waitUntil: 'networkidle' });
  await pg.waitForTimeout(900);
  const r = await pg.evaluate(() => ({
    satir: document.querySelectorAll('#cartItemsContainer .bta-cart-product').length,
    toast: document.getElementById('cartToastMsg')?.textContent ?? '',
  }));
  ok('8. Geçersiz kalem atıldı', r.satir === 0);
  ok('8b. Geçersiz kalem bildirildi', /artık üretilmiyor/.test(r.toast), r.toast);
  await pg.close();
}

/* ── 9. Depolama kapalıyken hata vermez ───────────────────────── */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const pg = await ctx.newPage();
  const hata = [];
  pg.on('pageerror', (e) => hata.push(e.message));
  await pg.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('depolama kapalı'); } });
  });
  await pg.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' });
  await pg.waitForTimeout(900);
  ok('9. Depolama kapalı: sayfa hatasız', hata.length === 0, hata.slice(0, 2).join(' | '));
  await pg.close(); await ctx.close();
}

/* ── 10. Çok kalemli sepet: WhatsApp linki açılıyor mu ────────── */
{
  const pg = await yeniSayfa();
  for (const i of [0, 1, 2, 3, 4, 5, 6]) await ekle(pg, i, 50);
  await sepetAc(pg);
  const r = await pg.evaluate(() => {
    const a = document.querySelector('[data-cart-order]');
    const href = a.getAttribute('href');
    return { uzunluk: href.length, cozulen: decodeURIComponent(href.split('text=')[1] || '').slice(0, 60) };
  });
  ok('10. 7 kalemli link makul uzunlukta', r.uzunluk < 8000, `${r.uzunluk} karakter`);
  /* Yeni şablon (EK GÖREV 2): marka satırı kalın, ardından italik başlık. */
  ok(
    '10b. Link çözülebiliyor — marka + başlık',
    r.cozulen.startsWith('**BORDO TASARIM AMBALAJ**') && r.cozulen.includes('Sipariş Talebi'),
    r.cozulen.replace(/\n/g, ' ⏎ '),
  );
  await pg.close();
}

/* ── 11. Paneller: mobil alttan, masaüstü sağdan ──────────────── */
{
  const pgM = await yeniSayfa();
  await ekle(pgM, 6, 100);
  await sepetAc(pgM);
  const mobil = await pgM.evaluate(() => {
    const s = document.getElementById('cartModalSheet').getBoundingClientRect();
    return { y: Math.round(s.y), h: Math.round(s.height), w: Math.round(s.width), ekran: window.innerHeight, genislik: window.innerWidth };
  });
  ok('11. Mobil: panel tam boy + tam genişlik', mobil.h >= mobil.ekran - 2 && mobil.w >= mobil.genislik - 2, JSON.stringify(mobil));
  await pgM.close();

  const pgD = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await pgD.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' });
  await pgD.waitForTimeout(700);
  await ekle(pgD, 6, 100);
  await sepetAc(pgD);
  await pgD.waitForTimeout(500);
  const masa = await pgD.evaluate(() => {
    const s = document.getElementById('cartModalSheet').getBoundingClientRect();
    return { sagKenar: Math.round(window.innerWidth - s.right), w: Math.round(s.width), h: Math.round(s.height) };
  });
  ok('11b. Masaüstü: panel sağa yapışık', masa.sagKenar <= 1 && masa.w <= 460, JSON.stringify(masa));
  await pgD.close();
}

/* ── 12. Para biçimi tr-TR ────────────────────────────────────── */
{
  const pg = await yeniSayfa();
  await ekle(pg, 6, 250);
  const r = await pg.evaluate(() => document.getElementById('cartGrandTotal')?.textContent);
  ok('12. Para biçimi tr-TR', /^\d{1,3}(\.\d{3})*,\d{2} ₺$/.test(r), r);
  await pg.close();
}

/* ── 13. Konsol hatası yok ────────────────────────────────────── */
{
  const pg = await yeniSayfa();
  await ekle(pg, 0, 100);
  await sepetAc(pg);
  ok('13. Konsol/sayfa hatası yok', pg._hata.length === 0, pg._hata.slice(0, 2).join(' | '));
  await pg.close();
}

await b.close();
srv.close();

const gecen = sonuc.filter((s) => s.gec).length;
console.log(`\n${gecen}/${sonuc.length} geçti`);
if (gecen !== sonuc.length) process.exitCode = 1;
