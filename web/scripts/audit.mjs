#!/usr/bin/env node
/**
 * ============================================================================
 *  audit.mjs — tarayıcı tabanlı erişilebilirlik/hizalama denetimi
 * ============================================================================
 *  Statik denetim (check-web.mjs) kodun varlığını ölçer; bu betik ise
 *  GERÇEK tarayıcıda ölçer: erişilebilirlik ağacı, hedef boyutları,
 *  başlık sırası, canlı bölgeler, üretilmiş içerik, yatay taşma.
 *
 *  Çıktı: web/docs/audit.json  (guide-kapsam.mjs `audit:<ad>` kanıtlarını
 *  buradan okur). Konsola insan okunur özet yazar.
 *
 *  Gereksinim: playwright (yerel kurulum yoksa npm i -D playwright).
 *  Kullanım: node web/scripts/audit.mjs [--url http://127.0.0.1:8099/index.html]
 * ============================================================================
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv.slice(2);
const VERILEN_URL = arg.includes('--url') ? arg[arg.indexOf('--url') + 1] : null;

/* ── Gömülü statik sunucu ────────────────────────────────────────────────
   Denetim kendi sunucusunu port 0'da açar; elle `http.server` başlatmak
   gerekmez (turlar arası süreçler öldüğü için o yol güvenilmezdi). */
const TUR = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
};

function sunucuAc(kok) {
  const sunucu = createServer(async (istek, yanit) => {
    const yol = decodeURIComponent(new URL(istek.url, 'http://x').pathname);
    let dosya = join(kok, normalize(yol === '/' ? '/index.html' : yol));
    if (!dosya.startsWith(kok)) { yanit.writeHead(403).end(); return; }
    try {
      const bilgi = await stat(dosya);
      if (bilgi.isDirectory()) dosya = join(dosya, 'index.html');
      yanit.writeHead(200, {
        'content-type': TUR[extname(dosya)] ?? 'application/octet-stream',
        'cache-control': 'no-store',
      }).end(await readFile(dosya));
    } catch {
      yanit.writeHead(404).end('bulunamadı');
    }
  });
  return new Promise((coz) => sunucu.listen(0, '127.0.0.1', () => coz(sunucu)));
}

const gomulu = VERILEN_URL ? null : await sunucuAc(WEB);
const URL_ = VERILEN_URL ?? `http://127.0.0.1:${gomulu.address().port}/index.html`;

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  try {
    ({ chromium } = await import('/tmp/pw/node_modules/playwright/index.mjs'));
  } catch {
    console.log('! playwright bulunamadı — audit atlandı (npm i -D playwright).');
    process.exit(0);
  }
}

const tarayici = await chromium.launch();
const sayfa = await tarayici.newPage({ viewport: { width: 390, height: 844 } });
await sayfa.goto(`${URL_}?audit=${Date.now()}`, { waitUntil: 'networkidle' });
await sayfa.waitForTimeout(600);

const sonuc = await sayfa.evaluate(() => {
  const gorunur = (e) => {
    const b = e.getBoundingClientRect();
    return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden';
  };

  /* ---- 1. Atlama bağlantısı ---- */
  const skip = document.querySelector('a.core-skip, a[href^="#"][class*="skip"]');
  const skipHedef = skip ? document.querySelector(skip.getAttribute('href')) : null;

  /* ---- 2. Landmark'lar ve adları ---- */
  const navlar = [...document.querySelectorAll('nav')].map((n) => ({
    ad: n.getAttribute('aria-label') || n.getAttribute('aria-labelledby') || null,
  }));

  /* ---- 3. Başlık sırası ---- */
  const basliklar = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]
    .filter(gorunur)
    .map((h) => ({ seviye: Number(h.tagName[1]), metin: h.textContent.trim().slice(0, 40) }));
  const atlamalar = [];
  for (let i = 1; i < basliklar.length; i += 1) {
    if (basliklar[i].seviye - basliklar[i - 1].seviye > 1) {
      atlamalar.push(`${basliklar[i - 1].seviye}→${basliklar[i].seviye} @ ${basliklar[i].metin}`);
    }
  }

  /* ---- 4. Hedef boyutu (2.5.8) ---- */
  const kucukHedefler = [];
  document.querySelectorAll('button, [role="button"], a[href], select, summary, input').forEach((e) => {
    if (!gorunur(e)) return;
    if (e.tagName === 'A' && getComputedStyle(e).display === 'inline') return; // satır içi metin bağlantısı
    const b = e.getBoundingClientRect();
    if (b.width < 24 || b.height < 24) {
      kucukHedefler.push({ ad: (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30), w: Math.round(b.width), h: Math.round(b.height) });
    }
  });

  /* ---- 5. Adı olmayan etkileşimliler ---- */
  const adsiz = [];
  document.querySelectorAll('button, a[href], [role="button"]').forEach((e) => {
    if (!gorunur(e)) return;
    const ad = (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.textContent || '').trim();
    if (!ad) adsiz.push(e.id || e.tagName);
  });

  /* ---- 6. Canlı bölgeler ---- */
  const canli = [...document.querySelectorAll('[aria-live], [role="status"], [role="alert"]')].map((e) => ({
    role: e.getAttribute('role') || `aria-live=${e.getAttribute('aria-live')}`,
    gizli: e.classList.contains('visually-hidden'),
    atomik: e.getAttribute('aria-atomic'),
  }));

  /* ---- 7. Üretilmiş içerik (::before/::after content) ---- */
  const uretilmis = [];
  document.querySelectorAll('*').forEach((e) => {
    for (const sahte of ['::before', '::after']) {
      const c = getComputedStyle(e, sahte).content;
      if (c && c !== 'none' && c !== 'normal' && c !== '""') {
        uretilmis.push({ secici: `${e.tagName.toLowerCase()}.${(e.className || '').toString().split(' ')[0]}`, sahte, icerik: c.slice(0, 40) });
      }
    }
  });

  /* ---- 8. Dekoratif SVG'ler ---- */
  const svgs = [...document.querySelectorAll('svg')];
  const svgDurum = {
    toplam: svgs.length,
    gizli: svgs.filter((s) => s.getAttribute('aria-hidden') === 'true').length,
    adli: svgs.filter((s) => s.getAttribute('role') === 'img' || s.querySelector('title')).length,
    adsizAcik: svgs.filter((s) => s.getAttribute('aria-hidden') !== 'true' && s.getAttribute('role') !== 'img' && !s.querySelector('title')).length,
  };

  /* ---- 9. Yatay taşma / yeniden akış ---- */
  const yatayTasma = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  const tasanlar = yatayTasma
    ? [...document.querySelectorAll('body *')]
        .filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
        .slice(0, 5)
        .map((e) => `${e.tagName.toLowerCase()}.${(e.className || '').toString().split(' ')[0]}`)
    : [];

  /* ---- 10. Form alanları (guide #2 için) ---- */
  const formalar = document.querySelectorAll('form').length;
  const etiketsizAlan = [...document.querySelectorAll('input, select, textarea')].filter(
    (e) => !e.labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby'),
  ).length;

  return {
    skipLink: { var_mi: Boolean(skip), hedef_var: Boolean(skipHedef), hedef_id: skip?.getAttribute('href') ?? null },
    navlar,
    basliklar: { sayi: basliklar.length, atlamalar },
    hedefBoyutu: { uygun: kucukHedefler.length === 0, kucukler: kucukHedefler },
    adsizDenetimler: adsiz,
    canliBolgeler: canli,
    uretilmisIcerik: { sayi: uretilmis.length, ornekler: uretilmis.slice(0, 6) },
    svg: svgDurum,
    reflow: { yatayTasma, tasanlar },
    form: { sayi: formalar, etiketsizAlan },
    htmlLang: document.documentElement.lang,
    textScaleMeta: Boolean(document.querySelector('meta[name="text-scale"]')),
    yapayZekaVar: 'LanguageDetector' in window || 'Translator' in window || 'LanguageModel' in window,
  };
});

