#!/usr/bin/env node
/**
 * baslik-denetim.mjs — Yayın başlıkları denetimi (netlify.toml + _headers)
 *
 * NE YAPAR: iki kural kaynağını ayrıştırır, TEKRAR ve ÇAKIŞMA arar.
 * Amaç: "hangi başlık nereden geliyor" sorusunu iddiaya değil ölçüme bağlamak.
 *
 * Kullanım: node tools/baslik-denetim.mjs [--canli]
 *   --canli → https://btambalaj.netlify.app üzerinde gerçekten uygulanmış mı bakar
 *
 * Çıkış: 0 = çakışma yok, 1 = çakışma/tekrar var
 */
import { readFileSync, existsSync } from 'node:fs';

const TOML = 'netlify.toml';
const HEADERS = 'dist/_headers';

/* ---- 1. netlify.toml [[headers]] ---- */
const toml = readFileSync(TOML, 'utf8');
const tomlKurallar = [];
for (const m of toml.matchAll(/\[\[headers\]\]\s*\n\s*for\s*=\s*"([^"]+)"([\s\S]*?)(?=\[\[|\n\[build|\Z)/g)) {
  const degerler = {};
  for (const d of m[2].matchAll(/^\s*([A-Za-z-]+)\s*=\s*"([^"]*)"/gm)) degerler[d[1].toLowerCase()] = d[2];
  if (Object.keys(degerler).length) tomlKurallar.push({ yol: m[1], degerler, kaynak: 'netlify.toml' });
}

/* ---- 2. dist/_headers ---- */
const headerKurallar = [];
if (existsSync(HEADERS)) {
  let mevcut = null;
  for (const satir of readFileSync(HEADERS, 'utf8').split('\n')) {
    const t = satir.trim();
    if (!t || t.startsWith('#')) continue;
    if (t.startsWith('/')) { mevcut = { yol: t, degerler: {}, kaynak: '_headers' }; headerKurallar.push(mevcut); continue; }
    const kv = t.match(/^([A-Za-z-]+):\s*(.*)$/);
    if (kv && mevcut) mevcut.degerler[kv[1].toLowerCase()] = kv[2];
  }
} else {
  console.log('  ! dist/_headers yok (önce npm run yayin:paket)');
}

/* ---- 3. Tekrar: aynı kaynakta aynı yol + aynı başlık ---- */
const hatalar = [];
for (const kaynak of [tomlKurallar, headerKurallar]) {
  for (const k of kaynak) {
    // aynı yol birden fazla kez tanımlı mı
    const ayniYol = kaynak.filter((x) => x.yol === k.yol);
    if (ayniYol.length > 1 && kaynak.indexOf(k) === kaynak.indexOf(ayniYol[0])) {
      hatalar.push(`${k.kaynak}: "${k.yol}" ${ayniYol.length} kez tanımlı`);
    }
  }
}

/* ---- 4. Çakışma: aynı yol, farklı DEĞER ---- */
const cakismalar = [];
for (const t of tomlKurallar) {
  const h = headerKurallar.find((x) => x.yol === t.yol);
  if (!h) continue;
  for (const [ad, deger] of Object.entries(t.degerler)) {
    if (ad in h.degerler && h.degerler[ad] !== deger) {
      cakismalar.push(`${t.yol} → ${ad}: toml="${deger.slice(0, 40)}" vs _headers="${h.degerler[ad].slice(0, 40)}"`);
    }
  }
}

/* ---- 5. Rapor ---- */
console.log('═══ BAŞLIK DENETİMİ ═══');
console.log(`  netlify.toml kuralı : ${tomlKurallar.length}`);
console.log(`  _headers kuralı     : ${headerKurallar.length}`);

const tomlAdlar = new Set(tomlKurallar.flatMap((k) => Object.keys(k.degerler)));
const headAdlar = new Set(headerKurallar.flatMap((k) => Object.keys(k.degerler)));
console.log(`  yalnız toml'da      : ${[...tomlAdlar].filter((a) => !headAdlar.has(a)).join(', ') || '—'}`);
console.log(`  yalnız _headers'te  : ${[...headAdlar].filter((a) => !tomlAdlar.has(a)).join(', ') || '—'}`);
console.log(`  ikisinde de         : ${[...tomlAdlar].filter((a) => headAdlar.has(a)).join(', ') || '—'}`);

if (hatalar.length) { console.log('\n  ✘ TEKRAR:'); hatalar.forEach((h) => console.log('   ', h)); }
if (cakismalar.length) { console.log('\n  ✘ ÇAKIŞMA:'); cakismalar.forEach((c) => console.log('   ', c)); }
if (!hatalar.length && !cakismalar.length) console.log('\n  ✔ tekrar yok · çakışma yok');

/* ---- 6. İsteğe bağlı: canlı doğrulama ---- */
if (process.argv.includes('--canli')) {
  const URL = 'https://btambalaj.netlify.app/';
  console.log('\n═══ CANLI DOĞRULAMA ═══');
  const y = await fetch(URL);
  const bekle = new Set([
    'content-security-policy','strict-transport-security','x-content-type-options',
    'referrer-policy','permissions-policy','cross-origin-opener-policy',
    'cross-origin-resource-policy','x-frame-options',
  ]);
  const var_ = new Set([...bekle].filter((a) => y.headers.get(a)));
  console.log(`  toml /* başlıkları uygulanmış: ${var_.size}/${bekle.size}`);
  for (const a of bekle) if (!var_.has(a)) console.log(`  ✘ uygulanmamış: ${a}`);
  const hsts = y.headers.get('strict-transport-security') || '';
  const istenen = 63072000;
  const gelen = Number((hsts.match(/max-age=(\d+)/) || [])[1] || 0);
  console.log(`  HSTS: istenen ${istenen} · gelen ${gelen}${gelen === istenen ? ' ✔' : ' ⚠ (Netlify yönetiyor)'}`);
}

process.exit(hatalar.length || cakismalar.length ? 1 : 0);
