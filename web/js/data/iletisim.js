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

/**
 * NOT: WhatsApp LİNKİ BURADA ÜRETİLMEZ.
 * Tek üretici: js/lib/mesaj.js (whatsappAdresi + genelMesaj / urunMesaji /
 * siparisMesaji). Böylece sayfadaki tüm wa.me bağlantıları aynı numarayı ve
 * aynı kodlama kuralını (tek encodeURIComponent) kullanır.
 *
 * Kalan referanslar için ince bir köprü:
 * @param {string} [metin]  boşsa genel mesaj
 */
export function whatsappBaglantisi(metin) {
  const govde =
    metin && metin.trim()
      ? metin
      : `**BORDO TASARIM AMBALAJ**\n\nÜrünleriniz hakkında bilgi ve fiyat almak istiyorum.`;
  return `https://wa.me/${ILETISIM.whatsapp}?text=${encodeURIComponent(govde)}`;
}
