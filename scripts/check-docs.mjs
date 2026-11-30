#!/usr/bin/env node
/**
 * check-docs.mjs — Doküman tazeliği ve tutarlılık denetçisi.
 *
 * Amaç: "her işten sonra gerekli .md dosyaları güncellendi mi, bayat bilgi kaldı mı?"
 * sorusunu iddiaya değil ölçüme bağlamak. 5 grup kontrol:
 *
 *  1. LINK      — markdown bağıl linkleri ve `backtick` dosya yolları gerçekten var mı?
 *  2. SCRIPT    — dokümanlarda önerilen `npm run X` package.json'da tanımlı mı?
 *  3. ENV       — `.env.example` değişkenleri ile MEMORY.md tablosu uyuşuyor mu?
 *  4. SYNC      — aynı bilgi birden fazla dosyada çelişkili mi? (komut, sürüm, sayı, tarih)
 *  5. STALE     — tazelik: son commit'ten sonra değişmemiş doküman, MEMORY "son güncelleme",
 *                 CHANGELOG'da karşılığı olmayan commit, kırık oturum notu.
 *
 * Kullanım: node scripts/check-docs.mjs [--json] [--strict]
 *   --strict → uyarılar da hataya dönüşür (CI için önerilir)
 * Çıkış: 0 = temiz (veya --strict değilse sadece hata yok), 1 = hata, 2 = çalıştırma sorunu.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const CWD = process.cwd();
const jsonOut = process.argv.includes('--json');
const strict = process.argv.includes('--strict');
const problems = [];
const warn = (group, file, msg) => problems.push({ level: 'error', group, file, msg });
const note = (group, file, msg) => problems.push({ level: 'warn', group, file, msg });

/* ---------------------------------------------------------------- dosya kümesi */
const ROOT_DOCS = readdirSync(CWD).filter((f) => f.endsWith('.md'));
const DOC_DIRS = ['docs', 'skills'].filter((d) => existsSync(join(CWD, d)));
const allDocs = [
  ...ROOT_DOCS,
  ...DOC_DIRS.flatMap((d) =>
    readdirSync(join(CWD, d), { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith('.md'))
      .map((e) => `${d}/${e.name}`),
  ),
];
/** Taranacak dokümanlar (upstream skill guide'ları HARİÇ — onlar dış kaynak, düzenlenmez) */
const OWN_DOCS = allDocs.filter((f) => !f.startsWith('skills/modern-web-guidance/guides/') && !f.startsWith('skills/chrome-extensions/'));

const read = (f) => readFileSync(join(CWD, f), 'utf8');

/* ---------------------------------------------------------------- 1. LINK */
// Repo geneli dosya indeksi (basename ile çözümleme): dokümanlar `GUIDE-INDEX.md` gibi
// kısa adlar kullanabilir; dosya depoda bir yerde varsa referans geçerlidir.
const FILE_INDEX = new Set();
(function index(dir, depth = 0) {
  if (depth > 6) return;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'build', '.git', '.cache'].includes(e.name)) continue;
    if (e.isDirectory()) index(join(dir, e.name), depth + 1);
    else FILE_INDEX.add(e.name);
  }
})(CWD);

/** Şablon/örnek dosya adları: gerçek referans değil, doküman örneği */
const EXAMPLE_FILES = new Set([
  'kebab-case.ts', 'price-tag.ts', 'name.test.ts', 'example.ts', 'ornek.ts',
  'robots.txt', 'sitemap.xml', 'perf-budget.json', '.env.example', 'package-lock.json',
]);

/** ``` fenced ``` kod bloklarını çıkarır — kod içindeki yollar örnektir, varlık iddiası değildir */
const stripFences = (text) => text.replace(/```[\s\S]*?```/g, '');

/**
 * "Planlı" bölgeleri çıkarır: henüz yazılmamış ama yol haritasında anılan dosyalar.
 * Kullanım:  <!-- planned:start --> … <!-- planned:end -->
 * Kural AGENTS.md §7'de belgeli. Bu işaret olmadan olmayan dosyaya referans = HATA.
 */
