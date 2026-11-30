#!/usr/bin/env node
/**
 * ============================================================================
 *  build-index.mjs — web/index.html üretimi
 * ============================================================================
 *  KAYNAK : _referans/bta-fiyat-paneli-v33.html  (tasarımın tek orijinali, dokunulmaz)
 *  ÇIKTI  : index.html
 *
 *  Yaptığı iş:
 *   1. Kaynaktaki 23 <style> ve 6 <script> bloğunu çıkarır (artık ayrı dosyalarda),
 *   2. Katalog kartlarındaki fiyat metinlerini boşaltır (fiyatlar JS'ten gelir),
 *   3. Ölçü etiketlerine `data-olcu-etiket` kancası ekler,
 *   4. <head>'e CSS <link> sırasını, gövde sonuna JS modül sırasını yazar.
 *
 *  Kullanım: node web/scripts/build-index.mjs
 *  Not: CSS ve JS dosyaları bu betiğin çıktısı değildir; onlar elle düzenlenen
 *       gerçek kaynaklardır. Bu betik yalnız HTML kabuğunu birleştirir.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const KAYNAK = new URL('../_referans/bta-fiyat-paneli-v33.html', import.meta.url);
const CIKTI = new URL('../index.html', import.meta.url);

if (!existsSync(KAYNAK)) {
  console.error('Kaynak bulunamadı: _referans/bta-fiyat-paneli-v33.html');
  process.exit(2);
}

/* ---------------------------------------------------------------- CSS sırası
   Referans sırası korunur (tailwind → base → tokens → components → core → bridge → page).
   Katman tanımı tokens.css içindedir. */
const CSS = [
  ['css/tailwind.css', 'Tailwind v4 derlenmiş çıktı — elle düzenlenmez'],
  ['css/base.css', 'Gövde temeli, safe-area, kaydırma yardımcıları'],
  ['css/tokens.css', 'Tasarım tokenları + reset + tipografi (TEK KAYNAK)'],
  ['css/components.css', 'Buton, rozet, ikon, yasal pencere'],
  ['css/core.css', 'Header, çekmece, alt menü, footer'],
  ['css/bridge.css', 'Tailwind renk değişkenleri → marka token köprüsü'],
  ['css/pages/fiyat-paneli.css', 'Sayfaya özel katman (V19→V33 revizyonları)'],
];

/* ----------------------------------------------------------------- JS sırası
   type="module" → tümü defer. Sıra bağımlılık düzenidir. */
const JS = [
  ['js/data/fiyatlar.js', 'FİYAT VERİSİ — tek kaynak'],
  ['js/config/katalog-fiyat.js', 'Katalog kartlarını fiyat verisinden doldurur'],
  ['js/core/header-offset.js', 'Header yüksekliği → --bta-header-offset'],
  ['js/core/kenar-kaydirma.js', 'Yukarı/aşağı kaydırma düğmeleri'],
  ['js/core/whatsapp.js', 'WhatsApp bağlantılarını numarayla eşler'],
  ['js/core/sahiplik-izi.js', 'Kabuk: menü, tema, yasal pencereler, pasif bağlantılar'],
  ['js/ui/icons.js', 'Material Symbols → inline SVG'],
  ['js/main.js', 'Uygulama girişi (konfigüratör)'],
];

/* --------------------------------------------------------------- Dönüşümler */
let ham = readFileSync(KAYNAK, 'utf8');

// 1) Gömülü <style> ve <script> bloklarını kaldır
const blokSayisi = { style: 0, script: 0 };
ham = ham.replace(/[ \t]*<style[^>]*>[\s\S]*?<\/style>\s*/g, () => {
  blokSayisi.style += 1;
  return '';
});
ham = ham.replace(/[ \t]*<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>\s*/g, () => {
  blokSayisi.script += 1;
  return '';
});

// 2) Katalog fiyat metinlerini boşalt (değeri katalog-fiyat.js yazar)
ham = ham.replace(
  /(<span class="font-label-md text-\[\d+px\][^"]*">)\s*[\d.,]+\s*₺\s*(<\/span>)/g,
  '$1$2',
);

// 3) Ölçü etiketlerine kanca
ham = ham.replace(
  '<span class="font-title-md text-[15px] text-primary font-bold leading-tight">',
  '<span data-olcu-etiket class="font-title-md text-[15px] text-primary font-bold leading-tight">',
);

