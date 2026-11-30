/**
 * ============================================================================
 *  js/lib/sepet-hesap.js  —  TEK HESAP NOKTASI (sepete özel)
 * ============================================================================
 *  KURAL: Sepetle ilgili HİÇBİR modül bu dosyanın dışında matematik yapmaz.
 *  Kart, sepet satırı, alt özet, alt bar ve WhatsApp mesajı aynı fonksiyonları
 *  çağırır; böylece "ekranda 800,00 ₺, mesajda 960,00 ₺" tipi çelişki
 *  yapısal olarak imkânsız hâle gelir.
 *
 *  BİRİM: Birim fiyatlar fiyat listesinde KURUŞ olarak durur (3,90 ₺ → 390).
 *  Sepet kalemi fiyatı TL cinsinden taşınır (`birimFiyat`) ve kuruş karşılığı
 *  (`birimKurus`) da kalemde bulunur; hesap kuruşla yapılır.
 *
 *  KDV: fiyatlar KDV HARİÇ. Ara toplam = birim × adet, KDV = %20.
 * ============================================================================
 */
import { kdvAyristirKurus, satirTutariKurus, paraBicimle, kurusBicimle, sayiBicimle } from './para.js';
import { ADET, olcuBulBoyut, rengeGoreBirimFiyatKurus } from '../data/fiyatlar.js';

/* ---------------------------------------------------------------------------
 *  1. ADET NORMALİZASYONU
 * ------------------------------------------------------------------------- */

/**
 * Adedi geçerli aralığa oturtur VE ne yaptığını söyler.
 * "Sessizce düzeltme" yasak: `duzeltildi` true ise çağıran kısa uyarı gösterir.
 *
 * @param {unknown} ham
 * @param {{altSinir?:number, adim?:number, ustSinir?:number}} [kural]
 * @returns {{adet:number, duzeltildi:boolean, sebep:'yok'|'sayi-degil'|'alt-sinir'|'adim'|'ust-sinir'}}
 */
export function adediNormalizeEt(ham, kural = {}) {
  const altSinir = kural.altSinir ?? ADET.altSinir;
  const adim = kural.adim ?? ADET.sepetAdimi;
  const ustSinir = kural.ustSinir ?? Number.POSITIVE_INFINITY;

  const sayi = Number(String(ham ?? '').replace(',', '.'));

  if (!Number.isFinite(sayi)) {
    return { adet: altSinir, duzeltildi: true, sebep: 'sayi-degil' };
  }
  if (sayi <= 0 || sayi < altSinir) {
    return { adet: altSinir, duzeltildi: true, sebep: 'alt-sinir' };
  }
  /* Adım katına YUKARI yuvarla: 120 → 150. Aşağı yuvarlamak minimum
     adedin altına düşürebilir (ör. 60 → 50 değil, 100). */
  const katli = Math.ceil(sayi / adim) * adim;
  if (katli !== sayi) {
    const sinirli = Math.min(katli, ustSinir);
    return { adet: sinirli, duzeltildi: true, sebep: sinirli !== katli ? 'ust-sinir' : 'adim' };
  }
  if (sayi > ustSinir) {
    const kirpik = Math.floor(ustSinir / adim) * adim;
    return { adet: Math.max(altSinir, kirpik), duzeltildi: true, sebep: 'ust-sinir' };
  }
  return { adet: sayi, duzeltildi: false, sebep: 'yok' };
}

/** Bir sonraki geçerli adım (artır). */
export function adetArtir(adet, kural = {}) {
  const adim = kural.adim ?? ADET.sepetAdimi;
  const altSinir = kural.altSinir ?? ADET.altSinir;
  return Math.max(altSinir, (Number(adet) || 0) + adim);
}

/** Bir önceki geçerli adım; alt sınıra inildiyse null → satır silinecek. */
export function adetAzalt(adet, kural = {}) {
  const adim = kural.adim ?? ADET.sepetAdimi;
  const altSinir = kural.altSinir ?? ADET.altSinir;
  const yeni = (Number(adet) || 0) - adim;
  return yeni < altSinir ? null : yeni;
}

/* ---------------------------------------------------------------------------
 *  2. SATIR HESABI
 * ------------------------------------------------------------------------- */

/**
 * Tek sepet satırının tutarları — HEPSİ KURUŞ + TL karşılıkları.
 * @param {{birimKurus?:number, birimFiyat?:number, adet:number}} kalem
 */
