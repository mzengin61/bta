/**
 * ============================================================================
 *  js/lib/para.js — Para biçimlendirme ve KDV hesabı (saf fonksiyon, DOM yok)
 * ============================================================================
 *  KURAL: Tüm para hesapları **KURUŞ (integer)** üzerinden yapılır.
 *  Birim fiyatlar `data/fiyatlar.js` içinde kuruş olarak durur (3,90 ₺ → 390).
 *  Yuvarlama TEK yerde: `satirTutari()` ve `kdvAyristir()`.
 *
 *  Gösterim kuralı (kullanıcı talimatı):
 *    Ara toplam = birim × adet (KDV HARİÇ)
 *    KDV        = ara toplamın %20'si
 *    Genel      = ara toplam + KDV
 * ============================================================================
 */
import { KDV_ORANI, PARA_SIMGESI, YEREL_AYAR } from '../data/fiyatlar.js';

const paraBicimleyici = new Intl.NumberFormat(YEREL_AYAR, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const sayiBicimleyici = new Intl.NumberFormat(YEREL_AYAR);

/**
 * 3.9 → "3,90 ₺"
 * @param {number} tutar  TL (ondalık)
 */
export function paraBicimle(tutar) {
  return `${paraBicimleyici.format(Number.isFinite(tutar) ? tutar : 0)} ${PARA_SIMGESI}`;
}

/**
 * Kuruş → "3,90 ₺". Ekrandaki tüm fiyatlar bunu kullanır.
 * @param {number} kurus
 */
export function kurusBicimle(kurus) {
  const sayi = Math.round(Number(kurus) || 0) / 100;
  return `${paraBicimleyici.format(sayi)} ${PARA_SIMGESI}`;
}

/** 1250 → "1.250" */
export function sayiBicimle(sayi) {
  return sayiBicimleyici.format(Number(sayi) || 0);
}

/**
 * KDV ayrıştırması — KDV HARİÇ tutardan.
 * @param {number} netTL  KDV hariç tutar (TL)
 * @returns {{net:number, kdv:number, toplam:number}} TL
 */
export function kdvAyristir(netTL) {
  const kurus = Math.round((Number(netTL) || 0) * 100);
  const kdvKurus = Math.round(kurus * KDV_ORANI);
  return {
    net: kurus / 100,
    kdv: kdvKurus / 100,
    toplam: (kurus + kdvKurus) / 100,
  };
}

/**
 * KDV ayrıştırması — KURUŞ girdi, KURUŞ çıktı. Ana hesap yolu budur.
 * @param {number} netKurus
 * @returns {{matrah:number, kdv:number, toplam:number, matrahTL:number, kdvTL:number, toplamTL:number}}
 */
export function kdvAyristirKurus(netKurus) {
  const matrah = Math.round(Number(netKurus) || 0);
  const kdv = Math.round(matrah * KDV_ORANI);
  return {
    matrah,
    kdv,
    toplam: matrah + kdv,
    matrahTL: matrah / 100,
    kdvTL: kdv / 100,
    toplamTL: (matrah + kdv) / 100,
  };
}

/**
 * KDV DAHİL tutardan matrah ve KDV'yi ayırır.
 * (Fiyatlar KDV hariç olduğu için artık ana yol değil; eski kalıntı
 *  çağrılar ve dışa aktarılan API uyumu için korunuyor.)
 * @param {number} dahilTL
 */
export function kdvDahildenAyristir(dahilTL) {
  const kurus = Math.round((Number(dahilTL) || 0) * 100);
  const matrah = Math.round(kurus / (1 + KDV_ORANI));
  return { net: matrah / 100, kdv: (kurus - matrah) / 100, toplam: kurus / 100 };
}

/**
 * Birim fiyat × adet — KURUŞ hassasiyetinde. TEK yuvarlama noktası.
 * @param {number} birimFiyatTL
 * @param {number} adet
 */
export function satirTutari(birimFiyatTL, adet) {
  return Math.round(Number(birimFiyatTL) * Number(adet) * 100) / 100;
}

/**
 * Kuruş cinsinden birim fiyat × adet → kuruş. (Ana yol.)
 * @param {number} birimKurus
 * @param {number} adet
 */
export function satirTutariKurus(birimKurus, adet) {
  return Math.round((Number(birimKurus) || 0) * (Number(adet) || 0));
}

/** Sepet kalemlerinin KDV hariç toplamı (TL). */
export function sepetNetToplam(kalemler) {
  return kalemler.reduce((t, k) => t + satirTutari(k.birimFiyat, k.adet), 0);
}

/** Sepet kalemlerinin KDV hariç toplamı (kuruş). */
export function sepetNetToplamKurus(kalemler) {
  return kalemler.reduce((t, k) => t + satirTutariKurus(k.birimKurus, k.adet), 0);
}