// 4) Kaynaktaki "x" yazım hatasını düzelt (32 × 20 x 32 → 32 × 20 × 32)
ham = ham.replace(/32 × 20 x 32 cm/g, '32 × 20 × 32 cm').replace(/<!-- 6\. 32 x 20 x 32 cm/g, '<!-- 6. 32 × 20 × 32 cm');


// (f) Spekülasyon kuralları — guide: performance/improve-next-page-load-performance
//     Aynı kökendeki bağlantılar, yalnız kullanıcı sinyali (hover / tıklamaya
//     başlama = `moderate`) geldiğinde ÖN YÜKLENİR (prefetch; prerender değil).
//     `eager` seçilmedi: sayfada eşit olasılıklı çok sayıda bağlantı var ve
//     sunucu tarafında gereksiz yük istemiyoruz. Bu site statik HTML olduğu
//     için bayat içerik riski yok.
const SPEKULASYON =
  '<script type="speculationrules">' +
  JSON.stringify({
    tag: 'bta-moderate-prefetch',
    prefetch: [
      {
        where: {
          and: [
            { href_matches: '/*' },
            { not: { href_matches: '/*\\?*' } },
            { not: { selector_matches: 'a[target=_blank]' } },
            { not: { selector_matches: 'a[href^="mailto:"]' } },
            { not: { selector_matches: 'a[href^="tel:"]' } },
            { not: { selector_matches: 'a[href^="https://wa.me"]' } },
          ],
        },
        eagerness: 'moderate',
      },
    ],
  }) +
  '</script>';
if (!ham.includes('type="speculationrules"')) {
  ham = ham.replace('</head>', SPEKULASYON + '\n</head>');
}

// (g) Script önceliği — guide: performance/optimize-script-priority
//     Tüm modüller `defer` (type="module"); kritik olan giriş dosyası
//     main.js'tir. Ona `fetchpriority="high"`, yardımcı katmana `low` verilir;
//     HTML ayrıştırması engellenmez, yalnız indirme sırası önceliklenir.
const ONCELIK = {
  'js/main.js': 'high',
  'js/config/katalog-fiyat.js': 'high',
  'js/core/sahiplik-izi.js': 'high',
  'js/ui/icons.js': 'low',
  'js/core/kenar-kaydirma.js': 'low',
  'js/core/whatsapp.js': 'low',
};

/* ------------------------------------------------------------ Kabuk birleştir */
const cssEtiketleri = CSS.map(
  ([href, not]) => `  <!-- ${not} -->\n  <link rel="stylesheet" href="${href}">`,
).join('\n');

const jsEtiketleri = JS.map(([src, not]) => {
  const oncelik = ONCELIK[src];
  const ek = oncelik ? ` fetchpriority="${oncelik}"` : '';
  return `  <!-- ${not} -->\n  <script type="module" src="${src}"${ek}></script>`;
}).join('\n');

ham = ham.replace('</head>', `\n${cssEtiketleri}\n</head>`);
ham = ham.replace(/<\/body>\s*<\/html>\s*$/, `\n${jsEtiketleri}\n</body>\n</html>\n`);


/* --------------------------------------------------- Erişilebilirlik düzeltmeleri
   Referansın bıraktığı boşluklar; hepsi ölçülebilir ve davranışı değiştirmez. */

// (a) OS metin ölçeği desteği — rem tabanlı ölçekleme için kök font-size'a dokunulmaz
ham = ham.replace(
  '<meta content="mobile_tab" name="shell-type"/>',
  '<meta content="mobile_tab" name="shell-type"/><meta content="scale" name="text-scale"/>',
);

// (b) Dekoratif SVG'ler ekran okuyucudan gizlenir (çizim/ikon); teknik çizim role="img" kalır
ham = ham.replace(
  '<svg class="bta-tech-grid absolute inset-0 w-full h-full pointer-events-none"',
  '<svg aria-hidden="true" class="bta-tech-grid absolute inset-0 w-full h-full pointer-events-none"',
);
ham = ham.replace(
  /<svg class="kenar-kaydirma__ikon"/g,
  '<svg aria-hidden="true" class="kenar-kaydirma__ikon"',
);
ham = ham.replace(
  '<svg class="w-4 h-4 fill-current" viewbox="0 0 24 24"',
  '<svg aria-hidden="true" class="w-4 h-4 fill-current" viewBox="0 0 24 24"',
);
ham = ham.replace(
  '<svg class="w-5 h-5 fill-current" viewbox="0 0 24 24"',
  '<svg aria-hidden="true" class="w-5 h-5 fill-current" viewBox="0 0 24 24"',
);

