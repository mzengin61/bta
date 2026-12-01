/**
 * ============================================================================
 *  js/config/sepet.js  —  Sepet VERİ MODELİ (DOM yok)
 * ============================================================================
 *  Fiyat YAZMAZ. Birim fiyat her zaman js/data/fiyatlar.js matrisinden,
 *  js/lib/sepet-hesap.js üzerinden okunur.
 *
 *  KALICILIK (localStorage `bta_sepet_v1`):
 *    Saklanan:  { l, w, h, renkId, adet }   ← yalnız bunlar
 *    Saklanmaz: birimFiyat, tutar, id
 *  Neden: fiyat listesi değişirse eski oturumdan gelen sepet eski fiyatı
 *  taşımamalı; sayfa açılışında fiyat YENİDEN hesaplanır. Kimlik (id) her
 *  açılışta üretilir, böylece "aynı ürün iki satır" durumu oluşamaz.
 *
 *  Depolama kapalıysa (private mod, kota, engel) sessizce bellekte çalışır:
 *  `depolamaVar === false`. Hiçbir yerde istisna fırlatılmaz.
 * ============================================================================
 */
import { ADET, olcuBulBoyut } from '../data/fiyatlar.js';
import { renkBul, renkVaryanti } from '../data/renkler.js';
import {
  guncelBirimFiyat,
  adediNormalizeEt,
  adetArtir,
  adetAzalt,
  sepetHesabi as sepetOzeti,
} from '../lib/sepet-hesap.js';

const DEPO_ANAHTARI = 'bta_sepet_v1';
/** Şema sürümü: kalıcı veri biçimi değişirse artırılır, eski kayıt atılır. */
const SEMA_SURUMU = 1;

/* ---------------------------------------------------------------------------
 *  Depolama sarmalayıcı — hiçbir koşulda hata fırlatmaz
 * ------------------------------------------------------------------------- */
function depoOlustur() {
  let depo = null;
  try {
    depo = window.localStorage;
    const test = '__bta_probe__';
    depo.setItem(test, '1');
    depo.removeItem(test);
  } catch {
    depo = null;
  }
  return {
    get var() {
      return depo !== null;
    },
    oku() {
      if (!depo) return null;
      try {
        const ham = depo.getItem(DEPO_ANAHTARI);
        return ham ? JSON.parse(ham) : null;
      } catch {
        return null;
      }
    },
    yaz(deger) {
      if (!depo) return false;
      try {
        depo.setItem(DEPO_ANAHTARI, JSON.stringify(deger));
        return true;
      } catch {
        /* Kota dolu / depolama kapatıldı → sepet bellekte yaşamaya devam eder. */
        return false;
      }
    },
    sil() {
      if (!depo) return;
      try {
        depo.removeItem(DEPO_ANAHTARI);
      } catch {
        /* yoksay */
      }
    },
  };
}

let sayac = 0;
const yeniId = () => `k_${Date.now().toString(36)}_${(sayac += 1).toString(36)}`;

/**
 * Kayıtlı sepeti güncel fiyat listesine göre yeniden kurar.
 * Geçersiz kalemler (ölçü kalkmış / renk üretilmiyor) atılır ve raporlanır.
 *
 * @returns {{kalemler:Array<object>, atilan:Array<{l:number,w:number,h:number,renkId:string,sebep:string}>}}
 */
function kayittanKur(kayit) {
  const kalemler = [];
  const atilan = [];
  const liste = Array.isArray(kayit?.kalemler) ? kayit.kalemler : [];
  const gorulen = new Set();

  for (const ham of liste) {
    const l = Number(ham?.l);
    const w = Number(ham?.w);
    const h = Number(ham?.h);
    const renkId = String(ham?.renkId ?? '');
    const anahtar = `${l}x${w}x${h}|${renkId}`;
    if (gorulen.has(anahtar)) continue; /* aynı ürün iki satır olamaz */
    gorulen.add(anahtar);

    const fiyat = guncelBirimFiyat(l, w, h, renkId);
    if (!fiyat.gecerli) {
      atilan.push({ l, w, h, renkId, sebep: fiyat.sebep });
      continue;
    }
    const { adet } = adediNormalizeEt(ham?.adet);
    kalemler.push({ id: yeniId(), l, w, h, renkId, birimFiyat: fiyat.birimFiyat, adet });
  }
  return { kalemler, atilan };
}

