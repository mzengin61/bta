/**
 * ============================================================================
 *  tests/fiyat-tablosu.mjs — ELLE HESAPLANMIŞ beklenen tutarlar
 * ============================================================================
 *  `tutar-esitligi.mjs` yalnız "ekran = mesaj" eşitliğine bakar; ikisi birden
 *  yanlış olabilir. Bu test, tutarları KAYNAKTAN BAĞIMSIZ, elle yazılmış
 *  sayılarla karşılaştırır.
 *
 *  Elle hesaplananlar (birim fiyatlar KDV hariç):
 *    ara toplam = birim × adet   ·   KDV = ara × %20   ·   genel = ara + KDV
 *
 *  Çalıştırma: node tests/fiyat-tablosu.mjs   (tarayıcı gerekmez)
 * ============================================================================
 */
import { readFileSync } from 'node:fs';

let gecen = 0, kalan = 0;
const ok = (ad, gercek, beklenen) => {
  const kosul = JSON.stringify(gercek) === JSON.stringify(beklenen);
  if (kosul) { gecen += 1; console.log(`✓ ${ad}`); }
  else { kalan += 1; console.log(`✖ ${ad} — gerçek: ${JSON.stringify(gercek)} · beklenen: ${JSON.stringify(beklenen)}`); }
};

const { kdvAyristirKurus, satirTutariKurus, kurusBicimle } = await import('../js/lib/para.js');
const { satirHesabi, sepetHesabi, guncelBirimFiyat } = await import('../js/lib/sepet-hesap.js');
const { kdvDahildenAyristir } = await import('../js/lib/para.js').catch(() => ({}));

