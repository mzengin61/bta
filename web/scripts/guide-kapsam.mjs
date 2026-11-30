#!/usr/bin/env node
/**
 * ============================================================================
 *  guide-kapsam.mjs — 214 guide'ın web/ yapısındaki KAPSAM denetimi
 * ============================================================================
 *  Her guide için:
 *    • KONU  : guide'ın konusu (elle yazılmış, docs/GUIDE-KAPSAM.md ile senkron)
 *    • KARAR : uygulandı | kısmi | uygun-değil | planlı
 *    • KANIT : kodda aranan desenler (regex) — eşleşme yoksa "uygulandı" diyemez
 *    • DOSYA : hangi dosyada
 *
 *  Kullanım
 *    node web/scripts/guide-kapsam.mjs                 # tümünü denetle + özet
 *    node web/scripts/guide-kapsam.mjs --grup 1        # 1. grubu (1-5) göster
 *    node web/scripts/guide-kapsam.mjs --json           # makine okunur
 *    node web/scripts/guide-kapsam.mjs --eksik         # yalnız kanıtsız uygulanmışlar
 *
 *  Çıkış kodu: kanıtı eksik "uygulandı" kaydı varsa 1.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const KOK = join(WEB, '..');

/* ------------------------------------------------------------ Guide listesi */
const listeYolu = join(KOK, 'skills/modern-web-guidance/GUIDE-INDEX.md');
const guideYolu = join(WEB, 'docs/GUIDE-KAPSAM.md');

if (!existsSync(listeYolu) || !existsSync(guideYolu)) {
  console.error('Gerekli dosya yok: GUIDE-INDEX.md veya web/docs/GUIDE-KAPSAM.md');
  process.exit(2);
}

