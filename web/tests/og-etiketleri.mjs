/**
 * ============================================================================
 *  tests/og-etiketleri.mjs — Link önizlemesi (EK GÖREV 2)
 * ============================================================================
 *  Kurallar:
 *   • Her og/twitter etiketi TAM BİR KEZ (çiftleme yok)
 *   • og:title kısa, marka tekrarı yok
 *   • og:description ~80 karakter, doğrulanmamış fiyat/stok/kargo vaadi yok
 *   • og:image tam https, 1200×630, mevcut dosya, <600 KB (hedef <300 KB)
 *   • og:image dosya adı v2 (platform önbelleği kırılsın diye)
 *   • ?olcu= parametresi önizlemeyi değiştirmez
 *   • "Bu sayfayı paylaş" butonu YOK
 *  Çalıştırma: node tests/og-etiketleri.mjs   (tarayıcı gerekmez)
 * ============================================================================
 */
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/* Taşınabilir: depo nereye klonlanırsa klonlansın doğru dist/ bulunur.
   (Önceden mutlak yol vardı; başka bir klonda sessizce YANLIŞ dizini
   okuyup "geçti" diyebilirdi.) */
const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist');
const html = readFileSync(join(DIST, 'index.html'), 'utf8');

let gecen = 0, kalan = 0;
const ok = (ad, kosul, ek = '') => {
  kosul ? (gecen += 1, console.log(`✓ ${ad}${ek ? ` — ${ek}` : ''}`))
        : (kalan += 1, console.log(`✖ ${ad}${ek ? ` — ${ek}` : ''}`));
};

/** <meta property="og:x" content="..."/> */
const ogAl = (ad, nitelik = 'property') => {
  const re = new RegExp(`<meta ${nitelik}="${ad}" content="([^"]*)"`, 'g');
  return [...html.matchAll(re)].map((m) => m[1]);
};

/* ── 1. Zorunlu og etiketleri, her biri TAM BİR KEZ ─────────────────────── */
console.log('── 1. Etiket seti ──');
const ZORUNLU_OG = ['og:type','og:locale','og:site_name','og:title','og:description','og:url','og:image','og:image:width','og:image:height','og:image:alt'];
for (const etiket of ZORUNLU_OG) {
  const adet = ogAl(etiket).length;
  ok(`1. ${etiket} tam 1 kez`, adet === 1, `${adet} adet`);
}
const twitterCard = ogAl('twitter:card', 'name');
ok('1. twitter:card = summary_large_image', twitterCard.length === 1 && twitterCard[0] === 'summary_large_image', twitterCard.join());
ok('1. twitter:card tam 1 kez', twitterCard.length === 1);

/* ── 2. Başlık kısa, marka tekrarı yok ──────────────────────────────────── */
console.log('\n── 2. Başlık / açıklama ──');
const baslik = ogAl('og:title')[0] || '';
ok('2. og:title ≤ 60 karakter', baslik.length <= 60, `${baslik.length} karakter: "${baslik}"`);
ok('2. og:title marka adı tekrarlamıyor', !/bordo|tasarım ambalaj/i.test(baslik), baslik);

const aciklama = ogAl('og:description')[0] || '';
ok('2. og:description 50–110 karakter', aciklama.length >= 50 && aciklama.length <= 110, `${aciklama.length} karakter`);
const YASAK = /stokta|hemen teslim|ücretsiz kargo|bedava kargo|aynı gün|garanti|en ucuz|indirim/i;
ok('2. Doğrulanmamış vaat yok', !YASAK.test(aciklama), aciklama);
ok('2. "KDV hariç" doğru ifade edilmiş', /KDV hariç/i.test(aciklama));
ok('2. Eski "7 ölçü / 13 renk" kalmamış', !/7 (standart )?ölçü|13 renk/i.test(html));

/* ── 3. Görsel: tam https, boyut, dosya, KB ─────────────────────────────── */
console.log('\n── 3. Paylaşım görseli ──');
const gorselUrl = ogAl('og:image')[0] || '';
ok('3. og:image tam https adres', /^https:\/\/[^/]+\/.+\.(jpg|jpeg|png)$/i.test(gorselUrl), gorselUrl);
ok('3. Dosya adı v2 (önbellek kırıcı)', /-v2\./.test(gorselUrl), gorselUrl.split('/').pop());
ok('3. og:image:width 1200', ogAl('og:image:width')[0] === '1200');
ok('3. og:image:height 630', ogAl('og:image:height')[0] === '630');

