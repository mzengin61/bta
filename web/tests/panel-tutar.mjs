/**
 * tests/panel-tutar.mjs — Konfigüratör panelindeki tutarlar elle hesapla aynı mı?
 * Sepetten AYRI bir yüzey: panel kendi hesabını yapsaydı iki toplam çelişebilirdi.
 * Gerçek tıklamalarla (kart → renk → adet çipi) sınanır.
 */
import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { extname, join } from 'path';
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png'};
const srv=createServer(async(q,r)=>{try{let p=new URL(q.url,'http://x').pathname;if(p==='/')p='/index.html';const t=await readFile(join('/home/user/dist',p));r.writeHead(200,{'content-type':MIME[extname(p)]||'application/octet-stream'});r.end(t);}catch{r.writeHead(404);r.end();}});
await new Promise(r=>srv.listen(8883,r));
let gecen=0,kalan=0;
const ok=(ad,g,b)=>{const c=JSON.stringify(g)===JSON.stringify(b);c?(gecen++,console.log(`✓ ${ad}`)):(kalan++,console.log(`✖ ${ad} — gerçek ${JSON.stringify(g)} · beklenen ${JSON.stringify(b)}`));};

const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1440,height:1000}});
await pg.goto('http://127.0.0.1:8883/',{waitUntil:'networkidle'}); await pg.waitForTimeout(800);

const oku=()=>pg.evaluate(()=>({
  birim:document.getElementById('modalUnitPrice').textContent.trim(),
  ara:document.getElementById('modalNetPrice').textContent.trim(),
  kdv:document.getElementById('modalVatPrice').textContent.trim(),
  genel:document.getElementById('modalTotalPrice').textContent.trim(),
}));

async function senaryo(ad, kart, renk, adetCip, beklenen){
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
  await pg.click(`#boxSizeList .size-card >> nth=${kart}`); await pg.waitForTimeout(500);
  if (renk) { await pg.click(`#colorGrid [data-color="${renk}"]`); await pg.waitForTimeout(250); }
  await pg.click(`#compactQtyRow .qty-chip[data-qty="${adetCip}"]`); await pg.waitForTimeout(400);
  const v = await oku();
  ok(ad, v, beklenen);
  return v;
}

console.log('── Panel tutarları (elle hesaplanmış) ──');
await senaryo('45×15×50 Kraft ×100 → 8,00 / 800,00 / 160,00 / 960,00', 8, 'kraft', 100,
  {birim:'8,00 ₺', ara:'800,00 ₺', kdv:'160,00 ₺', genel:'960,00 ₺'});
await senaryo('18×8×24 Renkli ×50 → 4,70 / 235,00 / 47,00 / 282,00', 0, 'bordo', 50,
  {birim:'4,70 ₺', ara:'235,00 ₺', kdv:'47,00 ₺', genel:'282,00 ₺'});
await senaryo('31×12×41 Beyaz ×250 → 6,10 / 1.525,00 / 305,00 / 1.830,00', 3, 'beyaz', 250,
  {birim:'6,10 ₺', ara:'1.525,00 ₺', kdv:'305,00 ₺', genel:'1.830,00 ₺'});

/* Etiketler: panel ile sepet aynı sözcükleri kullanmalı */
const etiketler = await pg.evaluate(()=>[...document.querySelectorAll('.bta-modal-price-summary .bta-price-row > span:first-child')].map(e=>e.textContent.replace(/\s+/g,' ').trim()));
ok('Etiketler doğru', etiketler, ['Birim fiyat (KDV hariç)','Ara toplam (KDV hariç)','KDV (%20)','Genel toplam KDV dahil']);

await b.close(); srv.close();
console.log(`\n${gecen}/${gecen+kalan} geçti`);
process.exit(kalan===0?0:1);