// (c) Başlık sırası: h1 → h3 atlaması kapatılır (h3 → h2)
ham = ham.replace(
  '<h3 class="font-headline-sm text-[18px] text-primary font-bold">Ölçü &amp; Fiyat Kataloğu',
  '<h2 class="font-headline-sm text-[18px] text-primary font-bold">Ölçü &amp; Fiyat Kataloğu',
);
ham = ham.replace('Ölçü &amp; Fiyat Kataloğu</h3>', 'Ölçü &amp; Fiyat Kataloğu</h2>');

// (d) Yasal pencere görünür başlıkla adlandırılır (aria-label yerine aria-labelledby)
ham = ham.replace(
  '<dialog aria-label="Bilgilendirme" id="bta-legal" tabindex="-1">',
  '<dialog aria-labelledby="bta-legal-title" id="bta-legal" tabindex="-1">',
);




// (i) Yayın meta'sı — SEO + paylaşım + tarayıcı teması
//     Bunlar olmadan site Google'da açıklamasız, WhatsApp/Facebook'ta
//     kartpostalsız görünür. Değerler tek yerde: PROD_KOK.
/* Adres, dağıtım ortamından gelir:
   • Netlify build sırasında `URL` (asıl alan adı) ve `CONTEXT` (production /
     deploy-preview / branch-deploy) enjekte edilir.
   • `SITE_URL` ile elle ezilebilir.
   • Hiçbiri yoksa (yerel üretim) asıl site adresi kullanılır.
   Netlify'da site kökte yayınlandığı için yol her zaman '/'. */
const ORTAM_URL = process.env.URL || '';
/* KAPSAM KURALI: bu proje YALNIZ https://btambalaj.netlify.app/ adresini
   tanır. Başka bir alan adı (www.btambalaj.com vb.) varsayılan DEĞİL —
   yanlışlıkla oraya canonical/og:url yazılması istenmiyor. */
const VARSAYILAN_KOK = 'https://btambalaj.netlify.app';
const PROD_KOK = (process.env.SITE_URL || ORTAM_URL || VARSAYILAN_KOK).replace(/\/$/, '');
/* Netlify'da site kökte yayınlanıyor (publish = dist/). Alt yol yok. */
const SAYFA_YOLU = '/';
const TAM_ADRES = PROD_KOK + '/';
/* Önizleme dağıtımları (deploy preview / branch) dizine girmemeli. */
const ONIZLEME = !!(process.env.CONTEXT && process.env.CONTEXT !== 'production');
/* GİZLİLİK KURALI (kullanıcı talimatı): bu sayfa arama motorlarında
   GÖRÜNMEMELİ. Bu yüzden noindex VARSAYILAN davranıştır — bir bayrağın
   "unutulmadan kalmasına" bağlı değildir. Dizine açmak isteyen, açıkça
   YAYIN_ACIK=1 vermek zorundadır (yanlışlıkla açılma riski sıfırlanır). */
const YAYIN_ACIK = process.env.YAYIN_ACIK === '1';
const DEMO = process.env.DEMO_NOINDEX === '1' || !YAYIN_ACIK; /* geriye dönük uyum */
const DIZINE_KAPALI = ONIZLEME || DEMO;
const BASLIK = 'Bordo Tasarım Ambalaj | Kraft Çanta Fiyat Listesi';
/* Meta/OG açıklaması — fiyat listesiyle uyumlu:
   • 9 ölçü (data/fiyatlar.js → OLCULER)
   • 3 renk grubu (Kraft, Beyaz, Renkli)
   • birim fiyatlar KDV HARİÇ; sepette ara toplam + KDV + genel toplam gösterilir
   Doğrulanmamış fiyat, stok veya kargo vaadi YAZILMAZ. */
const ACIKLAMA =
  "Baskısız kraft çanta fiyat listesi: 9 standart ölçü, 3 renk grubu, 50'lik adım. " +
  'Birim fiyatlar KDV hariçtir; sepette KDV dahil toplamı görün. Sipariş WhatsApp ile onaylanır.';

/* ── Paylaşım/önizleme etiketleri (EK GÖREV 2)
   Kural: her etiket BİR KEZ. Kaynak HTML'de eski bir og/twitter etiketi
   varsa önce temizlenir (çiftleme olmaz), sonra tek set yazılır.
   • og:title kısa, marka tekrarı yok → "Baskısız Kraft Çanta Ölçüleri"
   • og:description ~80 karakter, doğrulanmamış fiyat/stok/kargo vaadi yok
   • og:image 1200×630, gerçek ürün fotoğrafı + başlık; adı v2 (eski önbellek
     kırılsın diye dosya adı DEĞİŞTİ) */
