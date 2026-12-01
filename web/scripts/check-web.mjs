#!/usr/bin/env node
/**
 * ============================================================================
 *  check-web.mjs — web/ yapısını denetler (statik, tarayıcısız)
 * ============================================================================
 *  Kontroller
 *   1. index.html'de gömülü <style> veya satır içi <script> yok
 *   2. <link>/<script src> ile bağlanan her dosya diskte var
 *   3. Fiyatlar yalnız js/data/fiyatlar.js'te yazılı (başka dosyada ₺ tutarı yok)
 *   4. Tüm JS modülleri sözdizimi olarak geçerli (node --check)
 *   5. Fiyat matrisi özeti + KDV/kurallar
 *
 *  Kullanım: node scripts/check-web.mjs   |   npm run check:web
 *  Çıkış kodu: 0 → temiz, 1 → hata
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const KOK = join(fileURLToPath(new URL('..', import.meta.url)));
const hatalar = [];
const uyarilar = [];

const oku = (p) => readFileSync(p, 'utf8');
const rel = (p) => relative(KOK, p).replaceAll('\\', '/');

/** Dizini özyinelemeli gez. */
function gez(dir, uzantilar, sonuc = []) {
  for (const ad of readdirSync(dir)) {
    const tam = join(dir, ad);
    if (statSync(tam).isDirectory()) {
      if (ad.startsWith('.') || ad === 'node_modules') continue;
      gez(tam, uzantilar, sonuc);
    } else if (uzantilar.includes(extname(ad))) {
      sonuc.push(tam);
    }
  }
  return sonuc;
}

/* ------------------------------------------------ 1) HTML: gömülü kod yok */
const indexYolu = join(KOK, 'index.html');
if (!existsSync(indexYolu)) {
  console.error('✖ index.html yok. Önce: node web/scripts/build-index.mjs');
  process.exit(2);
}
const html = oku(indexYolu);

const styleSayisi = (html.match(/<style[\s>]/gi) ?? []).length;
if (styleSayisi > 0) hatalar.push(`index.html içinde ${styleSayisi} gömülü <style> bloğu var`);

/* Kural: sayfada ÇALIŞTIRILAN gömülü JS olmasın (JS ayrı modüllerde).
   `type="speculationrules"` bir betik DEĞİL, tarayıcıya veri bildiren JSON
   bloğudur — çalıştırılmaz, ayrı dosyaya taşınamaz (spec gereği satır içi
   olmalı). Bu yüzden kuraldan muaftır; diğer satır içi script'ler hatadır.
   Guide: performance/improve-next-page-load-performance. */
const tumSatirIci = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>/gi)];
/* `type="application/ld+json"` de betik değil, yapısal VERİ bloğudur
   (schema.org). Çalıştırılmaz, ayrı dosyaya taşınamaz. Muaftır. */
const VERI_TIPI = /type="(speculationrules|application\/ld\+json)"/i;
const satirIciScript = tumSatirIci.filter((m) => !VERI_TIPI.test(m[0]));
const veriBloklari = tumSatirIci.length - satirIciScript.length;
const spekulasyon = tumSatirIci.filter((m) => /type="speculationrules"/i.test(m[0])).length;
if (satirIciScript.length > 0) {
  hatalar.push(`index.html içinde ${satirIciScript.length} satır içi <script> var`);
}
if (veriBloklari - spekulasyon > 0) {
  uyarilar.push('index.html içinde 1 adet application/ld+json yapısal veri bloğu var (çalıştırılmaz — beklenen)');
}
if (spekulasyon > 0) {
  uyarilar.push(
    `index.html içinde ${spekulasyon} adet type="speculationrules" JSON bloğu var (çalıştırılmaz — beklenen)`,
  );
}

