/**
 * js/lib/mesaj.js — WhatsApp sipariş metni (saf fonksiyon, DOM yok)
 * Sepet boşsa aktif konfigürasyon, doluysa tüm kalemler özetlenir.
 */
import { kdvDahildenAyristir, paraBicimle } from './para.js';
import { renkBul } from '../data/renkler.js';

const NUMARA_EMOJI = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

const BASLIK = 'Merhaba, Bordo Tasarım Ambalaj web siteniz üzerinden sipariş vermek istiyorum.';
const KAPANIS =
  '📍 Teslimat ve Fatura Bilgileri:\nİsim / Firma: \nTeslimat Adresi: \nVergi No / T.C.: \n\n' +
  'Siparişi onaylamak ve kargo/termin bilgisi almak istiyorum. Teşekkürler!';

function satirMetni(sira, { l, w, h, renkId, birimFiyat, adet }) {
  const numara = NUMARA_EMOJI[sira] ?? `${sira + 1}.`;
  /* Sayfadaki sepet paneliyle aynı hesap: birim fiyat KDV DAHİL,
     satır tutarı da KDV dahil. Kuruş hassasiyeti için satirTutari(). */
  const tutar = Math.round(birimFiyat * adet * 100) / 100;
  return (
    `${numara} ${l} × ${w} × ${h} cm - ${renkBul(renkId).ad}\n` +
    `   Adet: ${adet} Adet | Birim (KDV Dahil): ${paraBicimle(birimFiyat)} | Tutar: ${paraBicimle(tutar)}`
  );
}

/**
 * @param {{kalemler: {l:number,w:number,h:number,renkId:string,birimFiyat:number,adet:number}[],
 *          aktif: {l:number,w:number,h:number,renkId:string,birimFiyat:number,adet:number}}} girdi
 * @returns {string}
 */
export function siparisMesaji({ kalemler, aktif }) {
  const dolu = Array.isArray(kalemler) && kalemler.length > 0;
  const satirlar = dolu ? kalemler : [aktif];

  const govde = satirlar.map((k, i) => satirMetni(i, k)).join('\n');
  const adet = satirlar.reduce((t, k) => t + k.adet, 0);
  /* Yuvarlama tek yerde: satır tutarlarının toplamı ile genel toplam
     kuruş farkı vermesin (kayan nokta). */
  const net = Math.round(satirlar.reduce((t, k) => t + k.birimFiyat * k.adet, 0) * 100) / 100;
  /* TEK KAYNAK: sepet satırlarının birim fiyatı KDV DAHİL tutardır.
     Panelde gösterilen matrah ve KDV de aynı tutardan ayrıştırılır.
     Böylece kart fiyatı × adet = panel toplamı = WhatsApp toplamı olur. */
  const { net: araToplam, kdv, toplam } = kdvDahildenAyristir(net);

  return (
    `${BASLIK}\n\n` +
    `🛍️ SİPARİŞ ÖZETİ:\n` +
    `───────────────────────\n` +
    `${govde.trim()}\n` +
    `───────────────────────\n` +
    `📦 Toplam Kalem: ${satirlar.length} Farklı Ölçü\n` +
    `📊 Toplam Adet: ${adet} Adet\n` +
    `💰 ARA TOPLAM (KDV Hariç): ${paraBicimle(araToplam)}\n` +
    `KDV (%20): ${paraBicimle(kdv)}\n` +
    `💵 GENEL TOPLAM (KDV Dahil): ${paraBicimle(toplam)}\n\n` +
    KAPANIS
  );
}
