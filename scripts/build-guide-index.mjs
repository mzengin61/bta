// skills/modern-web-guidance/guides altındaki .md dosyalarından GUIDE-INDEX.md üretir.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = 'skills/modern-web-guidance/guides';
const OUT = 'skills/modern-web-guidance/GUIDE-INDEX.md';
const EXCLUDE = new Set(['SKILL.md']);

const byCat = new Map();
function walk(dir) {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!name.endsWith('.md') || EXCLUDE.has(name)) continue;
    const first = readFileSync(p, 'utf8').split('\n').find(l => l.startsWith('#')) || '';
    const title = first.replace(/^#+\s*/, '').trim() || name.replace(/\.md$/, '');
    const cat = relative(ROOT, p).split('/').slice(0, -1).join('/') || '(root)';
    if (!byCat.has(cat)) byCat.set(cat, []);
    byCat.get(cat).push({ title, file: relative(ROOT, p) });
  }
}
walk(ROOT);

let out = '# Modern Web Guidance — Guide Index\n\n';
out += 'Bu dosya `scripts/build-guide-index.mjs` ile otomatik üretilir.\n';
out += 'Her satır: **başlık** — `dosya yolu` (arama anahtarı olarak başlığı kullan).\n\n';
const cats = [...byCat.keys()].sort();
out += 'Toplam kategoriler: ' + cats.length + ' · toplam guide: ' + cats.reduce((a, c) => a + byCat.get(c).length, 0) + '\n\n';
for (const cat of cats) {
  const items = byCat.get(cat).sort((a, b) => a.file.localeCompare(b.file));
  out += `## ${cat} (${items.length})\n\n`;
  for (const it of items) out += `- **${it.title}** — \`${it.file}\`\n`;
  out += '\n';
}
writeFileSync(OUT, out);
console.log('wrote', OUT, cats.length, 'kategori');
