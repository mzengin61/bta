/**
 * js/config/durum.js — Konfigüratör durumu (tek kaynak, gözlemlenebilir)
 * Fiyat YAZMAZ; birim fiyat js/data/fiyatlar.js matrisinden türetilir.
 */
import { olcuBulBoyut, rengeGoreBirimFiyat, ADET } from '../data/fiyatlar.js';
import { VARSAYILAN_RENK, renkBul, standartRenkler } from '../data/renkler.js';

/** Referans davranışı: açılışta 45 × 15 × 50 cm, Kraft, 100 adet. */
const BASLANGIC = { l: 45, w: 15, h: 50, renkId: 'kraft', adet: ADET.varsayilan };

export function durumOlustur(baslangic = BASLANGIC) {
  const durum = {
    l: baslangic.l,
    w: baslangic.w,
    h: baslangic.h,
    renkId: baslangic.renkId,
    adet: baslangic.adet,
  };

  const dinleyiciler = new Set();
  const bildir = (degisenler) => dinleyiciler.forEach((fn) => fn(durum, degisenler));

  const api = {
    get deger() {
      return durum;
    },

    /** Seçili ölçü kaydı (katalog verisinden). */
    get olcu() {
      return olcuBulBoyut(durum.l, durum.w, durum.h);
    },

    /** Ölçüde 13 rengin tamamı üretiliyor mu? */
    get tumRenkler() {
      return Boolean(this.olcu?.tumRenkler);
    },

    /** Seçili renk nesnesi. */
    get renk() {
      return renkBul(durum.renkId);
    },

    /** Görünür renk listesi: kısıtlı ölçüde yalnız standart renkler. */
    get gorunurRenkler() {
      return this.tumRenkler ? undefined : standartRenkler();
    },

    /** Aktif konfigürasyonun KDV hariç birim fiyatı. */
    get birimFiyat() {
      const olcu = this.olcu;
      if (!olcu) return 0;
      return rengeGoreBirimFiyat(olcu, durum.renkId) ?? rengeGoreBirimFiyat(olcu, 'kraft') ?? 0;
    },

    /** Aktif konfigürasyonun KDV hariç toplamı. */
    get netTutar() {
      return Math.round(this.birimFiyat * durum.adet * 100) / 100;
    },

    dinle(fn) {
      dinleyiciler.add(fn);
      return () => dinleyiciler.delete(fn);
    },

    /**
     * Ölçü seçer; renk yeni ölçüde üretilmiyorsa Kraft'a döner.
     * @param {{l:number,w:number,h:number}} boyut
     */
    olcuSec({ l, w, h }) {
      durum.l = l;
      durum.w = w;
      durum.h = h;
      if (!this.tumRenkler && !renkBul(durum.renkId).standart) {
        durum.renkId = VARSAYILAN_RENK.id;
      }
      bildir(['olcu', 'renk']);
    },

    /** @param {string} renkId */
    renkSec(renkId) {
      durum.renkId = renkId;
      bildir(['renk']);
    },

    /** @param {number} adet */
    adetAyarla(adet) {
      durum.adet = Math.max(ADET.altSinir, Math.round(adet));
      bildir(['adet']);
    },

    adetArtir() {
      api.adetAyarla(durum.adet + ADET.adim);
    },

    adetAzalt() {
      if (durum.adet <= ADET.altSinir) return false;
      api.adetAyarla(durum.adet - ADET.adim);
      return true;
    },

    /** Sepete eklenecek satır (id'siz). */
    sepetKalemi() {
      return {
        l: durum.l,
        w: durum.w,
        h: durum.h,
        renkId: durum.renkId,
        birimFiyat: this.birimFiyat,
        adet: durum.adet,
      };
    },
  };

  return api;
}
