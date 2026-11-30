/**
 * js/data/iletisim.js — İletişim bilgileri (saf veri)
 * Numara/e-posta değişince tek yerden güncellenir.
 */
export const ILETISIM = Object.freeze({
  whatsapp: '905339609391',
  cep: '0533 960 93 91',
  sabit: '0850 305 39 61',
  eposta: 'bilgi@btambalaj.com',
  adres: 'Seyrantepe Mah. Balık Sk. No: 4 İç Kapı No: 1, Kağıthane / İstanbul',
  site: 'https://www.btambalaj.com',
});

/** WhatsApp'a giden varsayılan mesaj. */
export const WHATSAPP_VARSAYILAN_MESAJ =
  'Merhaba, ambalaj ürünleriniz hakkında bilgi ve fiyat almak istiyorum.';

/**
 * WhatsApp bağlantısı üretir.
 * @param {string} [metin]  boşsa varsayılan mesaj
 */
export function whatsappBaglantisi(metin) {
  const govde = metin && metin.trim() ? metin : WHATSAPP_VARSAYILAN_MESAJ;
  return `https://wa.me/${ILETISIM.whatsapp}?text=${encodeURIComponent(govde)}`;
}