const stripPlanned = (text) => text.replace(/<!--\s*planned:start\s*-->[\s\S]*?<!--\s*planned:end\s*-->/g, '');
/**
 * "Silinmiş iş" bölgelerini çıkarır: CHANGELOG/MEMORY tarihçesindeki, artık var olmayan
 * dosya/komut atıfları. Kullanım: <!-- removed:start --> … <!-- removed:end -->
 * Kural AGENTS.md §7'de belgeli. Bu işaret olmadan silinmiş dosyaya atıf = HATA.
 */
const stripRemoved = (text) => text.replace(/<!--\s*removed:start\s*-->[\s\S]*?<!--\s*removed:end\s*-->/g, '');
/** Satır düzeyinde istisna: örnek/yanlış kod gösterimi (`örnek:`, `❌`, `antipattern`) */
const isExampleLine = (line) => /(örnek|example|antipattern|❌|kasıtlı|bilerek|yanlış|hayali|planlı)/i.test(line);

for (const f of OWN_DOCS) {
  const raw = stripFences(read(f));
  const text = stripRemoved(stripPlanned(raw));
  const dir = dirname(join(CWD, f));
  for (const m of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = m[1].split('#')[0].trim();
    if (!target || /^(https?:|mailto:|#|\/)/.test(target)) continue;
    if (!existsSync(resolve(dir, target))) warn('LINK', f, `kırık markdown bağlantısı: ${target}`);
  }
  for (const m of text.matchAll(/`([A-Za-z0-9_@./-]+\.(?:md|mjs|json|css|ts|tsx|js|html|txt|yml|yaml))`/g)) {
    const target = m[1];
    const line = text.slice(text.lastIndexOf('\n', m.index) + 1, text.indexOf('\n', m.index));
    if (isExampleLine(line)) continue;
    const base = target.split('/').pop();
    if (EXAMPLE_FILES.has(base) || /^(node_modules|dist|package-lock)/.test(target)) continue;
    const ok = existsSync(resolve(dir, target)) || existsSync(resolve(CWD, target)) || FILE_INDEX.has(base);
    if (!ok) warn('LINK', f, `var olmayan dosyaya referans: \`${target}\``);
  }
}

/* ---------------------------------------------------------------- 2. SCRIPT */
const pkg = existsSync(join(CWD, 'package.json')) ? JSON.parse(read('package.json')) : { scripts: {} };
const defined = new Set(Object.keys(pkg.scripts || {}));
const used = new Map();
for (const f of OWN_DOCS) {
  const body = stripRemoved(stripPlanned(stripFences(read(f))));
  for (const line of body.split('\n')) {
    if (isExampleLine(line)) continue;
    for (const m of line.matchAll(/npm run ([a-z0-9:_-]+)/g)) {
      if (!used.has(m[1])) used.set(m[1], new Set());
      used.get(m[1]).add(f);
    }
  }
}
for (const [script, files] of used) {
  if (!defined.has(script)) warn('SCRIPT', [...files][0], `\`npm run ${script}\` dokümanlarda var, package.json'da YOK (${[...files].join(', ')})`);
}
// ters yön: tanımlı ama hiçbir dokümanda geçmeyen script
for (const s of defined) {
  if (['dev', 'build', 'preview'].includes(s)) continue;
  if (!used.has(s)) note('SCRIPT', 'package.json', `\`${s}\` tanımlı ama hiçbir dokümanda anlatılmıyor`);
}

/* ---------------------------------------------------------------- 3. ENV */
if (existsSync(join(CWD, '.env.example'))) {
  const envVars = [...read('.env.example').matchAll(/^([A-Z][A-Z0-9_]*)=/gm)].map((m) => m[1]);
  const memory = existsSync(join(CWD, 'MEMORY.md')) ? read('MEMORY.md') : '';
  for (const v of envVars) {
    if (!memory.includes(v)) note('ENV', '.env.example', `\`${v}\` MEMORY.md değişken tablosunda yok`);
  }
  for (const m of memory.matchAll(/^\|\s*`([A-Z][A-Z0-9_]{3,})`\s*\|/gm)) {
    if (!envVars.includes(m[1])) note('ENV', 'MEMORY.md', `\`${m[1]}\` tabloda var ama .env.example'da YOK`);
  }
}

/* ---------------------------------------------------------------- 4. SYNC (çelişki) */
// 4a. `npm run check` zincirinin anlatımı her yerde aynı mı? (yalnızca prose satırı, kod bloğu hariç)
const realCheck = (pkg.scripts || {}).check || '';
const realSteps = [...realCheck.matchAll(/npm run ([a-z0-9:_-]+)/g)].map((m) => m[1]);
// `check:offline` = docs + contrast ikilisinin kısa adı; ikisi de kabul edilir
const STEP_ALIASES = { 'check:docs': 'docs', 'check:contrast': 'contrast' };
const EQUIV = { offline: ['offline', 'docs', 'contrast'] };
const knownSteps = new Set(realSteps.flatMap((s) => [s, STEP_ALIASES[s] || s]));
const isStep = (tok) => knownSteps.has(tok) || knownSteps.has(tok.replace(/^check:/, ''));

const checkClaims = new Map();
for (const f of OWN_DOCS) {
  for (const line of stripFences(read(f)).split('\n')) {
    const at = line.indexOf('npm run check`');
    if (at < 0) continue;
    const m = line.slice(at).match(/\(([^()]*)\)/);
    if (!m) continue;
    const steps = m[1].split(/[+,]/).map((t) => t.trim()).filter(isStep);
    if (!steps.length) continue;
    const key = steps.join('+');
    if (!checkClaims.has(key)) checkClaims.set(key, []);
    checkClaims.get(key).push(f);
  }
}
if (checkClaims.size > 1) {
  warn('SYNC', 'AGENTS.md', `\`npm run check\` farklı anlatılmış: ${[...checkClaims].map(([k, v]) => `"${k}" (${v.join(', ')})`).join(' | ')}`);
}
const expected = new Set(realSteps.map((s) => STEP_ALIASES[s] || s));
for (const [key, files] of checkClaims) {
  const claimed = new Set(key.split('+').map((s) => STEP_ALIASES[s] || s.replace(/^check:/, '')));
  for (const c of [...claimed]) (EQUIV[c] || []).forEach((e) => claimed.add(e));
  const missing = [...expected].filter((s) => !claimed.has(s) && !claimed.has('offline') || (s === 'check:offline' && !claimed.has('offline')));
  if (missing.length) {
    warn('SYNC', files[0], `\`npm run check\` açıklaması eksik: ${missing.join(', ')} — gerçek zincir: ${realSteps.join(' → ')}`);
  }
}

// 4b. guide sayısı iddiaları gerçek sayıyla aynı mı?
const guidesDir = join(CWD, 'skills/modern-web-guidance/guides');
if (existsSync(guidesDir)) {
  const walk = (d, acc = []) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(d, e.name), acc);
      else if (e.name.endsWith('.md')) acc.push(e.name);
    }
    return acc;
  };
  const guideCount = walk(guidesDir).length;
  const cats = readdirSync(guidesDir, { withFileTypes: true }).filter((e) => e.isDirectory()).length;
  for (const f of OWN_DOCS) {
    for (const m of read(f).matchAll(/(\d{2,3})\s*(?:guide|rehber)/gi)) {
      if (Number(m[1]) !== guideCount) warn('SYNC', f, `guide sayısı ${m[1]} yazıyor, gerçek ${guideCount}`);
    }
    for (const m of read(f).matchAll(/(\d{1,2})\s*kategori/gi)) {
      if (Number(m[1]) !== cats) warn('SYNC', f, `kategori sayısı ${m[1]} yazıyor, gerçek ${cats}`);
    }
  }
}
// 4c. Node sürümü: YALNIZCA proje gereksinimini anlatan kalıplar (üçüncü parti CLI gereksinimleri hariç).
//     Kalıp: "Node ≥ NN (proje" / "sürümü | ≥ NN" / "engines" bağlamı.
const engines = (pkg.engines || {}).node || '';
const projectClaims = new Map();
for (const f of OWN_DOCS) {
  for (const m of read(f).matchAll(/Node \u2265 (\d{2}) \(proje|Node sürümü \| \u2265 (\d{2})/g)) {
    const v = m[1] || m[2];
    if (!projectClaims.has(v)) projectClaims.set(v, []);
    projectClaims.get(v).push(f);
  }
}
const claimedVersions = [...projectClaims.keys()];
if (claimedVersions.length > 1) {
  warn('SYNC', 'STACK.md', `çelişkili proje Node sürümü: ${claimedVersions.join(', ')} (${claimedVersions.flatMap((v) => projectClaims.get(v)).join(', ')})`);
}
const need = (engines.match(/(\d{2})/) || [])[1];
for (const [v, files] of projectClaims) {
  if (need && Number(v) < Number(need)) warn('SYNC', files[0], `doküman Node ≥ ${v} diyor ama package.json engines ${engines}`);
}
if (need && !claimedVersions.includes(need)) {
  note('SYNC', 'package.json', `engines ${engines} hiçbir dokümanda proje gereksinimi olarak yazmıyor`);
}
// Üçüncü parti araç gereksinimleri (upstream CLI Node 22) bilinçli istisna:
const thirdParty = new Set();
for (const f of OWN_DOCS) for (const m of read(f).matchAll(/modern-web-guidance[^\n]*?Node \u2265 (\d{2})/g)) thirdParty.add(m[1]);

/* ---------------------------------------------------------------- 5. STALE */
let lastCommitDate = null;
let changedFiles = [];
try {
  lastCommitDate = execSync('git log -1 --format=%cs', { cwd: CWD, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  changedFiles = execSync('git show --name-only --format="" HEAD', { cwd: CWD, stdio: ['ignore', 'pipe', 'ignore'] })
    .toString().split('\n').map((s) => s.trim()).filter(Boolean);
} catch {
  /* git deposu değil → git tabanlı tazelik kontrolleri atlanır */
}

const today = new Date();
const isoToday = today.toISOString().slice(0, 10);
const CHANGELOG_DAYS = 7;

// 5a. MEMORY.md "Son güncelleme" tarihi gelecekte mi / çok mu eski?
if (existsSync(join(CWD, 'MEMORY.md'))) {
  const memory = read('MEMORY.md');
  const m = memory.match(/\*\*Son güncelleme:\*\*\s*(\d{4}-\d{2}-\d{2})/);
  if (!m) warn('STALE', 'MEMORY.md', '"Son güncelleme: YYYY-MM-DD" satırı yok');
  else {
    const d = new Date(m[1]);
    if (Number.isNaN(d.getTime())) warn('STALE', 'MEMORY.md', `geçersiz tarih: ${m[1]}`);
    else {
      const ageDays = Math.round((today - d) / 86400000);
      if (ageDays < 0) warn('STALE', 'MEMORY.md', `son güncelleme tarihi gelecekte: ${m[1]}`);
      else if (ageDays > CHANGELOG_DAYS) note('STALE', 'MEMORY.md', `son güncelleme ${ageDays} gün önce (${m[1]}) — oturum notu eklendi mi?`);
    }
  }
  // 5b. "Oturum notları" boş mu?
  const s = memory.split(/##\s*\d*\.?\s*Oturum notları/i)[1];
  if (s !== undefined && !/^[^]*[-*]\s+\*\*\d{4}-\d{2}-\d{2}/.test(s)) warn('STALE', 'MEMORY.md', 'Oturum notları bölümünde tarihli kayıt yok');
}

// 5c. CHANGELOG son sürüm tarihi bugünden çok eski mi / Unreleased boş mu?
if (existsSync(join(CWD, 'CHANGELOG.md'))) {
  const cl = read('CHANGELOG.md');
  const hasUnreleased = /##\s*\[Unreleased\]/i.test(cl);
  if (!hasUnreleased) note('STALE', 'CHANGELOG.md', '[Unreleased] bölümü yok (Keep a Changelog)');
  const headings = [...cl.matchAll(/^##\s+\[[^\]]+\][^\n]*?—\s*(\d{4}-\d{2}-\d{2})/gm)].map((m) => m[1]);
  const latest = headings.sort().pop();
  if (latest) {
    const ageDays = Math.round((today - new Date(latest)) / 86400000);
    if (ageDays > 120) note('STALE', 'CHANGELOG.md', `son sürüm ${ageDays} gün önce (${latest})`);
  }
}

// 5d. Git: son commit'te değişen her önemli dosyanın MEMORY/CHANGELOG karşılığı var mı?
if (lastCommitDate && changedFiles.length) {
  const codeChanged = changedFiles.filter((f) => /^(src|scripts|public|tests)\//.test(f));
  const docChanged = changedFiles.some((f) => /^(MEMORY|CHANGELOG|AGENTS|DESIGN|STACK|CONVENTIONS|ACCESSIBILITY|PERFORMANCE|SEO|SECURITY|TESTING|DECISIONS)\.md$|^docs\//.test(f));
  if (codeChanged.length && !docChanged) {
    note('STALE', lastCommitDate, `son commit kod değiştirmiş (${codeChanged.length} dosya) ama hiçbir .md güncellenmemiş`);
  }
  // MEMORY "Son güncelleme" commit tarihinden eski mi?
  const memDate = (read('MEMORY.md').match(/\*\*Son güncelleme:\*\*\s*(\d{4}-\d{2}-\d{2})/) || [])[1];
  if (memDate && memDate < lastCommitDate) {
    note('STALE', 'MEMORY.md', `son commit ${lastCommitDate} ama MEMORY son güncelleme ${memDate}`);
  }
}

// 5d-bis. git yoksa: dosya değişiklik zamanı (mtime) ile MEMORY tarihini karşılaştır
if (!lastCommitDate && existsSync(join(CWD, 'MEMORY.md'))) {
  let newest = 0;
  const scan = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', '.git', 'dist', 'build', '.cache', '.arena'].includes(e.name)) continue;
      const p = join(dir, e.name);
      if (e.isDirectory()) scan(p);
      else if (!e.name.endsWith('.md')) newest = Math.max(newest, statSync(p).mtimeMs);
    }
  };
  scan(CWD);
  const memDate = (read('MEMORY.md').match(/\*\*Son güncelleme:\*\*\s*(\d{4}-\d{2}-\d{2})/) || [])[1];
  if (memDate && newest) {
    const newestDay = new Date(newest).toISOString().slice(0, 10);
    if (newestDay > memDate) {
      note('STALE', 'MEMORY.md', `kod/betik dosyaları en son ${newestDay} tarihinde değişmiş, MEMORY son güncelleme ${memDate} — oturum notu eksik olabilir`);
    }
  }
}

// 5e. "__PLACEHOLDER__" sayısı (doldurulmamış şablon alanları)
const placeholders = new Set();
for (const f of OWN_DOCS) for (const m of read(f).matchAll(/__[A-Z][A-Z0-9_]+__/g)) placeholders.add(`${f}:${m[0]}`);
if (placeholders.size) note('STALE', 'MEMORY.md', `${placeholders.size} doldurulmamış şablon alanı: ${[...placeholders].slice(0, 6).join(', ')}${placeholders.size > 6 ? '…' : ''}`);

/* ---------------------------------------------------------------- rapor */
const errors = problems.filter((p) => p.level === 'error');
const warns = problems.filter((p) => p.level === 'warn');

if (jsonOut) {
  console.log(JSON.stringify({ ok: errors.length === 0 && (!strict || warns.length === 0), errors, warnings: warns, today: isoToday }, null, 2));
} else {
  console.log(`Doküman denetimi — ${OWN_DOCS.length} proje dokümanı, ${guidesDir && existsSync(guidesDir) ? 'skill guide\'ları hariç' : ''}\n`);
  if (!problems.length) console.log('Temiz: kırık referans, çelişki ve bayatlık bulgusu yok.');
  for (const p of problems) {
    console.log(`${p.level === 'error' ? 'HATA ' : 'UYARI'} [${p.group}] ${p.file}: ${p.msg}`);
  }
  console.log(`\nözet: ${errors.length} hata, ${warns.length} uyarı${lastCommitDate ? ` · son commit ${lastCommitDate}` : ' · git yok'}`);
}
process.exit(errors.length || (strict && warns.length) ? 1 : 0);
