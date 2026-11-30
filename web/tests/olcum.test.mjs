#!/usr/bin/env node
/**
 * web/tests/olcum.test.mjs — Saf fonksiyon birim testleri (tarayıcı gerekmez)
 *
 * Neden: `visibility-state` girdilerinin "gizli başlangıç" dalı bu ortamda
 * tarayıcıyla üretilemiyor (headless Chromium sekme gizlemesini taklit etmiyor,
 * CDP'de visibility override yok). Bu yüzden hesap SAF bir fonksiyona alındı ve
 * burada zaman çizelgesi elle kurularak doğrulanıyor.
 *
 *   node web/tests/olcum.test.mjs
 */
import assert from 'node:assert/strict';
import { girdilerdenOnPlanSuresi } from '../js/lib/olcum.js';

const G = (name, startTime) => ({ name, startTime });

const testler = [];
const test = (ad, fn) => testler.push([ad, fn]);

/* 1) Sayfa görünür yüklendi, 1000 ms açık, sonra gizlendi; şimdi 1500 ms. */
test('görünür başlangıç + gizlenme', () => {
  const girdiler = [G('visible', 0), G('hidden', 1000)];
  assert.equal(girdilerdenOnPlanSuresi(girdiler, 1500, false), 1000);
});

/* 2) İlk girdi 'hidden' → arka planda yüklenmiş; görünür olana kadar süre yok. */
test('arka planda yüklenme sayılmaz', () => {
  const girdiler = [G('hidden', 0), G('visible', 3000), G('hidden', 4000)];
  assert.equal(girdilerdenOnPlanSuresi(girdiler, 5000, false), 1000);
});

/* 3) Birden çok görünür/gizli döngüsü toplanır. */
test('çoklu döngü toplamı', () => {
  const girdiler = [G('visible', 0), G('hidden', 500), G('visible', 900), G('hidden', 1200)];
  assert.equal(girdilerdenOnPlanSuresi(girdiler, 2000, false), 800);
});

/* 4) Hâlâ görünürken açık aralık şimdiye kadar kapatılır. */
test('açık aralık şimdiyle kapanır', () => {
  const girdiler = [G('visible', 200), G('hidden', 700), G('visible', 1000)];
  assert.equal(girdilerdenOnPlanSuresi(girdiler, 2500, true), 2000);
});

/* 5) Yalnız 'visible' girdisi (hiç gizlenmemiş) → şimdiye kadar tamamı. */
test('hiç gizlenmemiş sayfa', () => {
  assert.equal(girdilerdenOnPlanSuresi([G('visible', 0)], 1234, true), 1234);
});

/* 6) Boş girdi listesi → 0 (uydurma değer yok). */
test('boş liste sıfır döner', () => {
  assert.equal(girdilerdenOnPlanSuresi([], 999, true), 0);
});

/* 7) Gizliyken başlayıp hiç görünmeyen sayfa → 0. */
test('hiç görünmeyen sayfa sıfır', () => {
  assert.equal(girdilerdenOnPlanSuresi([G('hidden', 0)], 5000, false), 0);
});

let gecen = 0;
for (const [ad, fn] of testler) {
  try {
    fn();
    gecen += 1;
    console.log(`✓ ${ad}`);
  } catch (hata) {
    console.error(`✖ ${ad}\n   ${hata.message}`);
    process.exitCode = 1;
  }
}
console.log(`\n${gecen}/${testler.length} test geçti`);