/* ── A. KDV-dahilden ayrıştırma ARTIK YOK (madde 1) ────────────────────── */
{
  const para = await import('../js/lib/para.js');
  ok('A1. para.js kdvDahildenAyristir dışa aktarmıyor', 'kdvDahildenAyristir' in para, false);
  const kullanim = [];
  const tara = (yol) => {
    const kod = readFileSync(new URL(yol, import.meta.url), 'utf8');
    if (/kdvDahildenAyristir\s*\(/.test(kod)) kullanim.push(yol);
  };
  tara('../js/components/yapilandirici.js');
  tara('../js/components/sepet.js');
  tara('../js/lib/sepet-hesap.js');
  tara('../js/lib/mesaj.js');
  ok('A2. Hiçbir modül KDV-dahilden ayrıştırma çağırmıyor', kullanim, []);
}

/* ── B. Üç kontrol örneği — elle verilen sayılar (EK GÖREV 3) ──────────── */
console.log('\n── B. Kontrol örnekleri (elle hesaplanmış) ──');
const ornekler = [
  /* ad, ölçü, renk, adet, birim(K), ara(K), kdv(K), genel(K) */
  ['45×15×50 Kraft ×100', [45, 15, 50], 'kraft', 100, 800, 80000, 16000, 96000],
  ['18×8×24 Renkli ×50', [18, 8, 24], 'bordo', 50, 470, 23500, 4700, 28200],
  ['31×12×41 Beyaz ×250', [31, 12, 41], 'beyaz', 250, 610, 152500, 30500, 183000],
];
for (const [ad, [l, w, h], renk, adet, birimBek, araBek, kdvBek, genelBek] of ornekler) {
  const f = guncelBirimFiyat(l, w, h, renk);
  const s = satirHesabi({ birimKurus: f.birimKurus, adet });
  ok(
    `B. ${ad}`,
    { birim: f.birimKurus, ara: s.matrah, kdv: s.kdv, genel: s.toplam },
    { birim: birimBek, ara: araBek, kdv: kdvBek, genel: genelBek },
  );
  ok(
    `B. ${ad} — ekran biçimi`,
    { ara: kurusBicimle(s.matrah), kdv: kurusBicimle(s.kdv), genel: kurusBicimle(s.toplam) },
    { ara: kurusBicimle(araBek), kdv: kurusBicimle(kdvBek), genel: kurusBicimle(genelBek) },
  );
}

/* ── C. Dokuz ölçünün TAMAMI: elle yazılmış birim fiyat tablosu ────────── */
console.log('\n── C. 9 ölçü × 3 renk (elle yazılmış tablo) ──');
/* [ölçü, kraft, beyaz, renkli] — kuruş. Kaynak: kullanıcının verdiği liste. */
const TABLO = [
  [[18, 8, 24], 390, 420, 470],
  [[25, 12, 31], 450, 510, 580],
  [[28, 15, 30], 490, 550, null],
  [[31, 12, 41], 500, 610, 710],
  [[32, 20, 32], 560, 660, null],
  [[40, 12, 40], 630, 700, null],
  [[45, 15, 35], 760, 800, null],
  [[45, 15, 40], 700, 800, null],
  [[45, 15, 50], 800, 900, null],
];
for (const [boyut, k, b, r] of TABLO) {
  const [l, w, h] = boyut;
  const etiket = `${l}×${w}×${h}`;
  ok(`C. ${etiket} Kraft`, guncelBirimFiyat(l, w, h, 'kraft').birimKurus, k);
  ok(`C. ${etiket} Beyaz`, guncelBirimFiyat(l, w, h, 'beyaz').birimKurus, b);
  if (r === null) {
    /* Renkli üretilmiyor: renk grubu 'renkli' olarak bulunmamalı. */
    ok(`C. ${etiket} Renkli YOK`, guncelBirimFiyat(l, w, h, 'renkli').gecerli, false);
  } else {
    ok(`C. ${etiket} Renkli`, guncelBirimFiyat(l, w, h, 'renkli').birimKurus, r);
  }
}

/* ── D. Üç kalemli sepet — elle toplanmış ──────────────────────────────── */
console.log('\n── D. Üç kalemli sepet (elle) ──');
{
  const kalemler = [
    { birimKurus: 470, adet: 50 },   // 18×8×24 Renkli  → 23.500
    { birimKurus: 610, adet: 250 },  // 31×12×41 Beyaz  → 152.500
    { birimKurus: 800, adet: 100 },  // 45×15×50 Kraft  → 80.000
  ];
  const h = sepetHesabi(kalemler);
  ok('D1. Ara toplam 2.560,00 ₺', h.matrah, 256000);
  ok('D2. KDV 512,00 ₺', h.kdv, 51200);
  ok('D3. Genel toplam 3.072,00 ₺', h.toplam, 307200);
  ok('D4. Toplam adet 400', h.adet, 400);
  ok('D5. Kalem sayısı 3', h.kalemSayisi, 3);
  ok(
    'D6. Ekranda görünen satır toplamları genel toplama eşit',
    kalemler.reduce((t, k) => t + satirHesabi(k).matrah, 0),
    h.matrah,
  );
}

/* ── E. Yuvarlama: kuruş hassasiyeti ───────────────────────────────────── */
console.log('\n── E. Yuvarlama ──');
ok('E1. 4,70 × 3 = 14,10', satirTutariKurus(470, 3), 1410);
ok('E2. KDV 1,05 → 0,21 (yukarı)', kdvAyristirKurus(105).kdv, 21);
ok('E3. KDV 100,00 → 20,00', kdvAyristirKurus(10000).kdv, 2000);
ok('E4. KDV 0,03 → 0,01 (0.6 kuruş)', kdvAyristirKurus(3).kdv, 1);
ok('E5. Sayı → TL dönüşümü kayıpsız', kdvAyristirKurus(390).matrahTL, 3.9);

/* ── F. Biçimlendirme ──────────────────────────────────────────────────── */
console.log('\n── F. Biçim (tr-TR) ──');
ok('F1. 96000 kuruş → "960,00 ₺"', kurusBicimle(96000), '960,00 ₺');
ok('F2. 183000 → "1.830,00 ₺"', kurusBicimle(183000), '1.830,00 ₺');
ok('F3. 390 → "3,90 ₺"', kurusBicimle(390), '3,90 ₺');
ok('F4. 307200 → "3.072,00 ₺"', kurusBicimle(307200), '3.072,00 ₺');

console.log(`\n${gecen}/${gecen + kalan} geçti`);
process.exit(kalan === 0 ? 0 : 1);
