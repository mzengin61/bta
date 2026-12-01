/**
 * tests/whatsapp-bicim.mjs — Mesaj biçimi kuralları (EK GÖREV 2)
 * Kural: yalnız **kalın** ve _italik_; çizgi dizisi, tablo, boşluk hizalama,
 * kod bloğu, emoji YOK; kalemler arası TEK boş satır; \n satır sonu;
 * tüm metin tek encodeURIComponent (elle %20 yok).
 */
import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { extname, join } from 'path';
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png'};
const srv=createServer(async(q,r)=>{try{let p=new URL(q.url,'http://x').pathname;if(p==='/')p='/index.html';const t=await readFile(join('/home/user/dist',p));r.writeHead(200,{'content-type':MIME[extname(p)]||'application/octet-stream'});r.end(t);}catch{r.writeHead(404);r.end();}});
await new Promise(r=>srv.listen(8894,r));
let gecen=0,kalan=0;
const ok=(ad,kosul,ek='')=>{kosul?(gecen++,console.log(`✓ ${ad}${ek?` — ${ek}`:''}`)):(kalan++,console.log(`✖ ${ad}${ek?` — ${ek}`:''}`));};

const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1440,height:1000}});
const hatalar=[]; pg.on('pageerror',e=>hatalar.push(String(e)));
await pg.goto('http://127.0.0.1:8894/',{waitUntil:'networkidle'}); await pg.waitForTimeout(900);

/* 1) İlk yüklemede üç tür bağlantı da metinli olmalı */
const ilk = await pg.evaluate(()=>[...document.querySelectorAll('a[href^="https://wa.me"]')].map(a=>({
  tür: a.dataset.wa!==undefined?'genel':a.dataset.waUrun!==undefined?'ürün':'sepet',
  href: a.getAttribute('href'),
  metin: decodeURIComponent((a.getAttribute('href').split('text=')[1]||'')),
  numara: (a.getAttribute('href').match(/wa\.me\/(\d+)/)||[])[1],
})));
const turler = new Set(ilk.map(x=>x.tür));
ok('1. Üç mesaj türü de sayfada', turler.size===3, [...turler].join(', '));
ok('2. Hiçbir bağlantı mesajsız değil', ilk.every(x=>x.metin.length>20), ilk.map(x=>`${x.tür}:${x.metin.length}`).join(' '));
ok('3. Tek numara', new Set(ilk.map(x=>x.numara)).size===1, [...new Set(ilk.map(x=>x.numara))].join(','));

/* 2) Biçim kuralları — tüm metinlerde */
const hepsi = ilk.map(x=>x.metin);
const kurallar = {
  'emoji': /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2190}-\u{21FF}]/u,
  'çizgi dizisi': /[─-╿]{2,}|-{3,}|={3,}/,
  'tablo (|)': /\|/,
  'kod bloğu': /```/,
  'boşlukla hizalama (2+ boşluk)': / {2,}/,
  '\\r': /\r/,
};
for (const [ad, re] of Object.entries(kurallar)) {
  const ihlal = hepsi.filter(m=>re.test(m)).length;
  ok(`4. ${ad} yok`, ihlal===0, `${ihlal} metin`);
}
const bicim = new Set();
for (const m of hepsi) for (const x of m.matchAll(/([*_~`])/g)) bicim.add(x[1]);
ok('5. Yalnız * ve _ kullanılıyor', [...bicim].every(c=>c==='*'||c==='_'), [...bicim].join(' '));

/* 3) TEK encodeURIComponent — GİDİŞ-DÖNÜŞ kanıtı.
   Not: "%25 aranması" yanlış testtir; mesajdaki "(KDV (%20)" metninin
   "%" işareti de doğru şekilde %25 olur. Gerçek kanıt: kodlanmış parçayı
   bir kez çözüp yeniden kodlamak AYNI dizeyi vermeli (idempotent). */
