/**
 * ============================================================================
 *  js/lib/mesaj.js — WhatsApp mesajı üreticisi (SAF FONKSİYON, DOM yok)
 * ============================================================================
 *  TEK ÜRETİCİ: Sayfadaki TÜM WhatsApp bağlantıları bu dosyadan geçer.
 *  Numara da tek yerde: data/iletisim.js → ILETISIM.whatsapp
 *
 *  Biçim kuralları (kullanıcı talimatı):
 *    • Yalnız **kalın** ve _italik_ kullanılır.
 *    • Çizgi dizisi (────), tablo, boşlukla hizalama, kod bloğu, emoji YOK.
 *    • Her bilgi kısa bir satırda; kalemler arasında tek boş satır.
 *    • Satır sonu \n; tüm metin TEK SEFERDE encodeURIComponent ile kodlanır.
 *    • Kullanıcı verisindeki * _ ~ ` karakterleri biçimi bozmasın diye
 *      kaçırılır (kaçırılmayan tek şey bizim koyduğumuz ** ve _).
 *
 *  HESAP YAPMAZ: tutarlar sepet-hesap.js'ten gelir (kuruş → TL).
 * ============================================================================
 */
import { paraBicimle, sayiBicimle } from './para.js';
import { renkBul } from '../data/renkler.js';
import { sepetHesabi, satirHesabi } from './sepet-hesap.js';

/**
 * Satış modeli. KARAR 1 cevabı: FİYATLI.
 *   'fiyatli' → tutarlar ve KDV yazılır, başlık "Sipariş Talebi"
 *   'teklif'  → tutar/KDV HİÇ yazılmaz, başlık "Teklif Talebi"
 * @type {'fiyatli'|'teklif'}
 */
export const SATIS_MODELI = 'fiyatli';

const MARKA = 'BORDO TASARIM AMBALAJ';
const BASLIK = { fiyatli: 'Sipariş Talebi', teklif: 'Teklif Talebi' };

/* Müşteri alanı: iki satır. T.C. kimlik no, vergi no ve açık adres İSTENMEZ. */
const MUSTERI_BASLIK = 'Bilgilerim';
const MUSTERI_SATIRLARI = ['Ad / Firma:', 'İl / İlçe:'];

/**
 * WhatsApp biçim karakterlerini kaçırır.
 * Kullanıcı adı "A_b_C" ise metinde italik başlamasın diye \ ile kaçırılır.
 * @param {string} metin
 */
export function bicimKacir(metin) {
  return String(metin ?? '').replace(/([*_~`])/g, '\\$1');
}

/** Ölçü metni: "45 × 15 × 50 cm" */
const olcuYaz = ({ l, w, h }) => `${l} × ${w} × ${h} cm`;

/** Renk grubu adı: kraft → "Kraft", renkli → "Renkli (11 renk)" */
function renkYaz(renkId) {
  const renk = renkBul(renkId);
  if (!renk) return bicimKacir(renkId);
  /* "Kraft (Doğal)" → "Kraft" (mesajda kısa dursun) */
  const kisa = renk.ad.replace(/\s*\(Doğal\)\s*$/i, '');
  return bicimKacir(kisa);
}

/**
 * Tek kalem bloğu — şablon:
 *   1. **45 × 15 × 50 cm · Kraft**
 *      100 adet × 8,00 ₺ = 800,00 ₺
 */
function kalemBlogu(sira, kalem, model) {
  const baslik = `${sira + 1}. **${olcuYaz(kalem)} · ${renkYaz(kalem.renkId)}**`;
  if (model === 'teklif') {
    return `${baslik}\n${kalem.adet} adet`;
  }
  const h = satirHesabi(kalem);
  return `${baslik}\n${kalem.adet} adet × ${paraBicimle(h.birimFiyat)} = ${paraBicimle(h.matrahTL)}`;
}

/**
 * Sipariş/teklif mesajı.
 *
 * @param {{kalemler?: Array<object>, aktif?: object, model?: 'fiyatli'|'teklif'}} girdi
 * @returns {string} boş sepet ve aktif kalem yoksa ''
 */
export function siparisMesaji({ kalemler, aktif, model = SATIS_MODELI }) {
  const dolu = Array.isArray(kalemler) && kalemler.length > 0;
  const satirlar = dolu ? kalemler : aktif ? [aktif] : [];
  if (satirlar.length === 0) return '';

  const kalemlerMetni = satirlar.map((k, i) => kalemBlogu(i, k, model)).join('\n\n');
  const toplamAdet = satirlar.reduce((t, k) => t + (Number(k.adet) || 0), 0);

  const bloklar = [
    `**${MARKA}**`,
    `_${BASLIK[model]}_`,
    kalemlerMetni,
  ];

  if (model === 'fiyatli') {
    const h = sepetHesabi(satirlar);
    bloklar.push(
      [
        `Toplam: ${satirlar.length} kalem, ${sayiBicimle(toplamAdet)} adet`,
        `Ara toplam (KDV hariç): ${paraBicimle(h.matrahTL)}`,
        `KDV (%20): ${paraBicimle(h.kdvTL)}`,
        `**Genel toplam: ${paraBicimle(h.toplamTL)}**`,
        'Kargo ücreti alıcıya aittir.',
      ].join('\n'),
    );
  } else {
    bloklar.push(`Toplam: ${satirlar.length} kalem, ${sayiBicimle(toplamAdet)} adet`);
  }

  bloklar.push([`**${MUSTERI_BASLIK}**`, ...MUSTERI_SATIRLARI].join('\n'));

  return bloklar.join('\n\n');
}

/* ---------------------------------------------------------------------------
 *  ÜÇ AYRI KISA MESAJ
 *  Kural: genel buton, ürün butonu ve sepet için ayrı metinler.
 * ------------------------------------------------------------------------- */

/** Genel buton (header/footer "WhatsApp'tan yazın"): ürün bilgisi istemez. */
export function genelMesaj() {
  return `**${MARKA}**\n\nÜrünleriniz hakkında bilgi ve fiyat almak istiyorum.`;
}

/**
 * Ürün butonu: seçili ölçü, renk ve adedi yazar (fiyat YAZMAZ —
 * fiyat WhatsApp'ta güncel listeden teyit edilir; ürün butonu sepete
 * eklemeden önceki tek kalemlik soru bağlantısıdır).
 */
export function urunMesaji({ l, w, h, renkId, adet }) {
  const kalem = { l, w, h, renkId, adet };
  return [
    `**${MARKA}**`,
    '_Ürün Talebi_',
    `**${olcuYaz(kalem)} · ${renkYaz(renkId)}**\n${adet} adet`,
    'Bu ölçü için fiyat ve termin bilgisi almak istiyorum.',
  ].join('\n\n');
}

/** Sepet butonu: sepetin tamamı (siparisMesaji ile aynı üretici). */
export function sepetMesaji(kalemler) {
  return siparisMesaji({ kalemler });
}

/* ---------------------------------------------------------------------------
 *  Link üretimi
 * ------------------------------------------------------------------------- */

/**
 * WhatsApp adresi — metin TEK SEFERDE encodeURIComponent ile kodlanır.
 * @param {string} metin
 * @param {string} numara  uluslararası, yalnız rakam
 */
export function whatsappAdresi(metin, numara) {
  const govde = metin && metin.trim() ? metin : genelMesaj();
  return `https://wa.me/${numara}?text=${encodeURIComponent(govde)}`;
}