export function sepetOlustur() {
  const depo = depoOlustur();
  const dinleyiciler = new Set();

  /* ---- Başlangıç: kayıt varsa kur, yoksa BOŞ ---- */
  const { kalemler: baslangic, atilan } = kayittanKur(depo.oku());
  /** @type {Array<{id:string,l:number,w:number,h:number,renkId:string,birimFiyat:number,adet:number}>} */
  let kalemler = baslangic;
  /** Son açılışta düşürülen kalemler (arayüz "bildir" için okur, sonra temizler). */
  let sonAtilanlar = atilan;
  /** Geri al için tutulan son çıkarma kaydı. */
  let geriAlinabilir = null;

  const yaz = () => {
    depo.yaz({
      surum: SEMA_SURUMU,
      kalemler: kalemler.map(({ l, w, h, renkId, adet }) => ({ l, w, h, renkId, adet })),
    });
  };
  const bildir = (olay) => {
    yaz();
    dinleyiciler.forEach((fn) => fn(kalemler, olay));
  };

  return {
    get kalemler() {
      return kalemler;
    },
    /** Depolama kullanılabiliyor mu? (arayüz "sepetiniz kaydedilemedi" notu için) */
    get depolamaVar() {
      return depo.var;
    },
    /** Açılışta düşürülen kalemler + bayrak; okunduktan sonra null'lanır. */
    atilanlariAl() {
      const liste = sonAtilanlar;
      sonAtilanlar = [];
      return liste;
    },

    dinle(fn) {
      dinleyiciler.add(fn);
      return () => dinleyiciler.delete(fn);
    },

    /**
     * Aynı ölçü + renk varsa adedi artırır, yoksa yeni satır açar.
     * Fiyat, listeye girme anında matristen okunur (arayüzden gelmez).
     * @returns {{eklendi:boolean, birlesik:boolean, adet:number, sebep?:string, uyari?:object}}
     */
    ekle({ l, w, h, renkId, adet }) {
      const fiyat = guncelBirimFiyat(l, w, h, renkId);
      if (!fiyat.gecerli) return { eklendi: false, birlesik: false, adet: 0, sebep: fiyat.sebep };

      const normal = adediNormalizeEt(adet);
      const varOlan = kalemler.find(
        (k) => k.l === l && k.w === w && k.h === h && k.renkId === renkId,
      );

      if (varOlan) {
        /* Toplam da kurala oturtulur: eski/bozuk bir kayıttan gelen adet
           (ör. 75) ile 50 toplanınca 125 gibi kural dışı sayı çıkmasın. */
        const birlesikAdet = adediNormalizeEt(varOlan.adet + normal.adet).adet;
        kalemler = kalemler.map((k) =>
          k.id === varOlan.id
            ? { ...k, adet: birlesikAdet, birimFiyat: fiyat.birimFiyat }
            : k,
        );
        bildir({ tip: 'birlesik', id: varOlan.id });
        return { eklendi: true, birlesik: true, adet: birlesikAdet, uyari: normal.duzeltildi ? normal : undefined };
      }

      const kalem = {
        id: yeniId(),
        l, w, h,
        renkId,
        birimFiyat: fiyat.birimFiyat,
        adet: normal.adet,
      };
      kalemler = [...kalemler, kalem];
      bildir({ tip: 'eklendi', id: kalem.id });
      return {
        eklendi: true,
        birlesik: false,
        adet: kalem.adet,
        uyari: normal.duzeltildi ? normal : undefined,
      };
    },

    /**
     * Adet değiştirir. Geçersiz girdi SESSİZCE yutulmaz: normalize edilip
     * raporlanır, böylece arayüz kısa uyarı gösterebilir.
     * @returns {{degisti:boolean, adet:number, duzeltildi:boolean, sebep:string}}
     */
    adetAyarla(id, hamAdet) {
      const kalem = kalemler.find((k) => k.id === id);
      if (!kalem) return { degisti: false, adet: 0, duzeltildi: false, sebep: 'yok' };
      const normal = adediNormalizeEt(hamAdet);
      if (normal.adet === kalem.adet) {
        return { degisti: false, adet: kalem.adet, duzeltildi: normal.duzeltildi, sebep: normal.sebep };
      }
      kalemler = kalemler.map((k) => (k.id === id ? { ...k, adet: normal.adet } : k));
      bildir({ tip: 'adet', id });
      return { degisti: true, adet: normal.adet, duzeltildi: normal.duzeltildi, sebep: normal.sebep };
    },

    /** Bir adım artır (50'lik). */
    adetArtir(id) {
      const kalem = kalemler.find((k) => k.id === id);
      if (!kalem) return null;
      return this.adetAyarla(id, adetArtir(kalem.adet));
    },

    /** Bir adım azalt; alt sınırdayken null döner (arayüz silme akışına geçer). */
    adetAzalt(id) {
      const kalem = kalemler.find((k) => k.id === id);
      if (!kalem) return null;
      const yeni = adetAzalt(kalem.adet);
      if (yeni === null) return null;
      return this.adetAyarla(id, yeni);
    },

    /**
     * Kalemi siler ve geri alınabilir kayıt bırakır.
     * @returns {{silindi:boolean, kayit:object|null}}
     */
    cikar(id, { geriAlinabilir: tut = true } = {}) {
      const kalem = kalemler.find((k) => k.id === id);
      if (!kalem) return { silindi: false, kayit: null };
      const konum = kalemler.indexOf(kalem);
      kalemler = kalemler.filter((k) => k.id !== id);
      const kayit = tut ? { kalem: { ...kalem }, konum } : null;
      geriAlinabilir = kayit;
      bildir({ tip: 'silindi', id });
      return { silindi: true, kayit };
    },

    /** Son silinen kalemi aynı sıraya geri koyar. */
    geriAl(istek) {
      const kayit = istek ?? geriAlinabilir;
      if (!kayit?.kalem) return false;
      const { kalem, konum } = kayit;
      /* Aradan geçen sürede fiyat değişmiş olabilir → güncel fiyatla dön. */
      const fiyat = guncelBirimFiyat(kalem.l, kalem.w, kalem.h, kalem.renkId);
      if (!fiyat.gecerli) return false;
      const geri = { ...kalem, birimFiyat: fiyat.birimFiyat, id: yeniId() };
      const kopya = [...kalemler];
      kopya.splice(Math.min(konum ?? kopya.length, kopya.length), 0, geri);
      kalemler = kopya;
      geriAlinabilir = null;
      bildir({ tip: 'geri-alindi', id: geri.id });
      return true;
    },

    /** Kalemin rengini değiştirir (aynı ölçüde üretilen renklerden biriyle). */
    renkDegistir(id, renkId) {
      const kalem = kalemler.find((k) => k.id === id);
      if (!kalem) return { degisti: false, sebep: 'kalem-yok' };
      const fiyat = guncelBirimFiyat(kalem.l, kalem.w, kalem.h, renkId);
      if (!fiyat.gecerli) return { degisti: false, sebep: fiyat.sebep };
      /* Aynı ölçü+renk başka satırda varsa satırlar birleşir (tekrar satır yok). */
      const cakisan = kalemler.find(
        (k) => k.id !== id && k.l === kalem.l && k.w === kalem.w && k.h === kalem.h && k.renkId === renkId,
      );
      if (cakisan) {
        kalemler = kalemler
          .filter((k) => k.id !== id)
          .map((k) =>
            k.id === cakisan.id ? { ...k, adet: k.adet + kalem.adet, birimFiyat: fiyat.birimFiyat } : k,
          );
        bildir({ tip: 'birlesti', id: cakisan.id });
        return { degisti: true, sebep: 'birlesti' };
      }
      kalemler = kalemler.map((k) =>
        k.id === id ? { ...k, renkId, birimFiyat: fiyat.birimFiyat } : k,
      );
      bildir({ tip: 'renk', id });
      return { degisti: true, sebep: 'tamam' };
    },

    temizle() {
      kalemler = [];
      geriAlinabilir = null;
      bildir({ tip: 'temizlendi' });
    },

    /** Fiyat matrisi değiştiğinde tüm satırları güncel fiyatla tazeler. */
    fiyatlariTazele() {
      kalemler = kalemler.map((k) => {
        const f = guncelBirimFiyat(k.l, k.w, k.h, k.renkId);
        return f.gecerli ? { ...k, birimFiyat: f.birimFiyat } : k;
      });
      bildir({ tip: 'tazele' });
    },

    ozet() {
      return sepetOzeti(kalemler);
    },

    olcuyaGoreGrupla() {
      const anahtar = (k) => `${k.l}×${k.w}×${k.h}`;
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
