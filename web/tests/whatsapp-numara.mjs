#!/usr/bin/env node
/**
 * WHATSAPP NUMARA TUTARLILIĞI TESTİ
 *
 * KURAL: numara TEK yerde yazılır → `js/data/iletisim.js`.
 *   • index.html / 404.html içindeki `wa.me/<numara>` linkleri aynı olmalı
 *   • `tel:` linkleri de aynı numarayı göstermeli (TR biçimi: +90…)
 *   • Sabit numara JS'e gömülmemiş olmalı (tek üretici ilkesi)
 *
 * JS'İZ YEDEK: HTML'deki `href` içinde numara KALMALI — JS çalışmazsa
 * WhatsApp linki yine açılmalı. Bu yüzden "href'i boşalt" testi DEĞİL,
 * "href'ler tutarlı olsun" testi yapılır.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const KOK = '/home/user';
const DIST = join(KOK, 'dist');
const KAYNAK = join(KOK, 'web');

let gecen = 0;
const hatalar = [];
const ok = (ad, kosul, kanit = '') => {
  if (kosul) { gecen += 1; console.log(`  ✓ ${ad}${kanit ? ' — ' + kanit : ''}`); }
  else { hatalar.push(ad); console.log(`  ✘ ${ad}${kanit ? ' — ' + kanit : ''}`); }
};

/* ---- 1. Tek kaynak: data/iletisim.js ---- */
const iletisimYolu = join(KAYNAK, 'js/data/iletisim.js');
ok('data/iletisim.js var', existsSync(iletisimYolu));
const iletisim = readFileSync(iletisimYolu, 'utf8');
const m = iletisim.match(/whatsapp:\s*'(\d{10,15})'/);
ok('data/iletisim.js içinde whatsapp numarası tanımlı', !!m, m ? m[1] : 'bulunamadı');
const NUMARA = m ? m[1] : '';
/* Sabit hat: ayrı bir hattır, kendi tanımından okunur */
const sm = iletisim.match(/sabit:\s*'([^']+)'/);
const SABIT = sm ? sm[1].replace(/[\s()-]/g, '') : '';
const SABIT_TEL = SABIT ? `+90${SABIT.replace(/^0/, '')}` : '';
ok('numara ülke kodlu (90…) ve rakam-only', /^90\d{10}$/.test(NUMARA), NUMARA);
const TEL = `+${NUMARA}`;
ok('sabit hat tanımlı (0850…)', /^0850\d{7}$/.test(SABIT), SABIT);

/* ---- 2. HTML dosyaları (kaynak + derlenmiş) ---- */
const hedefler = [
  ['web/index.html', join(KAYNAK, 'index.html')],
  ['dist/index.html', join(DIST, 'index.html')],
  ['dist/404.html', join(DIST, '404.html')],
];

for (const [ad, yol] of hedefler) {
  if (!existsSync(yol)) { ok(`${ad} var`, false); continue; }
  const s = readFileSync(yol, 'utf8');

  /* wa.me/<numara> — sorgu parametresi olabilir */
  const waNumaralar = [...s.matchAll(/wa\.me\/(\d{10,15})/g)].map((x) => x[1]);
  const waFarkli = [...new Set(waNumaralar)].filter((n) => n !== NUMARA);
  ok(`${ad}: wa.me numaraları data/iletisim.js ile aynı`,
     waNumaralar.length > 0 && waFarkli.length === 0,
     `${waNumaralar.length} link${waFarkli.length ? ' · FARKLI: ' + waFarkli.join(',') : ''}`);

  /* tel:<numara> — SAYFA İKİ AYRI HAT GÖSTERİR (bilinçli):
       "Cep"       → ILETISIM.whatsapp (WhatsApp numarasıyla aynı)
       "Sabit hat" → ILETISIM.sabit
     Test, her tel: linkinin bu İKİ numaradan biri olduğunu doğrular;
     ikisinin de data/iletisim.js'te tanımlı olması yeterlidir. */
  const telNumaralar = [...s.matchAll(/href="tel:([^"]+)"/g)]
    .map((x) => x[1].replace(/[\s()-]/g, ''));
  const IZINLI = new Set([TEL, SABIT_TEL]);
  const telFarkli = [...new Set(telNumaralar)].filter((n) => !IZINLI.has(n));
  ok(`${ad}: tel: numaraları data/iletisim.js ile aynı (cep veya sabit)`,
     telFarkli.length === 0,
     `${telNumaralar.length} link (${[...new Set(telNumaralar)].join(', ')})${telFarkli.length ? ' · İZİNSİZ: ' + telFarkli.join(',') : ''}`);
  /* Cep hattı = WhatsApp numarası (aynı hat). tel: linki yoksa atlanır. */
  if (telNumaralar.length) {
    ok(`${ad}: cep tel: linki WhatsApp numarasıyla aynı`,
       telNumaralar.includes(TEL), TEL);
  } else {
    ok(`${ad}: tel: linki yok (yalnız WhatsApp) — kontrol atlandı`, true, '0 link');
  }
}

/* ---- 3. Sabit numara JS'e gömülü mü (tek üretici ilkesi) ---- */
import { readdirSync, statSync } from 'node:fs';
import { extname } from 'node:path';
function gez(dir, sonuc = []) {
  for (const a of readdirSync(dir)) {
    const t = join(dir, a);
    if (statSync(t).isDirectory()) gez(t, sonuc);
    else if (extname(a) === '.js') sonuc.push(t);
  }
  return sonuc;
}
for (const [etiket, kok] of [['web/js', join(KAYNAK, 'js')], ['dist/js', join(DIST, 'js')]]) {
  const sabit = gez(kok).filter((d) => readFileSync(d, 'utf8').includes(NUMARA));
  ok(`${etiket}: numara yalnız data/iletisim.js'te`,
     sabit.length === 1 && sabit[0].endsWith('data/iletisim.js'),
     sabit.map((d) => d.split('/').pop()).join(', '));
}

/* ---- 4. JS'siz yedek: href'te numara duruyor mu ---- */
const distHtml = readFileSync(join(DIST, 'index.html'), 'utf8');
const waLinkler = [...distHtml.matchAll(/<a[^>]*href="https:\/\/wa\.me\/[^"]*"[^>]*>/g)];
ok("JS'siz yedek: wa.me linkleri href'te gerçek numara taşıyor",
   waLinkler.length > 0 && waLinkler.every((l) => l[0].includes(NUMARA)),
   `${waLinkler.length} link`);
const waLinkBos = waLinkler.filter((l) => /href="https:\/\/wa\.me\/?"/.test(l[0]));
ok("JS'siz yedek: hiçbir wa.me href'i numarasız değil", waLinkBos.length === 0);

console.log(`\n  ${gecen}/${gecen + hatalar.length} geçti`);
if (hatalar.length) { console.log('  HATALAR:'); hatalar.forEach((h) => console.log('   ✘', h)); process.exit(1); }