ok(
  '6. Kodlama tek geçişli (round-trip aynı)',
  ilk.every((x) => {
    const ham = x.href.split('text=')[1] || '';
    try { return encodeURIComponent(decodeURIComponent(ham)) === ham; } catch { return false; }
  }),
);
ok('7. Boşluklar %20 olarak kodlanmış', ilk.every(x=>/%20/.test(x.href)));
ok(
  '7b. Metinde elle %20 yazılmamış (boşluk → encode)',
  ilk.every((x) => {
    const cozulen = x.metin;
    /* Metnin kendisinde "%20" yalnız "KDV (%20)" etiketinde geçebilir. */
    return !/%20/.test(cozulen.replace('KDV (%20)', ''));
  }),
);

/* 4) Sepet: 3 kalem → yapı denetimi */
for (const [k,a] of [[8,100],[0,50],[3,250]]) {
  await pg.evaluate(()=>document.getElementById('orderModalBackdrop')?.classList.add('hidden'));
  await pg.click(`#boxSizeList .size-card >> nth=${k}`,{force:true}); await pg.waitForTimeout(350);
  await pg.evaluate(x=>window.__bta.durum.adetAyarla(x),a); await pg.waitForTimeout(150);
  await pg.click('#modalAddToCartBtn'); await pg.waitForTimeout(400);
}
await pg.click('#topCartIconBtn'); await pg.waitForTimeout(700);
const sepet = await pg.evaluate(()=>decodeURIComponent(document.querySelector('[data-cart-order]').getAttribute('href').split('text=')[1]));
const satirlar = sepet.split('\n');
ok('8. Kalemler arası tam bir boş satır', /₺\n\n2\. \*\*/.test(sepet) && /₺\n\n3\. \*\*/.test(sepet));
ok('9. Başlık sırası: marka → boş → italik başlık', satirlar[0]==='**BORDO TASARIM AMBALAJ**' && satirlar[1]==='' && satirlar[2]==='_Sipariş Talebi_');
ok('10. Kalem satırı biçimi', /\n\d+ adet × [\d.,]+ ₺ = [\d.,]+ ₺/.test(sepet));
ok('11. Toplam satırları sırayla', /Toplam: \d+ kalem, [\d.]+ adet\nAra toplam \(KDV hariç\): .+\nKDV \(%20\): .+\n\*\*Genel toplam: .+\*\*\nKargo ücreti alıcıya aittir\./.test(sepet));
ok('12. Bilgilerim en sonda', /\*\*Bilgilerim\*\*\nAd \/ Firma:\nİl \/ İlçe:$/.test(sepet));
ok('13. KDV matematiksel olarak doğru', (()=>{
  const ara = Number((sepet.match(/Ara toplam \(KDV hariç\): ([\d.]+,\d{2})/)||[])[1].replace(/\./g,'').replace(',','.'));
  const kdv = Number((sepet.match(/KDV \(%20\): ([\d.]+,\d{2})/)||[])[1].replace(/\./g,'').replace(',','.'));
  const gen = Number((sepet.match(/Genel toplam: ([\d.]+,\d{2})/)||[])[1].replace(/\./g,'').replace(',','.'));
  return Math.abs(kdv - ara*0.2) < 0.005 && Math.abs(gen - (ara+kdv)) < 0.005;
})());

/* 5) Kullanıcı verisi biçimi bozmasın */
const kacis = await pg.evaluate(async()=>{
  const m = await import('/js/lib/mesaj.js');
  return m.bicimKacir('A_b*c~d`e');
});
ok('14. Biçim karakterleri kaçırılıyor', kacis==='A\\_b\\*c\\~d\\`e', kacis);

/* 6) Fiyatsız model: başlık "Teklif Talebi", tutar yok */
const teklif = await pg.evaluate(async()=>{
  const m = await import('/js/lib/mesaj.js');
  return m.siparisMesaji({kalemler:[{l:45,w:15,h:50,renkId:'kraft',birimKurus:800,adet:100}], model:'teklif'});
});
ok('15. Teklif modeli başlığı', teklif.includes('_Teklif Talebi_'));
ok('16. Teklif modelinde tutar/KDV yok', !/₺/.test(teklif) && !/KDV/.test(teklif));

ok('17. Konsol hatası yok', hatalar.length===0, hatalar.join(' '));
await b.close(); srv.close();
console.log(`\n${gecen}/${gecen+kalan} geçti`);
process.exit(kalan===0?0:1);