const OG_BASLIK = 'Baskısız Kraft Çanta Ölçüleri';
const OG_ACIKLAMA =
  "9 standart ölçü, 3 renk grubu. Birim fiyatlar KDV hariç; sepette KDV dahil toplam görünür.";
const OG_GORSEL = 'og-kraft-canta-v2.jpg';

/* Kaynakta kalmış olabilecek eski paylaşım etiketlerini ayıkla. */
ham = ham.replace(/<meta\s+(?:property|name)="(?:og:[a-z:_]+|twitter:[a-z:_]+)"[^>]*>\s*/gi, '');
ham = ham.replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '');

const metaBlok = [
  `<meta name="description" content="${ACIKLAMA}"/>`,
  `<link rel="canonical" href="${TAM_ADRES}"/>`,
  `<meta name="robots" content="${DIZINE_KAPALI ? 'noindex,nofollow,noarchive' : 'index,follow'}"/>`,
  `<meta name="theme-color" content="#7A1526" media="(prefers-color-scheme: light)"/>`,
  `<meta name="theme-color" content="#2B1A1E" media="(prefers-color-scheme: dark)"/>`,
  /* Open Graph */
  `<meta property="og:type" content="website"/>`,
  `<meta property="og:locale" content="tr_TR"/>`,
  `<meta property="og:site_name" content="Bordo Tasarım Ambalaj"/>`,
  `<meta property="og:title" content="${OG_BASLIK}"/>`,
  `<meta property="og:description" content="${OG_ACIKLAMA}"/>`,
  `<meta property="og:url" content="${TAM_ADRES}"/>`,
  `<meta property="og:image" content="${PROD_KOK}/${OG_GORSEL}"/>`,
  `<meta property="og:image:secure_url" content="${PROD_KOK}/${OG_GORSEL}"/>`,
  `<meta property="og:image:type" content="image/jpeg"/>`,
  '<meta property="og:image:width" content="1200"/>',
  '<meta property="og:image:height" content="630"/>',
  '<meta property="og:image:alt" content="Kraft çanta fiyat listesi — Bordo Tasarım Ambalaj"/>',
  /* X / Twitter */
  '<meta name="twitter:card" content="summary_large_image"/>',
  `<meta name="twitter:title" content="${OG_BASLIK}"/>`,
  `<meta name="twitter:description" content="${OG_ACIKLAMA}"/>`,
  `<meta name="twitter:image" content="${PROD_KOK}/${OG_GORSEL}"/>`,
  '<meta name="twitter:image:alt" content="Kraft çanta fiyat listesi — Bordo Tasarım Ambalaj"/>',
  /* Simgeler: veri URI'si yerine dosya (Safari/GitHub önizleyicileri dosya ister) */
  '<link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png"/>',
  '<link rel="apple-touch-icon" href="apple-touch-icon-180.png" sizes="180x180"/>',
].join('');

if (!ham.includes('property="og:image"')) {
  ham = ham.replace('</title>', '</title>' + metaBlok);
}


// (j) Yapısal veri: FAQ + LocalBusiness, sayfadaki GERÇEK içerikten.
//     ⛔ YAPISAL VERİ BLOĞU KALDIRILDI (bilinçli karar).
//  Neden: bu site demo/önizleme yayınıdır ve dizine kapalıdır (noindex).
//  Dizine kapalı bir sayfada Product/AggregateOffer işaretlemesi:
//    (a) hiçbir arama motoru tarafından kullanılmaz,
//    (b) fiyat/stok bilgisini sayfa dışına taşır — fiyatın TEK kaynağı
//        fiyatlar.js kuralını zayıflatır,
//    (c) asıl yayına geçilirse elle güncellenmesi gereken ikinci bir fiyat
//        listesi hâline gelir.
//  Kullanıcı talimatı: "SEO amaçlı yapılandırılmış veri EKLEME".
//  OG/meta etiketleri korunur (paylaşım önizlemesi için gerekli).
//  Asıl yayında Product işaretlemesi istenirse fiyatlar fiyatlar.js'ten
//  okunmalı — burada elle yazılmamalı.

