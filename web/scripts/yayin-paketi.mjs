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
  /* Logo: önceden 3 ayrı yerde base64 gömülüydü (3×17.880 B = 53.640 B).
     Artık tek dosya. Kaynak (web/_referans) `<img src="logo-bordo.webp">`
     diyor; derleme base64'ü GERİ GETİREMEZ (kaynakta kalmadı). */
  'logo-bordo.webp',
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
/* NEDEN BURADA: `netlify.toml` depo kökünde durur, `dist/` içinde DEĞİLDİR.
   Elle zip yüklemede yalnız yayın klasöründeki dosyalar gider → netlify.toml
   hiç okunmaz (Netlify belgesi: netlify.toml "root of your site repository"de
   olmalı; `_headers` ise "publish directory"de aranır).
   Bu yüzden başlıklar BURADA üretilir: hem zip hem git yoluyla aynı kurallar
   geçerli olur. TEK KAYNAK burasıdır — elle `dist/_headers` düzenlenmez.

   BAŞLIK TÜRLERİ
   --------------
   • Güvenlik başlıkları (CSP/HSTS/…) yalnız DEMO modunda yazılır: canlıda
     eskiden beri site ayarlarından geliyor; iki yerde birden tanımlanırsa
     hangisinin kazandığı belirsiz kalır (30.11.2026 bulgusu: canlı HSTS
     31536000, toml 63072000).
   • Önbellek başlıkları HER ZAMAN yazılır — asıl düzeltme bunlar (§önbellek).
   • X-Robots-Tag gizlilik varsayılanıdır, her zaman yazılır. */
const ONBELLEK_KURULARI = `# CSS/JS: adları sabit olduğu için max-age=0 + must-revalidate.
# stale-while-revalidate KULLANILMAZ (max-age=0 olsa bile eski dosyayı sunar).
# Sürüm kırma build aşamasında ?v=<damga> ile yapılır (surum-damgasi.mjs).
/css/*
  Cache-Control: public, max-age=0, must-revalidate
/js/*
  Cache-Control: public, max-age=0, must-revalidate

# HTML: her zaman taze
/index.html
  Cache-Control: public, max-age=0, must-revalidate
/404.html
  Cache-Control: public, max-age=0, must-revalidate

# Görseller: adları sürümlü (v2 / -180), içerik değişince ad değişir
/og-kraft-canta-v2.jpg
  Cache-Control: public, max-age=604800
/favicon-32.png
  Cache-Control: public, max-age=604800
/apple-touch-icon-180.png
  Cache-Control: public, max-age=604800
/logo-bordo.webp
  Cache-Control: public, max-age=604800
`;

const GUVENLIK_BASLIKLARI = DEMO
  ? `# Demo/test yayını: indeksleme SUNUCU tarafında da kapalı
/*
  X-Robots-Tag: noindex, nofollow, noarchive
`
  : '';

const headers = `# Üretilen dosya — ELLE DÜZENLEMEYİN.
# Kaynak: web/scripts/yayin-paketi.mjs
# Her kural TEK yerde: başlıklar burada, yönlendirmeler _redirects'te.
${GUVENLIK_BASLIKLARI}
${ONBELLEK_KURULARI}`;
await writeFile(join(DIST, '_headers'), headers, 'utf8');

/* ---- 2c. _redirects --------------------------------------------------- */
/* netlify.toml'daki yönlendirmelerin AYNISI, yayın klasöründe. Netlify
   `_redirects` sözdizimi: "<from>  <to>  <status>[!]"  (! = force).
   Sıra korunur: özel kurallar SPA/404 yakalayıcısından ÖNCE gelmeli. */
const redirects = `# Üretilen dosya — ELLE DÜZENLEMEYİN.
# Kaynak: web/scripts/yayin-paketi.mjs
# netlify.toml [[redirects]] bloklarının birebir karşılığı (!) = force

/index.htm    /    301!
/_referans/*  /404.html  404!
/docs/*       /404.html  404!
/tests/*      /404.html  404!
/*            /404.html  404
`;
await writeFile(join(DIST, '_redirects'), redirects, 'utf8');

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
console.log(`  404.html · og-kraft-canta-v2.jpg · favicon-32.png · apple-touch-icon-180.png · logo-bordo.webp · robots.txt · _headers · _redirects${SITEMAP_YAZ ? ' · sitemap.xml' : ''} · css/ · js/`);
console.log(`  yayın kökü: dist/`);
