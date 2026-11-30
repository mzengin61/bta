#!/usr/bin/env node
/**
 * preflight.mjs — `npm run check` öncesi ortam kontrolü.
 * Amaç: ajanın "eslint: not found" gibi anlamsız hata alması yerine NE YAPACAĞINI görmesi.
 *
 * Kontroller: node sürümü, bağımlılıklar (node_modules), lockfile, git deposu, yazma izni.
 * Çıkış: 0 = devam edilebilir, 1 = eksik var (check duracak), 2 = kritik (node sürümü).
 */
import { existsSync, readFileSync, accessSync, constants } from 'node:fs';
import { join } from 'node:path';

const minor = Number(process.versions.node.split('.')[0]);
const problems = [];
const hints = [];

if (minor < 20) {
  console.error(`Node ${process.versions.node} — proje Node ≥ 20 ister. \`.nvmrc\` 22 LTS önerir: \`nvm use\``);
  process.exit(2);
}

const hasPkg = existsSync('package.json');
const pkg = hasPkg ? JSON.parse(readFileSync('package.json', 'utf8')) : {};
const needsVite = Boolean(pkg.scripts && pkg.scripts.build);
if (needsVite && !existsSync('node_modules')) {
  problems.push('node_modules yok — `npm install` çalıştırılmamış.');
  hints.push('Bağımlılıksız denetimler şimdi de çalışır: `npm run check:offline`');
  hints.push('Guide araması bağımlılıksız çalışır: `npm run guide search "<konu>"`');
}
if (!existsSync('package-lock.json') && existsSync('node_modules')) {
  problems.push('package-lock.json yok — `npm install` ile üretip commit et (tekrarlanabilir kurulum).');
}
try {
  accessSync('.', constants.W_OK);
} catch {
  problems.push('Çalışma dizini salt-okunur — derleme/çıktı yazılamaz.');
}
if (!existsSync('.git')) hints.push('Git deposu yok: tazelik kontrolleri (son commit) devre dışı.');
if (!existsSync('.env') && existsSync('.env.example')) hints.push('.env yok — gerekliyse `.env.example` dosyasını kopyala.');

if (problems.length) {
  console.error('Preflight: `npm run check` başlatılamadı\n');
  for (const p of problems) console.error(`  ✗ ${p}`);
  if (hints.length) {
    console.error('\nŞimdi yapılabilecekler:');
    for (const h of hints) console.error(`  → ${h}`);
  }
  process.exit(1);
}
if (hints.length && !process.env.CI) {
  for (const h of hints) console.log(`preflight notu: ${h}`);
}
console.log(`preflight OK (Node ${process.versions.node})`);
