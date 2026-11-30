/**
 * ============================================================================
 *  js/lib/sepet-hesap.js  —  TEK HESAP NOKTASI (sepete özel)
 * ============================================================================
 *  KURAL: Sepetle ilgili HİÇBİR modül bu dosyanın dışında matematik yapmaz.
 *  Kart, sepet satırı, alt özet, alt bar ve WhatsApp mesajı aynı fonksiyonları
 *  çağırır; böylece "ekranda 800,00 ₺, mesajda 960,00 ₺" tipi çelişki
 *  yapısal olarak imkânsız hâle gelir.
 *
 *  Bağımlılık yönü: bu dosya yalnız para.js + fiyatlar.js + renkler.js'e bağlı.
 *  Bileşenler (components/*) buradan okur; ters yön yok.
 * ============================================================================
 */
import { satirTutari, kdvDahildenAyristir, paraBicimle, sayiBicimle } from './para.js';
import { ADET, olcuBulBoyut } from '../data/fiyatlar.js';
import { renkVaryanti } from '../data/renkler.js';

/* ---------------------------------------------------------------------------
 *  1. ADET NORMALİZASYONU
 * ------------------------------------------------------------------------- */

/**
 * Adedi geçerli aralığa oturtur VE ne yaptığını söyler.
 * "Sessizce düzeltme" yasak: `duzeltildi` true ise çağıran kısa uyarı gösterir.
 *
 * Kurallar (sırayla):
 *   • Sayı değil / NaN / ≤ 0      → alt sınır
 *   • Alt sınırın altında         → alt sınır
 *   • `adim`ın katı değil         → en yakın ÜST kat (müşteri lehine azalmaz)
 *   • Üst sınır varsa üstü        → üst sınır
 *
 * @param {unknown} ham        kullanıcı girdisi (string gelebilir)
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
  if (sayi <= 0) {
    /* Boş/0/negatif giriş "sayı değil" değil, "sıfır adet" hatasıdır:
       kullanıcıya doğru sebep söylensin. */
    return { adet: altSinir, duzeltildi: true, sebep: 'alt-sinir' };
  }
  if (sayi < altSinir) {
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

/** Bir sonraki geçerli adım (artır) — alt sınırın altına inmez. */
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
 * Tek sepet satırının tutarları. Kuruş yuvarlaması SADECE burada (satirTutari).
 * @param {{birimFiyat:number, adet:number}} kalem
 */
export function satirHesabi(kalem) {
  const adet = Number(kalem?.adet) || 0;
  const birim = Number(kalem?.birimFiyat) || 0;
  const kdvDahil = satirTutari(birim, adet);
  const { net, kdv, toplam } = kdvDahildenAyristir(kdvDahil);
  return { adet, birimFiyat: birim, kdvDahil, matrah: net, kdv, toplam };
}

/* ---------------------------------------------------------------------------
 *  3. SEPET ÖZETİ — ekrandaki ve mesajdaki tüm toplamlar buradan
 * ------------------------------------------------------------------------- */

/**
 * @param {{birimFiyat:number, adet:number}[]} kalemler
 * @returns {{kalemSayisi:number, adet:number, kdvDahil:number,
 *            matrah:number, kdv:number, toplam:number}}
 */
export function sepetHesabi(kalemler) {
  const liste = Array.isArray(kalemler) ? kalemler : [];
  const adet = liste.reduce((t, k) => t + (Number(k.adet) || 0), 0);
  /* Satır tutarları önce kuruşa yuvarlanır, SONRA toplanır: ekranda görünen
     satırların toplamı ile genel toplam her zaman kuruşu kuruşuna tutar. */
  const kdvDahil = liste.reduce((t, k) => t + satirTutari(k.birimFiyat, k.adet), 0);
  const { net, kdv, toplam } = kdvDahildenAyristir(kdvDahil);
  return { kalemSayisi: liste.length, adet, kdvDahil, matrah: net, kdv, toplam };
}

/* ---------------------------------------------------------------------------
 *  4. FİYAT KAYNAĞI — kalıcı sepet fiyatı buradan YENİDEN hesaplanır
 * ------------------------------------------------------------------------- */

/**
 * Ölçü + renk için güncel birim fiyatı fiyat matrisinden okur.
 * localStorage'da fiyat SAKLANMAZ; sayfa açılışında bu fonksiyon çalışır.
 *
 * @param {number} l @param {number} w @param {number} h @param {string} renkId
 * @returns {{gecerli:boolean, birimFiyat:number, sebep:string, renkDestekli:boolean}}
 */
export function guncelBirimFiyat(l, w, h, renkId) {
  const olcu = olcuBulBoyut(l, w, h);
  if (!olcu) {
    return { gecerli: false, birimFiyat: 0, sebep: 'olcu-yok', renkDestekli: false };
  }
  const anahtar = renkVaryanti(renkId);
  const fiyat = olcu.fiyatlar[anahtar];
  if (typeof fiyat !== 'number') {
    return { gecerli: false, birimFiyat: 0, sebep: 'renk-yok', renkDestekli: false };
  }
  return { gecerli: true, birimFiyat: fiyat, sebep: 'tamam', renkDestekli: true };
}

/** O ölçüde üretilen renkler — "Rengi değiştir" listesi bundan beslenir. */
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

/** "1.914,00 ₺" (tr-TR, kuruş tek yerde yuvarlanmış) */
export const tutarYaz = (n) => paraBicimle(n);
/** "1.250" */
export const adetYaz = (n) => sayiBicimle(n);

/** "45 × 15 × 50 cm" */
export function olcuYaz({ l, w, h }) {
  return `${l} × ${w} × ${h} cm`;
}