const satirIciStil = (html.match(/\sstyle="/gi) ?? []).length;
if (satirIciStil > 0) {
  uyarilar.push(`index.html içinde ${satirIciStil} adet style="…" satır içi stil var (JS ile yönetiliyor)`);
}

/* ------------------------------------- 2) Bağlantı hedefleri diskte var mı */
  const cssBaglantilari = [...html.matchAll(/<link[^>]+href="([^"]+\.css)(?:\?[^"]*)?"[^>]*>/gi)].map((m) => m[1]);
  const jsBaglantilari = [...html.matchAll(/<script[^>]+src="([^"]+\.js)(?:\?[^"]*)?"[^>]*>/gi)].map((m) => m[1]);

for (const hedef of [...cssBaglantilari, ...jsBaglantilari]) {
  if (hedef.startsWith('http') || hedef.startsWith('data:')) continue;
  if (!existsSync(join(KOK, hedef))) hatalar.push(`Bağlantı hedefi yok: ${hedef}`);
}
if (cssBaglantilari.length === 0) hatalar.push('index.html hiç CSS dosyası yüklemiyor');
if (jsBaglantilari.length === 0) hatalar.push('index.html hiç JS modülü yüklemiyor');

/* ------------------------------------- 3) Fiyatlar yalnız tek dosyada mı */
const FIYAT_DOSYASI = 'js/data/fiyatlar.js';
const taranan = [indexYolu, ...gez(join(KOK, 'css'), ['.css']), ...gez(join(KOK, 'js'), ['.js'])];
const fiyatIzi = /(?:^|[\s>("'=:])\d{1,3}(?:[.,]\d{2})?\s*₺/;

for (const dosya of taranan) {
  const ad = rel(dosya);
  if (ad === FIYAT_DOSYASI) continue;
  const icerik = oku(dosya);
  icerik.split('\n').forEach((satir, i) => {
    // Yorum satırlarındaki örnekler ve CSS ölçü birimleri hariç
    if (/^\s*(\*|\/\/|<!--)/.test(satir)) return;
    if (fiyatIzi.test(satir)) {
      hatalar.push(`${ad}:${i + 1} içinde yazılı fiyat var → ${satir.trim().slice(0, 70)}`);
    }
  });
}

/* ------------------------------------- 4) JS sözdizimi */
for (const dosya of gez(join(KOK, 'js'), ['.js'])) {
  try {
    execFileSync(process.execPath, ['--input-type=module', '--check'], {
      input: oku(dosya),
      stdio: ['pipe', 'pipe', 'pipe'],
    });
  } catch (e) {
    hatalar.push(`${rel(dosya)}: sözdizimi hatası → ${String(e.stderr).split('\n')[0]}`);
  }
}

/* ------------------------------------- 4b) Modül dışa aktarım tutarlılığı
   NEDEN: `js/lib/para.js`'ten bir dışa aktarım silindiğinde (R29'da
   kdvAyristirKurus) sayfa TAMAMEN çöküyordu: "does not provide an export
   named ..." hatası tüm modül grafiğini düşürüyor, konsolda tek satır
   görünüyor ve hiçbir test fiyata bakmadığı için fark edilmiyordu.
   Burada her `import { a, b } from './x.js'` için hedef dosyada
   `export ... a` var mı diye bakılır. */
{
  const dosyalar = gez(join(KOK, 'js'), ['.js']);
  const ihracHaritasi = new Map();
  for (const d of dosyalar) {
    const kod = oku(d);
    const adlar = new Set();
    for (const m of kod.matchAll(/export\s+(?:async\s+)?function\s+([\w$]+)/g)) adlar.add(m[1]);
    for (const m of kod.matchAll(/export\s+(?:const|let|var|class)\s+([\w$]+)/g)) adlar.add(m[1]);
    /* export { a, b as c } */
    for (const m of kod.matchAll(/export\s*\{([^}]+)\}/g)) {
      for (const parca of m[1].split(',')) {
        const ad = parca.trim().split(/\s+as\s+/).pop()?.trim();
        if (ad) adlar.add(ad);
      }
    }
    ihracHaritasi.set(d, adlar);
  }

  for (const d of dosyalar) {
    const kod = oku(d);
    for (const m of kod.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"]/g)) {
      const hedefYol = m[2].startsWith('.')
        ? join(dirname(d), m[2])
        : null;
      if (!hedefYol || !existsSync(hedefYol)) continue;
      const ihraclar = ihracHaritasi.get(hedefYol);
      if (!ihraclar) continue;
      for (const parca of m[1].split(',')) {
        const ad = parca.trim().split(/\s+as\s+/)[0]?.trim();
        if (!ad) continue;
        if (!ihraclar.has(ad)) {
          hatalar.push(
            `${rel(d)}: "${ad}" ${rel(hedefYol)} içinde dışa aktarılmıyor (modül grafiği çöker)`,
          );
        }
      }
    }
  }
}

/* ------------------------------------- 5) Fiyat matrisi özeti */
const fiyatKaynagi = oku(join(KOK, FIYAT_DOSYASI));
const kdv = fiyatKaynagi.match(/KDV_ORANI\s*=\s*([\d.]+)/)?.[1];
const olcuSatirlari = [...fiyatKaynagi.matchAll(/id:\s*'([\w]+)'.*?fiyatlar:\s*\{\s*kraft:\s*([\w.]+),\s*beyaz:\s*([\w.]+),\s*renkli:\s*([\w.]+)\s*\}/g)];

const bicim = (v) => (v === 'null' ? '  —  ' : `${Number(v).toFixed(2).replace('.', ',')} ₺`);
const tablo = olcuSatirlari.map(([, id, k, b, r]) => {
  const [l, w, h] = id.split('x');
  return `  ${`${l}×${w}×${h}`.padEnd(12)} ${bicim(k).padStart(9)} ${bicim(b).padStart(9)} ${bicim(r).padStart(9)}`;
});

/* ------------------------------------------------------------- Rapor */
console.log('web/ denetimi');
console.log(`  index.html            ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB · ${cssBaglantilari.length} CSS · ${jsBaglantilari.length} JS`);
console.log(`  gömülü <style>        ${styleSayisi}`);
console.log(`  satır içi <script>    ${satirIciScript.length}`);
console.log(`  taranan dosya         ${taranan.length} (fiyat taraması)`);

console.log(`\nFiyat matrisi — kaynak: ${FIYAT_DOSYASI}  (KDV %${Number(kdv) * 100})`);
console.log(`  ${'ölçü'.padEnd(12)} ${'Kraft'.padStart(9)} ${'Beyaz'.padStart(9)} ${'Renkli'.padStart(9)}`);
console.log(tablo.join('\n'));
console.log(`  ${olcuSatirlari.length} ölçü · "—" = o varyant üretilmiyor`);

if (uyarilar.length) {
  console.log('\nUyarılar:');
  uyarilar.forEach((u) => console.log(`  ! ${u}`));
}
if (hatalar.length) {
  console.log('\nHatalar:');
  hatalar.forEach((h) => console.log(`  ✖ ${h}`));
  console.log(`\n${hatalar.length} hata, ${uyarilar.length} uyarı`);
  process.exit(1);
}
console.log(`\n✔ Temiz — 0 hata, ${uyarilar.length} uyarı`);