await tarayici.close();

/* --------------------------------------------------------- Türetilmiş kanıtlar
   guide-kapsam.mjs `audit:<ad>` desenlerini bu değerlerle eşler. */
sonuc.audit = {
  'skip-link': sonuc.skipLink.var_mi && sonuc.skipLink.hedef_var,
  'landmark-adi': sonuc.navlar.length > 0 && sonuc.navlar.every((n) => n.ad),
  'baslik-sirasi': sonuc.basliklar.atlamalar.length === 0,
  'hedef-boyutu': sonuc.hedefBoyutu.uygun,
  'erisilebilir-ad': sonuc.adsizDenetimler.length === 0,
  'canli-bolge': sonuc.canliBolgeler.length > 0 && sonuc.canliBolgeler.length <= 3,
  'generated-content': sonuc.uretilmisIcerik.sayi === 0,
  'svg-semantik': sonuc.svg.adsizAcik === 0,
  'reflow': !sonuc.reflow.yatayTasma,
  'text-scale': sonuc.textScaleMeta,
  'form-yok': sonuc.form.sayi === 0,
  'no-ai': !sonuc.yapayZekaVar,
};

writeFileSync(join(WEB, 'docs/audit.json'), JSON.stringify(sonuc, null, 2), 'utf8');

/* ------------------------------------------------------------------- Rapor */
const t = (k) => (sonuc.audit[k] ? '✓' : '✖');
console.log('audit — ' + URL_);
console.log(`  ${t('skip-link')} atlama bağlantısı      ${sonuc.skipLink.hedef_id ?? '—'}`);
console.log(`  ${t('landmark-adi')} nav adları            ${sonuc.navlar.length} nav`);
console.log(`  ${t('baslik-sirasi')} başlık sırası         ${sonuc.basliklar.sayi} başlık${sonuc.basliklar.atlamalar.length ? ' · atlama: ' + sonuc.basliklar.atlamalar.join(', ') : ''}`);
console.log(`  ${t('hedef-boyutu')} hedef boyutu          ${sonuc.hedefBoyutu.kucukler.length} küçük hedef`);
console.log(`  ${t('erisilebilir-ad')} erişilebilir ad       ${sonuc.adsizDenetimler.length} adsız`);
console.log(`  ${t('canli-bolge')} canlı bölge           ${sonuc.canliBolgeler.length} bölge`);
console.log(`  ${t('generated-content')} üretilmiş içerik      ${sonuc.uretilmisIcerik.sayi} ::before/::after content`);
console.log(`  ${t('svg-semantik')} SVG semantiği         ${sonuc.svg.toplam} svg · ${sonuc.svg.gizli} gizli · ${sonuc.svg.adli} adlı · ${sonuc.svg.adsizAcik} adsız`);
console.log(`  ${t('reflow')} yatay taşma           ${sonuc.reflow.yatayTasma ? sonuc.reflow.tasanlar.join(', ') : 'yok'}`);
console.log(`  ${t('text-scale')} text-scale meta       ${sonuc.textScaleMeta ? 'var' : 'yok'}`);
console.log(`\n  docs/audit.json yazıldı`);

if (gomulu) await new Promise((c) => gomulu.close(c));
