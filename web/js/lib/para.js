/**
 * lib/para.js — Para biçimlendirme ve KDV hesabı (saf fonksiyonlar, DOM yok)
 * Kural: hesaplar KURUŞ (integer cent) üzerinden yapılır → kayan nokta hatası yok.
 */
import { KDV_ORANI, PARA_SIMGESI, YEREL_AYAR } from '../data/fiyatlar.js';

/* Referans biçimi korunur: sayı, boşluk, simge (simge sonda) */
const paraBicimleyici = new Intl.NumberFormat(YEREL_AYAR, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const sayiBicimleyici = new Intl.NumberFormat(YEREL_AYAR);

/**
 * 3.9 → "₺3,90"
 * @param {number} tutar
 */
export function paraBicimle(tutar) {
  return `${paraBicimleyici.format(Number.isFinite(tutar) ? tutar : 0)} ${PARA_SIMGESI}`;
}

/**
 * 1250 → "1.250"
 * @param {number} sayi
 */
export function sayiBicimle(sayi) {
  return sayiBicimleyici.format(sayi);
}

/**
 * KDV ayrıştırması — kuruş üzerinden.
 * @param {number} net KDV hariç tutar
 * @returns {{net:number, kdv:number, toplam:number}}
 */
export function kdvAyristir(net) {
  const kurus = Math.round((Number(net) || 0) * 100);
  const kdvKurus = Math.round(kurus * KDV_ORANI);
  return {
    net: kurus / 100,
    kdv: kdvKurus / 100,
    toplam: (kurus + kdvKurus) / 100,
  };
}

/**
 * Birim fiyat × adet (kuruş hassasiyetinde).
 * @param {number} birimFiyat
 * @param {number} adet
 */
export function satirTutari(birimFiyat, adet) {
  return Math.round(Number(birimFiyat) * Number(adet) * 100) / 100;
}

/**
 * Sepet kalemlerinin KDV hariç toplamı.
 * @param {{birimFiyat:number, adet:number}[]} kalemler
 */
export function sepetNetToplam(kalemler) {
  return Math.round(kalemler.reduce((acc, k) => acc + satirTutari(k.birimFiyat, k.adet) * 100, 0)) / 100;
}

/**
 * KDV DAHİL tutardan KDV'yi ayırır (matrah + vergi).
 * Sepet tutarları KDV DAHİL hesaplandığında kullanılır; `kdvAyristir` ile
 * karıştırılmamalı — o fonksiyon KDV HARİÇ tutarı büyütür.
 * @param {number} dahil KDV dahil tutar
 * @returns {{net:number, kdv:number, toplam:number}}
 */
export function kdvDahildenAyristir(dahil) {
  const kurus = Math.round((Number(dahil) || 0) * 100);
  const matrah = Math.round(kurus / (1 + KDV_ORANI));
  return {
    net: matrah / 100,
    kdv: (kurus - matrah) / 100,
    toplam: kurus / 100,
  };
}
