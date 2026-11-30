#!/usr/bin/env node
/**
 * ============================================================================
 *  yayin-paketi.mjs — Netlify/Vercel için yayın paketi (dist/)
 * ============================================================================
 *  Neden: `web/` klasörünün tamamı yayınlanırsa `_referans/`, `scripts/`,
 *  `tests/`, `docs/` de herkese açık olur. Bu betik yalnız çalışması gereken
 *  dosyaları `dist/` altına kopyalar.
 *
 *  Üretilen dist/:
 *    index.html   404.html   css/**   js/**   robots.txt
 *
 *  Kullanım: node web/scripts/yayin-paketi.mjs
 * ============================================================================
 */
import { cp, mkdir, rm, writeFile, readFile, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const KOK = join(WEB, '..');
const DIST = join(KOK, 'dist');

const varMi = async (y) => {
  try {
    return (await stat(y)).isFile();
  } catch {
    return false;
  }
};

await rm(DIST, { recursive: true, force: true });
await mkdir(DIST, { recursive: true });

/* ---- 1. Çalışan dosyalar --------------------------------------------- */
const dosyalar = [
  'index.html',
  '404.html',
  /* Paylaşım görseli — adı v2: eski önizleme önbelleği kırılsın (1200×630, ~60 KB) */
  'og-kraft-canta-v2.jpg',
  /* Simgeler: dosya olarak servis edilir (veri URI'si Safari'de güvenilmez) */
  'favicon-32.png',
  'apple-touch-icon-180.png',
];
for (const d of dosyalar) {
  if (!(await varMi(join(WEB, d)))) {
    console.error(`✖ eksik dosya: web/${d} — önce "npm run build:web" çalıştırın.`);
    process.exit(1);
  }
  await cp(join(WEB, d), join(DIST, d));
}
await cp(join(WEB, 'css'), join(DIST, 'css'), { recursive: true });
await cp(join(WEB, 'js'), join(DIST, 'js'), { recursive: true });

/* ---- 2. robots.txt ---------------------------------------------------- */
/* Netlify'da önizleme/ön-yayın alan adları dizine girmesin; asıl alan adı
   (URL env) dışındaki her yerde noindex. */
const alan = (process.env.URL || 'https://www.btambalaj.com').replace(/\/$/, '');
/* GİZLİLİK VARSAYILANI: noindex. Dizine açmak için YAYIN_ACIK=1 şart.
   Bu bayrak build-index.mjs ile aynı mantığı kullanır (tek karar noktası). */
const YAYIN_ACIK = process.env.YAYIN_ACIK === '1';
const DEMO = process.env.DEMO_NOINDEX === '1' || !YAYIN_ACIK;
/* KURAL: robots.txt ASLA `Disallow: /` yazmaz. Disallow, sayfayı tarayan
   botun `noindex` meta etiketini ve X-Robots-Tag başlığını OKUMASINI da
   engeller; o zaman sayfa zaten indeksten çıkmaz, sadece "URL-only" olarak
   kalır. Demo modunda doğru yol: taramaya izin ver + her yanıtta noindex. */
const robots = DEMO
  ? `# Demo/test yayını — tarama serbest, indeksleme kapalı.
# Kapalı tutan mekanizma: her yanıtta X-Robots-Tag: noindex, nofollow, noarchive
# (kök _headers) ve sayfadaki <meta name="robots"> etiketi.
User-agent: *
Allow: /
`
  : `User-agent: *
Allow: /

# Arama motorları için asıl adres
Sitemap: ${alan}/sitemap.xml
`;
await writeFile(join(DIST, 'robots.txt'), robots, 'utf8');

/* ---- 2b. _headers ----------------------------------------------------- */
/* Demo/test yayınında indeksleme kapanışı SUNUCU TARAFINDA da yapılır.
   Yalnızca <meta name="robots"> yeterli değil: HTML dışı her yanıt
   (görsel, PDF, JSON) ve meta etiketini yok sayan bot için başlık gerekir.
   Asıl yayında (DEMO=0) bu dosya hiç yazılmaz. */
if (DEMO) {
  const headers = `# Demo/test yayını — üretilen dosya, elle düzenlemeyin.
# Kaynak: web/scripts/yayin-paketi.mjs (DEMO_NOINDEX=1)
/*
  X-Robots-Tag: noindex, nofollow, noarchive
`;
  await writeFile(join(DIST, '_headers'), headers, 'utf8');
}

/* ---- 3. sitemap.xml --------------------------------------------------- */
const bugun = new Date().toISOString().slice(0, 10);
/* Demo modunda sitemap hiç yazılmaz. */
const SITEMAP_YAZ = !DEMO;
if (DEMO) {
  console.log('  mod: DEMO — robots Allow, sitemap yok, sayfa + başlık noindex');
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${alan}/</loc>
    <lastmod>${bugun}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
if (SITEMAP_YAZ) await writeFile(join(DIST, 'sitemap.xml'), sitemap, 'utf8');

/* ---- 4. Özet ---------------------------------------------------------- */
const html = await readFile(join(DIST, 'index.html'), 'utf8');
const kib = (n) => `${(n / 1024).toFixed(1)} KB`;
const say = (re) => (html.match(re) ?? []).length;

console.log('dist/ hazır:');
console.log(`  index.html ${kib(Buffer.byteLength(html))} · ${say(/<script[^>]*src=/g)} script · ${say(/<link[^>]*stylesheet/g)} css`);
console.log(`  canonical: ${(html.match(/rel="canonical" href="([^"]+)"/) ?? [])[1] ?? '—'}`);
console.log(`  404.html · og-kraft-canta-v2.jpg · favicon-32.png · apple-touch-icon-180.png · robots.txt${DEMO ? ' · _headers' : ''}${SITEMAP_YAZ ? ' · sitemap.xml' : ''} · css/ · js/`);
console.log(`  yayın kökü: dist/`);