const dosyaAdi = gorselUrl.split('/').pop();
const dosyaYolu = join(DIST, dosyaAdi);
ok('3. Görsel pakette var', existsSync(dosyaYolu), dosyaAdi);
if (existsSync(dosyaYolu)) {
  const kb = statSync(dosyaYolu).size / 1024;
  ok('3. Görsel < 300 KB (hedef)', kb < 300, `${kb.toFixed(1)} KB`);
  ok('3. Görsel < 600 KB (sınır)', kb < 600, `${kb.toFixed(1)} KB`);
  /* JPEG başlığından gerçek piksel boyutu (1200×630) */
  const jpg = readFileSync(dosyaYolu);
  let g = null, y = null;
  for (let i = 2; i < jpg.length - 9; ) {
    if (jpg[i] !== 0xff) { i += 1; continue; }
    const isaret = jpg[i + 1];
    const uzunluk = jpg.readUInt16BE(i + 2);
    if (isaret >= 0xc0 && isaret <= 0xcf && isaret !== 0xc4 && isaret !== 0xc8 && isaret !== 0xcc) {
      y = jpg.readUInt16BE(i + 5); g = jpg.readUInt16BE(i + 7); break;
    }
    i += 2 + uzunluk;
  }
  ok('3. Görsel gerçekten 1200×630', g === 1200 && y === 630, `${g}×${y}`);
}

/* ── 4. Simgeler ────────────────────────────────────────────────────────── */
console.log('\n── 4. Simgeler ──');
ok('4. favicon dosyası var', existsSync(join(DIST, 'favicon-32.png')));
ok('4. apple-touch-icon dosyası var', existsSync(join(DIST, 'apple-touch-icon-180.png')));
ok('4. index.html favicon-32.png\'ye bağlanıyor', /rel="icon"[^>]*favicon-32\.png|favicon-32\.png[^>]*rel="icon"/.test(html));
ok('4. index.html apple-touch-icon\'a bağlanıyor', /apple-touch-icon/.test(html));
/* SIRA BAĞIMSIZ: `rel` ve `href` hangi sırada yazılırsa yazılsın yakalanır.
   (Eski desen `rel="icon" href="data:` arıyordu; HTML'de sıra `href … rel` ise
   gömülü base64 favicon testten KAÇIYORDU — 30.11.2026 bulgusu.) */
const ikonEtiketleri = [...html.matchAll(/<link\b[^>]*>/gi)]
  .map((m) => m[0])
  .filter((t) => /\brel="(?:icon|shortcut icon|apple-touch-icon|apple-touch-icon-precomposed|mask-icon)"/i.test(t));
const veriUriIkon = ikonEtiketleri.filter((t) => /\bhref="data:/i.test(t));
ok('4. İkonlarda gömülü data: URI yok', veriUriIkon.length === 0);
if (veriUriIkon.length) console.log('      veri URI ikon:', veriUriIkon.length, 'adet');
ok('4. Dosya ikonu tanımlı', ikonEtiketleri.some((t) => /favicon-32\.png/.test(t)));
ok('4. Apple dokunma ikonu tanımlı', ikonEtiketleri.some((t) => /apple-touch-icon-180\.png/.test(t)));
/* Her ikon rolü en fazla 1 kez: çiftleme olmasın */
const rolSayisi = {};
for (const t of ikonEtiketleri) {
  const r = t.match(/\brel="([^"]+)"/i)[1].toLowerCase();
  rolSayisi[r] = (rolSayisi[r] ?? 0) + 1;
}
ok('4. Aynı ikon rolü çiftlenmemiş', Object.values(rolSayisi).every((n) => n === 1));

/* ── 5. Önizlemeyi bozan şeyler yok ─────────────────────────────────────── */
console.log('\n── 5. Engeller ──');
ok('5. canonical tek ve netlify', html.match(/rel="canonical"/g)?.length === 1 && /rel="canonical" href="https:\/\/btambalaj\.netlify\.app\/"/.test(html));
/* Not: sayfada "tercihinizi paylaşın" gibi normal Türkçe kullanımlar var.
   Aranan şey BUTON: <button>/<a> içinde "sayfayı paylaş" ya da share API çağrısı. */
ok(
  '5. "Bu sayfayı paylaş" butonu YOK',
  !/(<(?:button|a)[^>]*>[^<]{0,60}sayfay[ıi]\s+payla[sş])/i.test(html) &&
    !/navigator\.share\s*\(/.test(html),
);
ok('5. og:url = canonical', ogAl('og:url')[0] === 'https://btambalaj.netlify.app/');
ok('5. Sitemap yok (istenen)', !existsSync(join(DIST, 'sitemap.xml')));
ok('5. robots.txt Disallow: / İÇERMİYOR', !/Disallow:\s*\//.test(readFileSync(join(DIST, 'robots.txt'), 'utf8')));
ok('5. robots.txt Allow: / içeriyor', /Allow:\s*\//.test(readFileSync(join(DIST, 'robots.txt'), 'utf8')));
ok('5. Yapılandırılmış veri (JSON-LD) yok', !/application\/ld\+json/.test(html));

/* ── 6. ?olcu= parametresi önizlemeyi değiştirmez ───────────────────────── */
console.log('\n── 6. Parametre etkisi ──');
{
  /* index.html statiktir; og etiketleri sunucuda üretilmiyor.
     Kanıt: HTML'de ölçü parametresine göre meta üreten bir kod yok. */
  const parametreKodu = /searchParams\.get\(['"]olcu|URLSearchParams[\s\S]{0,80}og:/i.test(html);
  ok('6. ?olcu= meta üretmiyor (statik HTML)', !parametreKodu);
}

console.log(`\n${gecen}/${gecen + kalan} geçti`);
process.exit(kalan === 0 ? 0 : 1);
