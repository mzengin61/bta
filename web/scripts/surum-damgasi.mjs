#!/usr/bin/env node
/**
 * ============================================================================
 *  surum-damgasi.mjs — JS/CSS dosyalarına DERLEME SÜRÜMÜ damgası basar
 * ============================================================================
 *  NEDEN
 *  -----
 *  HTML `Cache-Control: max-age=0` ile her zaman taze geliyor, ama çağırdığı
 *  dosyaların adı sabit: `/js/data/fiyatlar.js`. Dosya adı değişmediği için
 *  tarayıcı/CDN eski içeriği tutabiliyor → "yeni HTML + eski modül" karışımı
 *  (30.11.2026: `SyntaxError: does not provide an export named ...`, panel boş).
 *
 *  ÇÖZÜM
 *  -----
 *  Her istek adresine DERLEME damgası eklenir: `?v=<hash>`.
 *  Hash, o derlemedeki TÜM js+css içeriğinden üretilir → içerik değişince
 *  damga da değişir, dolayısıyla eski ve yeni sürüm aynı adreste buluşamaz.
 *
 *  KAPSAM (hepsi aynı damgayı alır → atomik geçiş)
 *  ------------------------------------------------
 *    1. index.html  : `<script src>`, `<link href>`
 *    2. js/*.js     : statik `from '...'`, bare `import '...'`
 *    3. css/*.css   : `@import` ve yerel `url(...)`
 *
 *  ÖNEMLİ: yalnız giriş dosyasına ?v= eklemek YETMEZ — giriş dosyası
 *  `./a.js` diye sabit adres çağırır ve o da önbellekten eski gelebilir.
 *  Bu yüzden her modülün import adresi de damgalanır.
 *
 *  SIRA: build-index.mjs (web/ ve kök index.html) → surum-damgasi.mjs (dist/)
 *
 *  Kullanım: node web/scripts/surum-damgasi.mjs
 * ============================================================================
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIST = join(KOK, 'dist');

/* Damga öneki: adres içinde ayırt edici. Sürümü artırmak eski adresleri
   kalıcı olarak geçersiz kılar (gerekirse elle artırılabilir). */
const ONEK = 'd';

/** Dizini özyinelemeli gez. */
function gez(dir, uzantilar, sonuc = []) {
  for (const ad of readdirSync(dir)) {
    const tam = join(dir, ad);
    if (statSync(tam).isDirectory()) gez(tam, uzantilar, sonuc);
    else if (uzantilar.includes(extname(ad))) sonuc.push(tam);
  }
  return sonuc;
}

const oku = (p) => readFileSync(p, 'utf8');

/* ----------------------------------------------------------------- 1. Hash */
/* Damga, damgalanacak dosyaların İÇERİĞİNDEN üretilir. Dosya sırası
   deterministik (alfabetik) → aynı içerik her zaman aynı damgayı verir. */
const jsDosyalari = gez(join(DIST, 'js'), ['.js']).sort();
const cssDosyalari = gez(join(DIST, 'css'), ['.css']).sort();

/* Hash hesaplanırken VARSAYILAN damgalar ayıklanır. Aksi halde betik ikinci
   kez çalıştığında kendi yazdığı damgayı "içerik değişikliği" sayar ve her
   çalıştırmada yeni bir damga üretir (idempotent olmazdı). */
const VARDAMGA = /\?v=d[0-9a-f]+/g;
const ozet = createHash('sha256');
for (const d of [...jsDosyalari, ...cssDosyalari].sort()) {
  ozet.update(relative(DIST, d).split(sep).join('/'));
  ozet.update(oku(d).replace(VARDAMGA, ''));
}
const DAMGA = ONEK + ozet.digest('hex').slice(0, 10);

/* --------------------------------------------------- 2. Adres damgalama */
/* `?v=` zaten varsa EZİLİR (ikinci çalıştırma idempotent olsun). */
const SORGU = new RegExp(`[?&]v=${ONEK}[0-9a-f]+`);

function damgala(yol) {
  return SORGU.test(yol) ? yol.replace(SORGU, `?v=${DAMGA}`) : `${yol}?v=${DAMGA}`;
}

