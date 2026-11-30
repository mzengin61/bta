#!/usr/bin/env node
/**
 * check-contrast.mjs — WCAG 2.2 kontrast denetimi.
 *
 * DESIGN.md içindeki `oklch()` token'larını DOĞRUDAN okur (değerler kodda tekrar edilmez → kayma olmaz).
 * `oklch()` → lineer sRGB dönüşümü yapar; WCAG luminance lineer değerlerle hesaplanır (ek gamma çevrimi YOK).
 *
 * Kullanım: node scripts/check-contrast.mjs [--json]
 * Çıkış: 0 = tüm kontroller geçti, 1 = ihlal var, 2 = token okunamadı.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DESIGN = fileURLToPath(new URL('../DESIGN.md', import.meta.url));
const md = readFileSync(DESIGN, 'utf8');

/** DESIGN.md'deki ilk `:root` bloğu = açık tema, `@media (prefers-color-scheme: dark)` içindeki = koyu tema */
function parseTokens(source) {
  const grab = (text) => {
    const map = new Map();
    for (const m of text.matchAll(/--color-([a-z-]+):\s*oklch\(([\d.]+)%?\s+([\d.]+)\s+([\d.]+)\s*\)/g)) {
      const [, name, l, c, h] = m;
      const L = Number(l) > 1 ? Number(l) / 100 : Number(l);
      map.set(name, [L, Number(c), Number(h)]);
    }
    return map;
  };
  const rootMatch = source.match(/:root\s*\{([\s\S]*?)\n\}/);
  const darkMatch = source.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{([\s\S]*?)\n  \}/);
  return { light: grab(rootMatch ? rootMatch[1] : ''), dark: grab(darkMatch ? darkMatch[1] : '') };
}

function oklchToLinearSrgb(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h), b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const cl = (v) => Math.min(1, Math.max(0, v));
  return [
    cl(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    cl(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    cl(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s),
  ];
}
const linearToHex = ([r, g, b]) =>
  '#' + [r, g, b].map((v) => {
    const s = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, s)) * 255).toString(16).padStart(2, '0');
  }).join('');
const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const ratio = (c1, c2) => {
  const [a, b] = [luminance(c1), luminance(c2)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
};

const T = parseTokens(md);
const missing = [];
for (const [mode, need] of Object.entries({
  light: ['bg', 'surface', 'border', 'border-strong', 'text', 'text-muted', 'accent', 'accent-fg', 'danger', 'success'],
  dark: ['bg', 'surface', 'border', 'border-strong', 'text', 'text-muted', 'accent', 'accent-fg'],
})) {
  for (const name of need) if (!T[mode].has(name)) missing.push(`${mode}.${name}`);
}
if (missing.length) {
  console.error(`DESIGN.md'de eksik token: ${missing.join(', ')}`);
  process.exit(2);
}

/** [mod, ön plan, arka plan, min oran, açıklama] */
const checks = [
  ['light', 'text', 'bg', 4.5, 'gövde metni / sayfa'],
  ['light', 'text', 'surface', 4.5, 'gövde metni / kart'],
  ['light', 'text-muted', 'bg', 4.5, 'ikincil metin / sayfa'],
  ['light', 'text-muted', 'surface', 4.5, 'ikincil metin / kart'],
  ['light', 'accent-fg', 'accent', 4.5, 'buton metni / buton'],
  ['light', 'accent', 'bg', 4.5, 'link metni / sayfa'],
  ['light', 'danger', 'bg', 4.5, 'hata metni'],
  ['light', 'success', 'bg', 4.5, 'başarı metni'],
  ['light', 'border-strong', 'bg', 3, 'UI sınırı (buton/input)'],
  ['light', 'border-strong', 'surface', 3, 'UI sınırı / kart'],
  ['dark', 'text', 'bg', 4.5, 'gövde metni / sayfa'],
  ['dark', 'text', 'surface', 4.5, 'gövde metni / kart'],
  ['dark', 'text-muted', 'bg', 4.5, 'ikincil metin / sayfa'],
  ['dark', 'text-muted', 'surface', 4.5, 'ikincil metin / kart'],
  ['dark', 'accent-fg', 'accent', 4.5, 'buton metni / buton'],
  ['dark', 'accent', 'bg', 4.5, 'link metni / sayfa'],
  ['dark', 'border-strong', 'bg', 3, 'UI sınırı (buton/input)'],
  ['dark', 'border-strong', 'surface', 3, 'UI sınırı / kart'],
];

let fails = 0;
const rows = [];
for (const [mode, fg, bg, min, label] of checks) {
  const F = oklchToLinearSrgb(...T[mode].get(fg));
  const B = oklchToLinearSrgb(...T[mode].get(bg));
  const r = ratio(F, B);
  const ok = r >= min;
  if (!ok) fails++;
  rows.push({ ok, mode, token: fg, on: bg, hex: linearToHex(F), label, ratio: +r.toFixed(2), min });
}
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ fails, total: checks.length, rows }, null, 2));
} else {
  console.log('DESIGN.md kontrast denetimi (WCAG 2.2 — 4.5:1 metin, 3:1 UI sınırı)\n');
  console.log('sonuç tema  token          hex      kontrol                       oran');
  console.log('-'.repeat(78));
  for (const r of rows) {
    console.log(`${r.ok ? 'PASS ' : 'FAIL '} ${r.mode.padEnd(5)} ${r.token.padEnd(14)} ${r.hex}  ${r.label.padEnd(28)} ${r.ratio}:1 ≥${r.min}`);
  }
  console.log('-'.repeat(78));
  console.log(fails ? `${fails}/${rows.length} ihlal var.` : `${rows.length}/${rows.length} kontrol geçti.`);
}
process.exit(fails ? 1 : 0);
