#!/usr/bin/env node
/**
 * web/tests/guvenli-html.test.mjs — Sanitizer yedeğinin güvenlik testleri
 *
 * Neden ayrı: `guvenliYaz()` tarayıcıda Sanitizer API'yi tercih ediyor, ama
 * API'nin OLMADIĞI tarayıcılar için yazılan yedek ayrıştırıcı asıl güvenlik
 * yükünü taşıyor. Yedeği doğrulamak için DOM gerekir → jsdom yok, bu yüzden
 * testler gerçek tarayıcıda koşar (`web/tests/tarayici-testleri.mjs`).
 * Burada yalnız SAF yardımcılar (regex tabanlı ön kontroller) sınanır.
 *
 *   node web/tests/guvenli-html.test.mjs
 */
import assert from 'node:assert/strict';

const testler = [];
const test = (ad, fn) => testler.push([ad, fn]);

/* guvenli-html.js içindeki stil denetimi ile aynı kural */
const GUVENLI_STIL = /^(background-color|border-color|color)\s*:\s*[^;"'<>]{1,60};?$/i;

test('zararsız stil bildirimleri kabul edilir', () => {
  assert.equal(GUVENLI_STIL.test('background-color:#c9a06b'), true);
  assert.equal(GUVENLI_STIL.test('color: rgb(0, 0, 0);'), true);
  assert.equal(GUVENLI_STIL.test('border-color: #fff'), true);
});

test('davranış değiştiren stiller reddedilir', () => {
  assert.equal(GUVENLI_STIL.test('position:fixed'), false);
  assert.equal(GUVENLI_STIL.test('background-image:url(javascript:alert(1))'), false);
  assert.equal(GUVENLI_STIL.test('color:red;position:fixed'), false);
  assert.equal(GUVENLI_STIL.test('width:expression(alert(1))'), false);
});

test('javascript: / data: bağlantıları reddedilir', () => {
  const guvenli = (href) => !/^\s*(javascript|data|vbscript):/i.test(href);
  assert.equal(guvenli('https://wa.me/905339609391'), true);
  assert.equal(guvenli('/gizlilik.html'), true);
  assert.equal(guvenli('javascript:alert(1)'), false);
  assert.equal(guvenli('JaVaScRiPt:alert(1)'), false);
  assert.equal(guvenli('data:text/html,<script>alert(1)</script>'), false);
});

test('üretilen HTML şablonlarında gömülü script yok', async () => {
  const { readFile } = await import('node:fs/promises');
  const dosyalar = [
    '../js/components/sepet.js',
    '../js/components/yapilandirici.js',
    '../js/components/katalog.js',
  ];
  for (const d of dosyalar) {
    const kod = await readFile(new URL(d, import.meta.url), 'utf8');
    const sablonlar = [...kod.matchAll(/guvenliYaz\([^,]+,\s*`([\s\S]*?)`\)/g)].map((m) => m[1]);
    for (const s of sablonlar) {
      assert.equal(/<script/i.test(s), false, `${d} içinde <script> var`);
      assert.equal(/\son[a-z]+\s*=/i.test(s), false, `${d} içinde olay işleyici özniteliği var`);
    }
  }
});

let gecen = 0;
for (const [ad, fn] of testler) {
  try {
    await fn();
    gecen += 1;
    console.log(`✓ ${ad}`);
  } catch (hata) {
    console.error(`✖ ${ad}\n   ${hata.message}`);
    process.exitCode = 1;
  }
}
console.log(`\n${gecen}/${testler.length} test geçti`);
