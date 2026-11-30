/**
 * ============================================================================
 *  js/lib/mesaj.js — WhatsApp sipariş/teklif metni (saf fonksiyon, DOM yok)
 * ============================================================================
 *  KURAL: Bu dosya HESAP YAPMAZ. Tüm tutarlar `sepet-hesap.js`'ten gelir;
 *  ekrandaki sepet paneli ile buradaki metin aynı fonksiyonu çağırır.
 *
 *  Müşteri alanı bilinçli olarak KISA: yalnızca "Ad / Firma" ve "İl / İlçe".
 *  T.C. kimlik no, vergi no ve açık adres İSTENMEZ — bunlar WhatsApp'ta
 *  yazışma sırasında, gerektiğinde istenir (ilk mesajda kişisel veri toplama).
 * ============================================================================
 */
import { paraBicimle } from './para.js';
import { renkBul } from '../data/renkler.js';
import { sepetHesabi, satirHesabi } from './sepet-hesap.js';

const NUMARA_EMOJI = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

/**
 * Satış modeli. KARAR 1 gelene kadar `fiyatli`.
 *   'fiyatli' → tutarlar ve KDV yazılır, başlık "SİPARİŞ ÖZETİ"
 *   'teklif'  → tutar/KDV HİÇ yazılmaz, başlık "TEKLİF LİSTESİ"
 * @type {'fiyatli'|'teklif'}
 */
export const SATIS_MODELI = 'fiyatli';

const BASLIK = {
  fiyatli: 'Merhaba, Bordo Tasarım Ambalaj web siteniz üzerinden sipariş vermek istiyorum.',
  teklif: 'Merhaba, Bordo Tasarım Ambalaj web sitenizdeki ürünler için teklif istiyorum.',
};

const OZET_BASLIK = { fiyatli: '🛍️ SİPARİŞ ÖZETİ:', teklif: '🛍️ TEKLİF LİSTESİ:' };

/* Müşteri alanı: iki satır, ikisi de boş bırakılabilir. */
const MUSTERI_ALANI =
  '👤 Ad / Firma: \n📍 İl / İlçe: \n\n';

const KAPANIS = {
  fiyatli: 'Siparişi onaylamak ve kargo/termin bilgisi almak istiyorum. Teşekkürler!',
  teklif: 'Fiyat ve termin bilgisi almak istiyorum. Teşekkürler!',
};

/** Bir sepet satırının metni. */
function satirMetni(sira, kalem, model) {
  const numara = NUMARA_EMOJI[sira] ?? `${sira + 1}.`;
  const renk = renkBul(kalem.renkId)?.ad ?? kalem.renkId;
  const olcu = `${kalem.l} × ${kalem.w} × ${kalem.h} cm`;
  if (model === 'teklif') {
    return `${numara} ${olcu} — ${renk}\n   Adet: ${kalem.adet}`;
  }
  const h = satirHesabi(kalem);
  return (
    `${numara} ${olcu} — ${renk}\n` +
    `   Adet: ${kalem.adet} | Birim (KDV Dahil): ${paraBicimle(h.birimFiyat)} | Tutar: ${paraBicimle(h.kdvDahil)}`
  );
}

/**
 * @param {{kalemler: Array<object>, aktif?: object, model?: 'fiyatli'|'teklif'}} girdi
 * @returns {string}
 */
export function siparisMesaji({ kalemler, aktif, model = SATIS_MODELI }) {
  const dolu = Array.isArray(kalemler) && kalemler.length > 0;
  const satirlar = dolu ? kalemler : aktif ? [aktif] : [];
  if (satirlar.length === 0) return '';

  const govde = satirlar.map((k, i) => satirMetni(i, k, model)).join('\n');
  const toplamAdet = satirlar.reduce((t, k) => t + (Number(k.adet) || 0), 0);

  const parcalar = [
    BASLIK[model],
    '',
    OZET_BASLIK[model],
    '───────────────────────',
    govde.trim(),
    '───────────────────────',
    `📦 Kalem: ${satirlar.length} farklı ölçü`,
    `📊 Toplam Adet: ${toplamAdet} Adet`,
  ];

  if (model === 'fiyatli') {
    const h = sepetHesabi(satirlar);
    parcalar.push(
      `💰 Ara Toplam (KDV Hariç): ${paraBicimle(h.matrah)}`,
      `KDV (%20): ${paraBicimle(h.kdv)}`,
      `💵 GENEL TOPLAM (KDV Dahil): ${paraBicimle(h.toplam)}`,
    );
  }

  parcalar.push('', MUSTERI_ALANI + KAPANIS[model]);
  return parcalar.join('\n');
}

/**
 * WhatsApp adresi — metin `encodeURIComponent` ile kodlanır.
 * Çok kalemli sepette uzunluk artar; adres tarayıcı sınırının altında kalır
 * (test: web/tests/sepet.mjs → "uzun sepet linki").
 * @param {string} metin
 * @param {string} numara  uluslararası, yalnız rakam
 */
export function whatsappAdresi(metin, numara) {
  return `https://wa.me/${numara}?text=${encodeURIComponent(metin)}`;
}
