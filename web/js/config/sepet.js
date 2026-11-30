/**
 * ============================================================================
 *  js/config/sepet.js  —  Sepet verisi + localStorage kalıcılığı
 * ============================================================================
 *  Fiyat YAZMAZ: tüm tutarlar js/data/fiyatlar.js matrisinden gelir.
 *  Sepet satırı: { id, l, w, h, renkId, birimFiyat, adet }
 *
 *  Başlangıç sepeti de fiyat dosyasından hesaplanır (aşağıdaki BASLANGIC_SEPETI),
 *  böylece "sabit fiyat yazılı sepet" sorunu ortadan kalkar.
 */
import { olcuBulBoyut, ADET } from '../data/fiyatlar.js';
import { renkBul, renkVaryanti } from '../data/renkler.js';
/*
 * KALICILIK NOTU: Referans sürümde sepet yalnız bellektedir (sayfa yenilenince
 * sıfırlanır). Parite korunur; örnek sepet ilk açılışta fiyat matrisinden üretilir.
 * Kalıcı sepet gerekirse js/lib/depo.js üzerinden `depo.yaz/oku('bta_sepet_v1', ...)`
 * çağrıları `bildir` ve başlangıç bloğuna eklenir.
 */

/**
 * İlk açılışta gösterilen örnek sepet.
 * Fiyatlar burada YAZILMAZ; ölçü + renk + adet verilir, tutar fiyat matrisinden okunur.
 */
/* Varsayılan sepet BOŞ. Daha önce burada 2 örnek kalem (350 adet / 1.914,00 ₺)
   duruyordu; ziyaretçi sayfayı ilk açtığında kendi seçmediği bir sipariş
   görüyordu. Örnek veri gerekiyorsa yalnız test ortamında enjekte edilmeli. */
const BASLANGIC_SEPETI = [];

/** Başlangıç sepetini fiyat matrisinden üretir. */
function baslangicSepeti() {
  return BASLANGIC_SEPETI.map((satir, i) => {
    const olcu = olcuBulBoyut(...satir.boyut);
    const renk = renkBul(satir.renkId);
    return {
      id: `item_init_${i + 1}`,
      l: satir.boyut[0],
      w: satir.boyut[1],
      h: satir.boyut[2],
      renkId: renk.id,
      birimFiyat: olcu ? olcu.fiyatlar[renkVaryanti(renk.id)] ?? olcu.fiyatlar.kraft : 0,
      adet: satir.adet,
    };
  });
}

/** Sepet satırının birim fiyatını fiyat matrisinden tazeler (fiyat değişince). */
export function birimFiyatiTazele(kalem) {
  const olcu = olcuBulBoyut(kalem.l, kalem.w, kalem.h);
  if (!olcu) return kalem;
  const fiyat = olcu.fiyatlar[renkVaryanti(kalem.renkId)];
  if (typeof fiyat === 'number') kalem.birimFiyat = fiyat;
  return kalem;
}

/**
 * @typedef {{id:string, l:number, w:number, h:number, renkId:string, birimFiyat:number, adet:number}} SepetKalemi
 */

export function sepetOlustur() {
  /** @type {SepetKalemi[]} */
  let kalemler = [];

  // Başlangıç sepeti: ölçü + renk + adet → tutarlar fiyat matrisinden gelir.
  kalemler = baslangicSepeti();

  const dinleyiciler = new Set();
  const bildir = () => {
    dinleyiciler.forEach((fn) => fn(kalemler));
  };

  return {
    get kalemler() {
      return kalemler;
    },

    /** @param {(kalemler:SepetKalemi[])=>void} fn */
    dinle(fn) {
      dinleyiciler.add(fn);
      return () => dinleyiciler.delete(fn);
    },

    /**
     * Aynı ölçü + renk varsa adedi artırır, yoksa yeni satır ekler.
     * @param {SepetKalemi} yeni
     */
    ekle(yeni) {
      const varOlan = kalemler.find(
        (k) => k.l === yeni.l && k.w === yeni.w && k.h === yeni.h && k.renkId === yeni.renkId,
      );
      if (varOlan) {
        varOlan.adet += yeni.adet;
        varOlan.birimFiyat = yeni.birimFiyat;
      } else {
        kalemler.push({ ...yeni, id: `item_${Date.now()}` });
      }
      bildir();
    },

    /** @param {string} id */
    cikar(id) {
      kalemler = kalemler.filter((k) => k.id !== id);
      bildir();
    },

    temizle() {
      kalemler = [];
      bildir();
    },

    /**
     * Adet değiştirir; alt sınırın altına inmez.
     * @returns {boolean} değişti mi
     */
    adetAyarla(id, adet) {
      const kalem = kalemler.find((k) => k.id === id);
      if (!kalem) return false;
      const yeni = Math.max(ADET.altSinir, adet);
      if (yeni === kalem.adet) return false;
      /* Değişmez güncelleme: kaynak satır mutasyona uğramaz (guide: js/js §1 —
         `.with()` yerine indeksli kopya; dizi referansı yenilenir). */
      kalemler = kalemler.with(kalemler.indexOf(kalem), { ...kalem, adet: yeni });
      bildir();
      return true;
    },

    /** Fiyat matrisi değiştiğinde tüm satırları tazeler. */
    fiyatlariTazele() {
      kalemler = kalemler.map(birimFiyatiTazele);
      bildir();
    },

    ozet() {
      const kalemSayisi = kalemler.length;
      /* Kural: skaler toplama (adet/net) bilinçli olarak `.reduce()` kalır —
         guide: js/js §1 "DO NOT replace .reduce() accumulators that compute
         scalar aggregations". Yalnız toplam adet gerektiğinde tek geçiş. */
      const adet = kalemler.reduce((t, k) => t + k.adet, 0);
      const net = Math.round(kalemler.reduce((t, k) => t + k.birimFiyat * k.adet, 0) * 100) / 100;
      return { kalemSayisi, adet, net };
    },

    /**
     * Ölçüye göre gruplanmış satırlar — `Object.groupBy()` (guide: js/js §1).
     * Dönen nesne null-prototype'tır: `hasOwnProperty` yok, `Object.hasOwn()` kullan.
     * Kütüphane yüzeyi küçük kalsın diye dışa açık tutulur; `ozet()` hâlâ
     * skaler `.reduce()` kullanır (guide'ın istisnası).
     * @returns {Record<string, Array<object>>}
     */
    olcuyaGoreGrupla() {
      const anahtar = (k) => `${k.l}×${k.w}×${k.h}`;
      /* `Object.groupBy()` (ES2024) varsa o kullanılır; yoksa aynı sözleşmeyi
         (null-prototype nesne) sağlayan tek geçişli yedek devreye girer.
         Böylece eski tarayıcı/çalışma zamanlarında da özellik sessizce düşmez. */
      if (typeof Object.groupBy === 'function') return Object.groupBy(kalemler, anahtar);
      const gruplar = Object.create(null);
      for (const kalem of kalemler) {
        const k = anahtar(kalem);
        if (!Object.hasOwn(gruplar, k)) gruplar[k] = [];
        gruplar[k].push(kalem);
      }
      return gruplar;
    },
  };
}

/** Sepet satırını okunur metne çevirir: "18 × 8 × 24 cm • Bordo". */
export function sepetSatirEtiketi(kalem) {
  return `${kalem.l} × ${kalem.w} × ${kalem.h} cm • ${renkBul(kalem.renkId).ad}`;
}