// (h) Dış bağlantı hijyeni + referrer politikası
//     Guide: security/secure-external-subresources
//     • Tüm dış (kök dışı) bağlantılara `rel="noopener noreferrer"` — zaten
//       çoğunda var; eksik olanlar tamamlanır (referrer sızıntısı kapanır).
//     • `<meta name="referrer" content="strict-origin-when-cross-origin">`:
//       aynı kökende tam URL, dışarıda yalnız köken (yol/sorgu sızmaz).
if (!ham.includes('name="referrer"')) {
  ham = ham.replace(
    '<meta content="width=device-width',
    '<meta content="strict-origin-when-cross-origin" name="referrer"/><meta content="width=device-width',
  );
}
// (g2) Giden bağlantı kısıtı — Guide: security/restrict-outbound-connections
//      `Connection-Allowlist` (WICG) henüz hiçbir tarayıcıda yok; eşdeğerini
//      bugün çalışan mekanizmayla kuruyoruz: CSP `connect-src 'self'`.
//      Sekmeden dışarıya fetch/XHR/WebSocket/beacon gidemez → sızan veri
//      kanalı kapanır. Yalnız `connect-src` veriyoruz (kısmi/ılımlı CSP):
//      script/style/görsel kaynaklarını kısıtlamak satır içi stilleri
//      kıracağı için kapsam dışı; `frame-ancestors` meta'da zaten geçersiz.
if (!ham.includes('Content-Security-Policy')) {
  ham = ham.replace(
    '<meta content="strict-origin-when-cross-origin" name="referrer"/>',
    '<meta content="strict-origin-when-cross-origin" name="referrer"/><meta content="connect-src \'self\'" http-equiv="Content-Security-Policy"/>',
  );
}

let relEklenen = 0;
ham = ham.replace(/<a\b([^>]*href="https?:\/\/[^"]+"[^>]*)>/g, (tam, ozellikler) => {
  if (/\brel="/.test(ozellikler)) {
    if (/noopener/.test(ozellikler) && /noreferrer/.test(ozellikler)) return tam;
    relEklenen += 1;
    return tam.replace(/\brel="([^"]*)"/, (_, mevcut) => {
      const set = new Set(mevcut.split(/\s+/).filter(Boolean));
      set.add('noopener');
      set.add('noreferrer');
      return `rel="${[...set].join(' ')}"`;
    });
  }
  relEklenen += 1;
  return `<a${ozellikler} rel="noopener noreferrer">`;
});

// (e) Özel öğe: tema anahtarının durum rozeti <bta-rozet>
//     Görünür metin eklemez (1 px, aria-hidden); yalnız makine-okur durum taşır.
//     Guide: html/prerendering-custom-elements — öğe HTML'de tanımdan önce durur,
//     tarayıcı tanım anında yükseltir; tanımsızken fail-open koruması CSS'te.
const ROZET_ANKRAJ = '<span class="core-drawer__theme-knob"></span></button>';
const ROZET_HTML =
  ROZET_ANKRAJ +
  '<bta-rozet aria-hidden="true" hedef=".core-drawer__theme-toggle"></bta-rozet>';
if (ham.split(ROZET_ANKRAJ).length === 2) {
  ham = ham.replace(ROZET_ANKRAJ, ROZET_HTML);
} else {
  console.warn('  ! bta-rozet ankrajı bulunamadı/çoklu — özel öğe HTML\'e eklenmedi');
}

if (!ham.includes('js/main.js')) {
  console.error('Gövde kapanışı bulunamadı — kaynak dosya beklenen biçimde değil.');
  process.exit(3);
}

writeFileSync(CIKTI, ham, 'utf8');

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
console.log(`index.html üretildi — ${kb(Buffer.byteLength(ham))}`);
console.log(`  kaynaktan çıkarılan: ${blokSayisi.style} <style>, ${blokSayisi.script} <script>`);
console.log(`  eklenen: ${CSS.length} CSS dosyası, ${JS.length} JS modülü`);
console.log(`  dış bağlantı rel'i tamamlanan: ${relEklenen}`);

/* CSP `script-src` için: speculationrules bloğunun sha256 karması.
   Netlify başlıkları (netlify.toml) bu değeri kullanır; blok değişirse
   buradaki çıktı yeni karmayı verir. */
try {
  const { createHash } = await import('node:crypto');
  const m = ham.match(/<script type="speculationrules">([\s\S]*?)<\/script>/);
  if (m) {
    const karma = createHash('sha256').update(m[1], 'utf8').digest('base64');
    console.log(`  CSP script hash: 'sha256-${karma}'`);
  }
} catch { /* karma hesaplanamazsa sessiz geç */ }
