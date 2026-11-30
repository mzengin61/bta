#!/usr/bin/env node
/**
 * guide.mjs — Modern Web Guidance için sıfır bağımlılıklı, offline arama/okuma aracı.
 * Node 18+ ile çalışır (upstream CLI Node >= 22 ister). `rg`/`ripgrep` gerekmez.
 *
 *   node scripts/guide.mjs search "modal dialog animate" [--limit 5] [--json]
 *   node scripts/guide.mjs retrieve animate-to-from-top-layer
 *   node scripts/guide.mjs retrieve "forms/animated-select-picker.md"
 *   node scripts/guide.mjs list [category]
 *   node scripts/guide.mjs categories
 *
 * Çıkış kodları: 0 = sonuç var, 1 = sonuç yok / bulunamadı, 2 = kullanım hatası.
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../skills/modern-web-guidance/', import.meta.url));
const GUIDES = join(ROOT, 'guides');

const STOP = new Set(['a', 'an', 'the', 'to', 'for', 'of', 'in', 'on', 'with', 'and', 'or', 'my', 'i', 'is', 'it', 'how', 'do', 'does', 'using', 'use']);

function walk(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.md')) out.push(p);
  }
  return out;
}

let _cache = null;
function loadGuides() {
  if (_cache) return _cache;
  _cache = walk(GUIDES).map((file) => {
    const raw = readFileSync(file, 'utf8');
    const rel = relative(GUIDES, file);
    const [category] = rel.split('/');
    const lines = raw.split('\n');
    const titleLine = lines.find((l) => l.startsWith('#')) || '';
    const title = titleLine.replace(/^#+\s*/, '').trim() || basename(file, '.md');
    // İlk anlamlı paragraf = açıklama (başlık ve listeler atlanır)
    const desc = lines
      .slice(lines.indexOf(titleLine) + 1)
      .find((l) => l.trim() && !l.startsWith('#') && !l.startsWith('-') && !l.startsWith('>')) || '';
    return {
      id: basename(file, '.md'),
      rel,
      category,
      title,
      desc: desc.trim(),
      body: raw.toLowerCase(),
      titleLower: title.toLowerCase(),
      descLower: desc.toLowerCase(),
    };
  });
  return _cache;
}

// Basit İngilizce gövdeleme: -ing/-ed/-es/-s eklerini at (loading→load, animations→animation→animat yakınlaşır)
function stem(t) {
  return t
    .replace(/(ies)$/, 'y')
    .replace(/(ing|ed)$/, '')
    .replace(/(es|s)$/, (m) => (t.length > 4 ? '' : m));
}

function terms(query) {
  return [...new Set(
    query
      .toLowerCase()
      .split(/[^a-z0-9+]+/)
      .filter((t) => t.length > 1 && !STOP.has(t))
      .map(stem)
      .filter((t) => t.length > 1),
  )];
}

// IDF: korpusta nadir terimler daha çok ağırlık taşır ("placeholder" gibi 19 dosyada geçen
// genel terimler otomatik olarak güçsüzleşir). N = korpus boyutu, df = terimi içeren guide sayısı.
function idfWeights(qterms, guides) {
  const N = guides.length;
  const w = new Map();
  for (const t of qterms) {
    let df = 0;
    for (const g of guides) if (g.body.includes(t)) df++;
    if (df === 0) { w.set(t, 0); continue; }          // hiç geçmiyorsa katkı yok
    if (df / N > 0.9) { w.set(t, 0.1); continue; }     // neredeyse her dosyada: gürültü
    w.set(t, Math.max(0.2, Math.log(N / (1 + df))));
  }
  return w;
}

function scoreGuide(g, query, qterms, phrase, weights) {
  let score = 0;
  let titleHits = 0;
  for (const t of qterms) {
    const wt = (weights && weights.get(t)) ?? 1;
    if (wt === 0) continue;
    let titleHit = g.titleLower.includes(t);
    // gövdeleme sonrası kök eşleşmesi (load → loading/loaded)
    if (!titleHit && t.length >= 4) titleHit = g.titleLower.includes(t.slice(0, Math.max(4, t.length - 1)));
    if (titleHit) { score += 8 * wt; titleHits++; }
    if (g.descLower.includes(t)) score += 3 * wt;
    if (g.id.includes(t)) score += 5 * wt;
    if (g.category.includes(t)) score += 2 * wt;
    const hits = g.body.split(t).length - 1;
    score += Math.min(hits, 12) * 0.5 * wt; // gövde eşleşmesi sınırlı ağırlık
  }
  // Sorgunun tüm kavramları başlıkta geçiyorsa belirgin şekilde öne çıkar
  if (qterms.length > 1 && titleHits === qterms.length) score += 10;
  if (phrase.length > 3) {
    if (g.titleLower.includes(phrase)) score += 12;
    if (g.descLower.includes(phrase)) score += 6;
  }
  return score;
}