/* Yalnız yerel göreli yollar damgalanır. */
function yerelMi(yol) {
  return !/^(?:[a-z]+:|\/\/|#|data:)/i.test(yol);
}

/* ------------------------------------------------------- 3. JS: import'lar */
/* Desteklenen biçimler:
     import { a } from './x.js'
     import './x.js'
     export { a } from './x.js'
   Damga, dosya adının SONUNA değil sorgusuna girer: './x.js?v=...'
   Böylece dosya sistemi çözümü bozulmaz (Node bu betikte import etmiyor,
   yalnız metin değiştiriyor). */
/* Mevcut `?v=…` damgası da yakalanır (ikinci çalıştırma idempotent kalsın). */
const IMPORT_DESENI = /(\bfrom\s*|\bimport\s*|\bimport\s*\(\s*)(['"])(\.[^'"]*?\.js)(\?v=d[0-9a-f]+)?\2/g;

let jsDegisen = 0;
let jsDamga = 0;
for (const d of jsDosyalari) {
  const once = oku(d);
  const sonra = once.replace(IMPORT_DESENI, (tam, onek, tirnak, yol) => {
    if (!yerelMi(yol)) return tam;
    jsDamga += 1;
    return `${onek}${tirnak}${damgala(yol)}${tirnak}`;
  });
  if (sonra !== once) {
    writeFileSync(d, sonra, 'utf8');
    jsDegisen += 1;
  }
}

/* ------------------------------------------------------- 4. CSS: @import/url */
const CSS_DESENI = /(@import\s+(?:url\(\s*)?)(['"]?)([^'")\s]+?\.css)(\?v=d[0-9a-f]+)?\2(\s*\))?/g;
const URL_DESENI = /(url\(\s*)(['"]?)([^'")]+?\.(?:css|js|woff2?|png|jpe?g|svg|webp))(\?v=d[0-9a-f]+)?\2(\s*\))/g;

let cssDegisen = 0;
let cssDamga = 0;
for (const d of cssDosyalari) {
  const once = oku(d);
  let sonra = once.replace(CSS_DESENI, (tam, onek, tirnak, yol, _v, kapa) => {
    if (!yerelMi(yol)) return tam;
    cssDamga += 1;
    return `${onek}${tirnak}${damgala(yol)}${tirnak}${kapa ?? ''}`;
  });
  sonra = sonra.replace(URL_DESENI, (tam, onek, tirnak, yol, _v, kapa) => {
    if (!yerelMi(yol)) return tam;
    cssDamga += 1;
    return `${onek}${tirnak}${damgala(yol)}${tirnak}${kapa}`;
  });
  if (sonra !== once) {
    writeFileSync(d, sonra, 'utf8');
    cssDegisen += 1;
  }
}

/* -------------------------------------------------- 5. HTML: script ve link */
const htmlYolu = join(DIST, 'index.html');
let html = oku(htmlYolu);

const HTML_DESENI = /(<(?:script|link)\b[^>]*?\s(?:src|href)=")([^"]+?\.(?:js|css))(\?v=d[0-9a-f]+)?(")/g;
let htmlDamga = 0;
html = html.replace(HTML_DESENI, (tam, onek, yol, _v, kapa) => {
  if (!yerelMi(yol)) return tam;
  htmlDamga += 1;
  return `${onek}${damgala(yol)}${kapa}`;
});
writeFileSync(htmlYolu, html, 'utf8');

/* ------------------------------------------------------------ 6. Rapor */
console.log(`  sürüm damgası : ${DAMGA}`);
console.log(`  HTML etiketi  : ${htmlDamga} adres damgalandı`);
console.log(`  JS import     : ${jsDamga} adres (${jsDegisen} dosya değişti)`);
console.log(`  CSS import/url: ${cssDamga} adres (${cssDegisen} dosya değişti)`);

if (htmlDamga === 0) {
  console.error('✖ HTML\'de hiç <script src> / <link href> damgalanmadı — desen uyuşmuyor.');
  process.exit(1);
}
if (jsDamga === 0) {
  console.error('✖ Hiç statik import damgalanmadı — desen uyuşmuyor.');
  process.exit(1);
}