/** GUIDE-KAPSAM.md → { n, kat, slug, konu, karar, kanit[], dosyalar[] } */
function kapsamOku() {
  const metin = readFileSync(guideYolu, 'utf8');
  const kayitlar = new Map();
  for (const satir of metin.split('\n')) {
    if (!satir.startsWith('|')) continue;
    const hucre = satir.split('|').map((h) => h.trim());
    // | # | kat | konu | karar | kanıt | dosya |
    if (hucre.length < 7) continue;
    const n = Number(hucre[1]);
    if (!Number.isInteger(n)) continue;
    const slug = hucre[3].replace(/`/g, '');
    const karar = hucre[5];
    const kanitHucre = hucre[6].replace(/`/g, '');
    const dosyaHucre = (hucre[7] ?? '').replace(/`/g, '');
    kayitlar.set(n, {
      n,
      kat: hucre[2],
      slug,
      konu: hucre[4],
      karar,
      kanit: kanitHucre === '—' || kanitHucre === '' ? [] : kanitHucre.split('<br>').map((k) => k.trim()).filter(Boolean),
      dosyalar: dosyaHucre === '—' || dosyaHucre === '' ? [] : dosyaHucre.split(',').map((k) => k.trim()).filter(Boolean),
    });
  }
  return kayitlar;
}

import { readdirSync, statSync } from 'node:fs';

function tumDosyalar(dir, kov = [], onek = '') {
  for (const ad of readdirSync(dir)) {
    const tam = join(dir, ad);
    const rel = onek ? `${onek}/${ad}` : ad;
    if (statSync(tam).isDirectory()) {
      if (ad === 'node_modules' || ad.startsWith('.')) continue;
      tumDosyalar(tam, kov, rel);
    } else if (/\.(js|mjs|css|html)$/.test(ad)) {
      kov.push(rel);
    }
  }
  return kov;
}

const HAVUZ = new Map();
const KENDI = 'scripts/guide-kapsam.mjs'; // kendini kanıt gösteremez
for (const rel of tumDosyalar(WEB)) {
  /* `.mjs` ve `scripts/` de taranır: HTML üreten betikler (build-index.mjs)
     bazı guide'ların tek uygulama yeridir (speculation rules, fetchpriority). */
  if (rel === KENDI) continue;
  HAVUZ.set(rel, readFileSync(join(WEB, rel), 'utf8'));
}

/* Tarayıcı denetimi çıktısı: docs/audit.json (scripts/audit.mjs üretir) */
const AUDIT_YOLU = join(WEB, 'docs/audit.json');
const AUDIT = existsSync(AUDIT_YOLU)
  ? (JSON.parse(readFileSync(AUDIT_YOLU, 'utf8')).audit ?? {})
  : {};

/** Bir deseni havuzda ara. `dosya:` öneki verilirse yalnız o dosyada.
 *  `audit:<ad>` öneki tarayıcı denetimi sonucunu okur. */
function kanitAra(desen) {
  const denetim = desen.match(/^audit:([\w-]+)$/);
  if (denetim) return AUDIT[denetim[1]] === true ? 'docs/audit.json' : null;
  const hedef = desen.match(/^([\w./-]+):\s*(.+)$/);
  let kapsam = [...HAVUZ.entries()];
  let ara = desen;
  if (hedef && HAVUZ.has(hedef[1])) {
    kapsam = [[hedef[1], HAVUZ.get(hedef[1])]];
    ara = hedef[2];
  }
  try {
    const re = new RegExp(ara, 'i');
    for (const [rel, icerik] of kapsam) {
      if (re.test(icerik)) return rel;
    }
  } catch {
    // Desen regex değilse düz metin araması
    for (const [rel, icerik] of kapsam) {
      if (icerik.toLowerCase().includes(ara.toLowerCase())) return rel;
    }
  }
  return null;
}

/* ---------------------------------------------------------------- Rapor */
/* ── SIRA DOĞRULUĞU: tablodaki slug, GUIDE-INDEX'teki n. slug ile aynı olmalı.
   Yanlış numaraya kayıt yazmak "214'ü eksiksiz uyguladım" iddiasını çürütür. */
const indeksSluglari = [];
{
  let k = '';
  for (const satir of readFileSync(listeYolu, 'utf8').split('\n')) {
    const m = satir.match(/^## ([\w-]+) \(\d+\)/);
    if (m) { k = m[1]; continue; }
    const g = satir.match(/^- \*\*.+?\*\* — `(.+?)`/);
    if (g) indeksSluglari.push(g[1].replace(/\.md$/, ''));
  }
}

const hatalar = [];
const kayitlar = kapsamOku();

/* ── BOŞLUK DENETİMİ: 1..N arasında kayıp numara olmamalı.
   Grup 19'da 19 ve 20 numaralı satırlar tablodan düşmüştü; kod vardı ama
   kayıt yoktu ve rapor "95 satır" derken tablo 93 gösteriyordu. Sessiz veri
   kaybını yakalayan denetim. */
{
  const numaralar = [...kayitlar.keys()].sort((a, b) => a - b);
  const enBuyuk = numaralar[numaralar.length - 1] ?? 0;
  const varOlan = new Set(numaralar);
  const eksikNumara = [];
  for (let i = 1; i <= enBuyuk; i += 1) if (!varOlan.has(i)) eksikNumara.push(i);
  if (eksikNumara.length) {
    hatalar.push(`kayıp guide numarası: ${eksikNumara.join(', ')} (1..${enBuyuk} arasında boşluk)`);
  }
  const sirali = numaralar.every((n, i) => i === 0 || n > numaralar[i - 1]);
  if (!sirali) hatalar.push('kayıtlar numara sırasına göre değil veya tekrarlı numara var');
}
for (const [n, k] of kayitlar) {
  const beklenen = indeksSluglari[n - 1];
  if (beklenen && k.slug !== beklenen) {
    hatalar.push(`#${n} sırası yanlış: tabloda "${k.slug}", GUIDE-INDEX'te "${beklenen}"`);
  }
}
const gruplar = new Map();
for (const k of kayitlar.values()) {
  const g = Math.ceil(k.n / 5);
  if (!gruplar.has(g)) gruplar.set(g, []);
  gruplar.get(g).push(k);
}

const arg = process.argv.slice(2);
const grupArg = arg.includes('--grup') ? Number(arg[arg.indexOf('--grup') + 1]) : null;
const yalnizEksik = arg.includes('--eksik');
const json = arg.includes('--json');

const sonuc = [];
for (const k of [...kayitlar.values()].sort((a, b) => a.n - b.n)) {
  const bulunanlar = k.kanit.map((d) => ({ desen: d, dosya: kanitAra(d) }));
  const eksikKanit = bulunanlar.filter((b) => !b.dosya);
  let durum = k.karar;
  if (k.karar.startsWith('uygulandı') && eksikKanit.length > 0) durum = 'KANITSIZ';
  sonuc.push({ ...k, bulunanlar, eksikKanit: eksikKanit.map((e) => e.desen), durum });
}

const eksikler = sonuc.filter((s) => s.durum === 'KANITSIZ');

if (json) {
  console.log(JSON.stringify(sonuc, null, 2));
  process.exit(eksikler.length || hatalar.length ? 1 : 0);
}

const goster = grupArg ? sonuc.filter((s) => Math.ceil(s.n / 5) === grupArg) : sonuc;

for (const s of goster) {
  if (yalnizEksik && s.durum !== 'KANITSIZ') continue;
  const isaret = { 'uygulandı': '✓', 'kısmi': '◐', 'uygun-değil': '·', 'planlı': '○', 'KANITSIZ': '✖' }[s.durum] ?? '?';
  console.log(`${isaret} #${String(s.n).padStart(3)} [${s.kat}] ${s.slug}`);
  console.log(`      konu : ${s.konu}`);
  console.log(`      karar: ${s.durum}`);
  if (s.bulunanlar.length) {
    const ozet = s.bulunanlar.map((b) => (b.dosya ? `✓${b.dosya}` : `✖${b.desen}`)).join('  ');
    console.log(`      kanıt: ${ozet}`);
  }
  if (s.durum === 'KANITSIZ') console.log(`      EKSİK: ${s.eksikKanit.join(' | ')}`);
}

/* --------------------------------------------------------------- Özet */
if (!grupArg) {
  const say = (d) => sonuc.filter((s) => s.durum === d).length;
  console.log('\n──────────────────────────────────────────────');
  console.log(`toplam guide           ${sonuc.length}`);
  console.log(`uygulandı (kanıtlı)    ${say('uygulandı')}`);
  console.log(`kısmi                  ${say('kısmi')}`);
  console.log(`uygun-değil            ${say('uygun-değil')}`);
  console.log(`planlı                 ${say('planlı')}`);
  console.log(`KANITSIZ (hata)        ${say('KANITSIZ')}`);
  console.log(`\ngrup durumu (5'lik parti):`);
  const satirlar = [];
  for (const [g, list] of [...gruplar.entries()].sort((a, b) => a[0] - b[0])) {
    const d = list.map((k) => sonuc.find((s) => s.n === k.n));
    const tam = d.filter((s) => s.durum === 'uygulandı').length;
    const isaret = tam === d.length ? '✓' : tam === 0 ? '·' : '◐';
    satirlar.push(`g${String(g).padStart(2, '0')} ${isaret} ${tam}/${d.length}`);
  }
  for (let i = 0; i < satirlar.length; i += 8) console.log('  ' + satirlar.slice(i, i + 8).join('   '));
  if (hatalar.length) {
  console.log('\nSıra hataları:');
  hatalar.forEach((h) => console.log(`  ✖ ${h}`));
}
console.log(`\n${eksikler.length || hatalar.length ? '✖' : '✔'} ${eksikler.length} kanıtsız · ${hatalar.length} sıra hatası`);
}

process.exit(eksikler.length || hatalar.length ? 1 : 0);
