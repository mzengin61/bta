#!/usr/bin/env node
/**
 * perf-budget.mjs — `dist/` çıktısını PERFORMANCE.md bütçesine göre denetler.
 * Bağımlılık yok; gzip boyutu Node'un zlib'i ile ölçülür.
 *
 * Kullanım: node scripts/perf-budget.mjs [--dir dist] [--json]
 * Çıkış: 0 = bütçe içinde, 1 = aşım, 2 = çıktı yok (henüz build alınmamış).
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const args = process.argv.slice(2);
const dirArg = args.indexOf('--dir');
const DIST = dirArg >= 0 ? args[dirArg + 1] : 'dist';
const json = args.includes('--json');

/** PERFORMANCE.md §2 bütçesi (KB, gzip) */
const BUDGET_KB = { html: 30, css: 25, js: 170, font: 90, image: 150 };

if (!existsSync(DIST)) {
  console.log(`"${DIST}" yok — önce \`npm run build\`. (Bütçe denetimi atlandı.)`);
  process.exit(2);
}

const walk = (d, acc = []) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
};

const KIND = {
  '.html': 'html', '.css': 'css', '.js': 'js', '.mjs': 'js',
  '.woff2': 'font', '.woff': 'font',
  '.avif': 'image', '.webp': 'image', '.jpg': 'image', '.jpeg': 'image', '.png': 'image', '.svg': 'image',
};

const totals = {};
const files = [];
for (const file of walk(DIST)) {
  const kind = KIND[extname(file).toLowerCase()];
  if (!kind) continue;
  const buf = readFileSync(file);
  // Görseller/fontlar zaten sıkıştırılmış → ham boyut; metin dosyaları gzip
  const bytes = kind === 'image' || kind === 'font' ? buf.length : gzipSync(buf, { level: 9 }).length;
  totals[kind] = (totals[kind] || 0) + bytes;
  files.push({ file: relative(DIST, file), kind, kb: +(bytes / 1024).toFixed(1) });
}

const rows = Object.keys(BUDGET_KB).map((kind) => {
  const kb = +((totals[kind] || 0) / 1024).toFixed(1);
  const limit = BUDGET_KB[kind];
  return { kind, kb, limit, ok: kb <= limit, pct: Math.round((kb / limit) * 100) };
}).filter((r) => r.kb > 0);

const fails = rows.filter((r) => !r.ok);
if (json) {
  console.log(JSON.stringify({ dir: DIST, rows, fails: fails.length, largest: files.sort((a, b) => b.kb - a.kb).slice(0, 5) }, null, 2));
} else {
  console.log(`Performans bütçesi — ${DIST}\n`);
  console.log('tür     boyut      bütçe   kullanım');
  console.log('-'.repeat(42));
  for (const r of rows) {
    console.log(`${r.ok ? 'OK  ' : 'AŞIM'} ${r.kind.padEnd(6)} ${String(r.kb).padStart(7)} KB ${String(r.limit).padStart(6)} KB ${String(r.pct).padStart(6)}%`);
  }
  console.log('-'.repeat(42));
  const top = files.sort((a, b) => b.kb - a.kb).slice(0, 3);
  if (top.length) console.log(`en büyük: ${top.map((f) => `${f.file} (${f.kb} KB)`).join(', ')}`);
  console.log(fails.length ? `\n${fails.length} bütçe aşımı — PERFORMANCE.md'deki reçeteye bak.` : '\nTüm bütçeler içinde.');
}
process.exit(fails.length ? 1 : 0);
