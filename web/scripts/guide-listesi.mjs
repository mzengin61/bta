#!/usr/bin/env node
/**
 * guide-listesi.mjs — 214 guide'ı sırayla, 5'lik gruplar hâlinde döker.
 * Uygulama takvimini (docs/GUIDE-KAPSAM.md) doldurmak için kullanılır.
 *
 * Kullanım: node web/scripts/guide-listesi.mjs [--grup N] [--bos]
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '../..');
const indeks = join(KOK, 'skills/modern-web-guidance/GUIDE-INDEX.md');
const kapsam = join(KOK, 'web/docs/GUIDE-KAPSAM.md');

const guides = [];
let kat = '';
for (const satir of readFileSync(indeks, 'utf8').split('\n')) {
  const k = satir.match(/^## ([\w-]+) \((\d+)\)/);
  if (k) { kat = k[1]; continue; }
  const g = satir.match(/^- \*\*(.+?)\*\* — `(.+?)`/);
  if (g) guides.push({ n: guides.length + 1, kat, baslik: g[1], slug: g[2].replace(/\.md$/, '') });
}

// Kapsam dosyasındaki mevcut kayıtlar
const dolu = new Set();
if (existsSync(kapsam)) {
  for (const satir of readFileSync(kapsam, 'utf8').split('\n')) {
    const m = satir.match(/^\|\s*(\d+)\s*\|/);
    if (m) dolu.add(Number(m[1]));
  }
}

const arg = process.argv.slice(2);
const grup = arg.includes('--grup') ? Number(arg[arg.indexOf('--grup') + 1]) : null;
const yalnizBos = arg.includes('--bos');

let sonGrup = 0;
for (const g of guides) {
  const gr = Math.ceil(g.n / 5);
  if (grup && gr !== grup) continue;
  if (yalnizBos && dolu.has(g.n)) continue;
  if (gr !== sonGrup) {
    console.log(`\n═══ GRUP ${gr} (guide ${(gr - 1) * 5 + 1}–${Math.min(gr * 5, guides.length)}) ═══`);
    sonGrup = gr;
  }
  console.log(`${String(g.n).padStart(3)}. [${g.kat}] ${g.slug}`);
  console.log(`     ${g.baslik}`);
}
console.log(`\ntoplam ${guides.length} guide · ${Math.ceil(guides.length / 5)} grup · ${dolu.size} kayıt mevcut`);