function cmdSearch(args) {
  const opts = { limit: 6, json: false };
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--limit') opts.limit = Number(args[++i]) || 6;
    else if (args[i] === '--json') opts.json = true;
    else positional.push(args[i]);
  }
  const query = positional.join(' ').trim();
  if (!query) {
    console.error('Kullanım: node scripts/guide.mjs search "<sorgu>"');
    process.exit(2);
  }
  const qterms = terms(query);
  const phrase = query.toLowerCase();
  const guides = loadGuides();
  const weights = idfWeights(qterms, guides);
  const ranked = guides
    .map((g) => ({ g, s: scoreGuide(g, query, qterms, phrase, weights) }))
    // bir guide'ın anlamlı sayılması için başlık/açıklama düzeyinde en az bir eşleşme şart
    .filter(({ g, s }) => s >= 6 && qterms.some((t) => (weights.get(t) ?? 0) > 0.2 &&
      (g.titleLower.includes(t) || g.descLower.includes(t) || g.id.includes(t))))
    .sort((a, b) => b.s - a.s)
    .slice(0, opts.limit);

  if (opts.json) {
    console.log(JSON.stringify(ranked.map(({ g, s }) => ({
      id: g.id, title: g.title, category: g.category, path: `guides/${g.rel}`,
      description: g.desc.slice(0, 160), score: Number(s.toFixed(1)),
    })), null, 2));
  } else if (!ranked.length) {
    console.log(`Sonuç yok: "${query}"`);
    console.log('İpucu: tek kavram + eşanlamlı dene (modal→dialog, menu→popover), sonra geniş guide: node scripts/guide.mjs retrieve css');
  } else {
    console.log(`"${query}" için ${ranked.length} sonuç:\n`);
    for (const { g, s } of ranked) {
      console.log(`• ${g.title}  [${g.category}]  (${s.toFixed(1)})`);
      if (g.desc) console.log(`  ${g.desc.slice(0, 150)}${g.desc.length > 150 ? '…' : ''}`);
      console.log(`  → node scripts/guide.mjs retrieve ${g.id}\n`);
    }
  }
  process.exit(ranked.length ? 0 : 1);
}

function resolveId(arg) {
  const guides = loadGuides();
  const q = arg.replace(/^guides\//, '').replace(/\.md$/, '');
  return (
    guides.find((g) => g.rel === q || g.rel === q + '.md') ||
    guides.find((g) => g.id === q) ||
    guides.find((g) => g.rel.endsWith('/' + q)) ||
    null
  );
}

function cmdRetrieve(args) {
  const id = args.join(' ').trim();
  if (!id) {
    console.error('Kullanım: node scripts/guide.mjs retrieve <id>');
    process.exit(2);
  }
  // virgülle birden fazla id desteklenir (upstream CLI ile aynı davranış)
  const ids = id.split(',').map((s) => s.trim()).filter(Boolean);
  const found = [];
  const missing = [];
  for (const one of ids) {
    const g = resolveId(one);
    if (g) found.push(g);
    else missing.push(one);
  }
  for (const g of found) {
    console.log(`\n===== ${g.title} (${g.category}/${g.id}) =====\n`);
    console.log(readFileSync(join(GUIDES, g.rel), 'utf8').trim());
  }
  if (missing.length) {
    console.error(`\nBulunamadı: ${missing.join(', ')}`);
    console.error('Ara: node scripts/guide.mjs search "<sorgu>"');
  }
  process.exit(found.length && !missing.length ? 0 : 1);
}

function cmdList(args) {
  const cat = args[0];
  const guides = loadGuides().filter((g) => !cat || g.category === cat);
  if (!guides.length) {
    console.error(`Kategori bulunamadı: ${cat}`);
    process.exit(1);
  }
  let current = '';
  for (const g of guides) {
    if (g.category !== current) {
      current = g.category;
      console.log(`\n## ${current}`);
    }
    console.log(`- ${g.title}  (${g.id})`);
  }
  process.exit(0);
}

function cmdCategories() {
  const map = new Map();
  for (const g of loadGuides()) map.set(g.category, (map.get(g.category) || 0) + 1);
  for (const [c, n] of [...map].sort()) console.log(`${c.padEnd(18)} ${n}`);
  console.log(`\ntoplam: ${[...map.values()].reduce((a, b) => a + b, 0)} guide / ${map.size} kategori`);
  process.exit(0);
}

const [cmd, ...rest] = process.argv.slice(2);
if (!existsSync(GUIDES)) {
  console.error('skills/modern-web-guidance/guides bulunamadı. Depo kökünde çalıştır.');
  process.exit(2);
}
switch (cmd) {
  case 'search': cmdSearch(rest); break;
  case 'retrieve': case 'get': cmdRetrieve(rest); break;
  case 'list': cmdList(rest); break;
  case 'categories': cmdCategories(); break;
  default:
    console.log(`Modern Web Guidance — offline araç (Node 18+)

  node scripts/guide.mjs search "<sorgu>" [--limit N] [--json]
  node scripts/guide.mjs retrieve <id>[,<id>]
  node scripts/guide.mjs list [kategori]
  node scripts/guide.mjs categories
`);
    process.exit(cmd ? 2 : 0);
}