export function satirHesabi(kalem) {
  const adet = Number(kalem?.adet) || 0;
  /* Kalem kuruş taşıyorsa onu kullan; eski kayıtlarda yalnız TL olabilir. */
  const birimKurus =
    typeof kalem?.birimKurus === 'number'
      ? Math.round(kalem.birimKurus)
      : Math.round((Number(kalem?.birimFiyat) || 0) * 100);

  const matrah = satirTutariKurus(birimKurus, adet);
  const { kdv, toplam } = kdvAyristirKurus(matrah);

  return {
    adet,
    birimKurus,
    birimFiyat: birimKurus / 100,
    matrah,          // kuruş — KDV hariç (= ara toplam)
    kdv,             // kuruş
    toplam,          // kuruş — KDV dahil
    matrahTL: matrah / 100,
    kdvTL: kdv / 100,
    toplamTL: toplam / 100,
    /* Eski adlarla uyum (bazı bileşenler `kdvDahil` okuyor) */
    kdvDahil: toplam / 100,
  };
}

/* ---------------------------------------------------------------------------
 *  3. SEPET ÖZETİ — ekrandaki ve mesajdaki tüm toplamlar buradan
 * ------------------------------------------------------------------------- */

/**
 * @param {Array<object>} kalemler
 * @returns {{kalemSayisi:number, adet:number, matrah:number, kdv:number,
 *            toplam:number, matrahTL:number, kdvTL:number, toplamTL:number,
 *            kdvDahil:number}}
 */
export function sepetHesabi(kalemler) {
  const liste = Array.isArray(kalemler) ? kalemler : [];
  const adet = liste.reduce((t, k) => t + (Number(k.adet) || 0), 0);
  /* Satır tutarları önce kuruşa yuvarlanır, SONRA toplanır: ekranda görünen
     satırların toplamı ile genel toplam her zaman kuruşu kuruşuna tutar. */
  const matrah = liste.reduce((t, k) => t + satirHesabi(k).matrah, 0);
  const { kdv, toplam } = kdvAyristirKurus(matrah);

  return {
    kalemSayisi: liste.length,
    adet,
    matrah,
    kdv,
    toplam,
    matrahTL: matrah / 100,
    kdvTL: kdv / 100,
    toplamTL: toplam / 100,
    kdvDahil: toplam / 100,
  };
}

/* ---------------------------------------------------------------------------
 *  4. FİYAT KAYNAĞI — kalıcı sepet fiyatı buradan YENİDEN hesaplanır
 * ------------------------------------------------------------------------- */

/**
 * Ölçü + renk için güncel birim fiyatı fiyat listesinden okur (KURUŞ).
 *
 * @param {number} l @param {number} w @param {number} h @param {string} renkId
 * @returns {{gecerli:boolean, birimKurus:number, birimFiyat:number, sebep:string, renkDestekli:boolean}}
 */
export function guncelBirimFiyat(l, w, h, renkId) {
  const olcu = olcuBulBoyut(l, w, h);
  if (!olcu) {
    return { gecerli: false, birimKurus: 0, birimFiyat: 0, sebep: 'olcu-yok', renkDestekli: false };
  }
  const kurus = rengeGoreBirimFiyatKurus(olcu, renkId);
  if (typeof kurus !== 'number') {
    return { gecerli: false, birimKurus: 0, birimFiyat: 0, sebep: 'renk-yok', renkDestekli: false };
  }
  return { gecerli: true, birimKurus: kurus, birimFiyat: kurus / 100, sebep: 'tamam', renkDestekli: true };
}

/**
 * O ölçüde üretilen renk grupları — "Rengi değiştir" listesi bundan beslenir.
 * @returns {Array<'kraft'|'beyaz'|'renkli'>}
 */
export function olcudekiRenkler(l, w, h) {
  const olcu = olcuBulBoyut(l, w, h);
  if (!olcu) return [];
  return Object.entries(olcu.fiyatlar)
    .filter(([, fiyat]) => typeof fiyat === 'number')
    .map(([anahtar]) => anahtar);
}

/* ---------------------------------------------------------------------------
 *  5. BİÇİMLEME YARDIMCILARI — tüm arayüz aynı biçimi kullanır
 * ------------------------------------------------------------------------- */

/** kuruş girdi → biçimli tutar (örn. 4 haneli kuruş → "x,xx ₺") */
export const tutarYaz = (kurus) => kurusBicimle(kurus);
/** TL girdi → biçimli tutar (iki ondalık, tr-TR) */
export const tutarTLYaz = (tl) => paraBicimle(tl);
/** "1.250" */
export const adetYaz = (n) => sayiBicimle(n);

/** "45 × 15 × 50 cm" */
export function olcuYaz({ l, w, h }) {
  return `${l} × ${w} × ${h} cm`;
}
