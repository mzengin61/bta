/**
 * ============================================================================
 *  js/data/fiyatlar.js  —  TEK FİYAT KAYNAĞI (kuruş cinsinden)
 * ============================================================================
 *
 *  KURAL: Fiyat SADECE burada yazılır. Kart, sipariş paneli, teknik önizleme,
 *  sepet ve WhatsApp mesajı bu dosyadan okur. HTML'de sabit fiyat YOKTUR
 *  (kartlar açılışta bu dosyadan senkronize edilir: config/katalog-fiyat.js).
 *
 *  Birim: **kuruş** (integer). 3,90 ₺ → 390. Kayan nokta hatası olmaz;
 *  toplamlar `para.js` içindeki `satirTutari()` ile kuruş üzerinden hesaplanır.
 *
 *  Fiyatlar: TL, ADET başına, **KDV HARİÇ**. KDV %20.
 *    Ara toplam = birim × adet
 *    KDV        = ara toplam × 0,20
 *    Genel      = ara toplam + KDV
 *
 *  Ölçü sırası: en (l) × körük (w) × boy (h), cm.
 *  `null` → o renk grubu bu ölçüde ÜRETİLMİYOR (arayüzde "yok" görünür).
 *
 *  Değişiklikten sonra:  node scripts/check-web.mjs
 * ============================================================================
 */

/** KDV oranı (0.20 = %20). */
export const KDV_ORANI = 0.2;

/** Para simgesi ve yerel ayar (Intl biçimlendirmesi için). */
export const PARA_SIMGESI = '₺';
export const YEREL_AYAR = 'tr-TR';

/**
 * Varyant (renk grubu) tanımları — sıra ve etiketler.
 * `anahtar`, her ölçünün `fiyatlar` nesnesindeki alan adıyla eşleşir.
 */
export const VARYANTLAR = Object.freeze([
  { anahtar: 'kraft', etiket: 'Kraft', renk: '#B88B4A', standart: true },
  { anahtar: 'beyaz', etiket: 'Beyaz', renk: '#FFFFFF', standart: true },
  { anahtar: 'renkli', etiket: 'Renkli (11 Renk)', renk: '#974724', standart: false },
]);

/**
 * ÖLÇÜ KATALOĞU — 9 ölçü, tablodaki sırayla.
 *
 * id        : benzersiz kimlik (data-* ve sepet kaydı)
 * l / w / h : en × körük × boy (cm)
 * tumRenkler: true → 11 özel renk de üretilir (Renkli grubu var)
 * fiyatlar  : kuruş cinsinden birim fiyat (KDV hariç) | null
 */
export const OLCULER = Object.freeze([
  { id: '18x8x24', l: 18, w: 8, h: 24, tumRenkler: true, fiyatlar: { kraft: 390, beyaz: 420, renkli: 470 } },
  { id: '25x12x31', l: 25, w: 12, h: 31, tumRenkler: true, fiyatlar: { kraft: 450, beyaz: 510, renkli: 580 } },
  { id: '28x15x30', l: 28, w: 15, h: 30, tumRenkler: false, fiyatlar: { kraft: 490, beyaz: 550, renkli: null } },
  { id: '31x12x41', l: 31, w: 12, h: 41, tumRenkler: true, fiyatlar: { kraft: 500, beyaz: 610, renkli: 710 } },
  { id: '32x20x32', l: 32, w: 20, h: 32, tumRenkler: false, fiyatlar: { kraft: 560, beyaz: 660, renkli: null } },
  { id: '40x12x40', l: 40, w: 12, h: 40, tumRenkler: false, fiyatlar: { kraft: 630, beyaz: 700, renkli: null } },
  { id: '45x15x35', l: 45, w: 15, h: 35, tumRenkler: false, fiyatlar: { kraft: 760, beyaz: 800, renkli: null } },
  { id: '45x15x40', l: 45, w: 15, h: 40, tumRenkler: false, fiyatlar: { kraft: 700, beyaz: 800, renkli: null } },
  { id: '45x15x50', l: 45, w: 15, h: 50, tumRenkler: false, fiyatlar: { kraft: 800, beyaz: 900, renkli: null } },
]);

/** Toptan adet kuralları — adım ve alt sınır tek yerde. */
/**
 * ADET KURALI — TEK KAYNAK.
 *
 * KÖK NEDEN (2026-11-30 bulgusu): burada iki ayrı adım vardı — `adim: 25`
 * (konfigüratör +/-) ve `sepetAdimi: 50` (sepet). Konfigüratörde 75/125
 * üretilebiliyor, sepete 75 olarak yazılıyor, ekranda "50'lik adım" yazıyordu.
 *
 * KURAL: 50'nin katları. `adim` tek doğru alan; `sepetAdimi` yalnız geriye
 * dönük uyum için aynı değere bağlıdır (iki değer ayrışamaz).
 * Adet kuralı `js/lib/sepet-hesap.js → adediNormalizeEt()` içinde uygulanır;
 * ekleme, adet değiştirme, +/- ve localStorage'dan yükleme aynı fonksiyonu çağırır.
 */
export const ADET = Object.freeze({
  varsayilan: 100,
  altSinir: 50,
  adim: 50,
  hizliSecenekler: [50, 100, 250, 500],
  /** @deprecated `adim` kullanın — aynı değere bağlıdır, ayrışamaz. */
  get sepetAdimi() {
    return 50;
  },
});

/* ---------------------------------------------------------------------------
 *  Yardımcılar
 * ------------------------------------------------------------------------- */

/**
 * Kuruş → TL (gösterim/anlaşılırlık için). Hesaplarda kuruş kullanılır.
 * @param {number} kurus
 * @returns {number}
 */
export function kurustanTL(kurus) {
  return Math.round(kurus) / 100;
}

/** Ölçüyü id ile bul. */
export function olcuBul(id) {
  return OLCULER.find((o) => o.id === id) ?? null;
}

/** Ölçüyü boyutlarına göre bul (sepet kaydı ve kalıcı veri uyumu için). */
export function olcuBulBoyut(l, w, h) {
  return OLCULER.find((o) => o.l === l && o.w === w && o.h === h) ?? null;
}

/**
 * Bir ölçüde varyantın birim fiyatı — KURUŞ.
 * @param {object} olcu
 * @param {'kraft'|'beyaz'|'renkli'} varyant
 * @returns {number|null} null → üretilmiyor
 */
export function birimFiyatKurus(olcu, varyant) {
  if (!olcu) return null;
  const fiyat = olcu.fiyatlar[varyant];
  return typeof fiyat === 'number' ? fiyat : null;
}

/**
 * Bir ölçüde varyantın birim fiyatı — TL ondalık.
 * Yalnız gösterim/eski imza uyumu için; hesap kuruşla yapılır.
 */
export function birimFiyat(olcu, varyant) {
  const k = birimFiyatKurus(olcu, varyant);
  return k === null ? null : kurustanTL(k);
}

/** Renk seçimine göre birim fiyat (renkli grubundaki tüm renkler aynı fiyat). */
export function rengeGoreBirimFiyat(olcu, renkId) {
  if (renkId === 'kraft') return birimFiyat(olcu, 'kraft');
  if (renkId === 'beyaz') return birimFiyat(olcu, 'beyaz');
  return birimFiyat(olcu, 'renkli');
}

/** Renk seçimine göre birim fiyat — KURUŞ. */
export function rengeGoreBirimFiyatKurus(olcu, renkId) {
  if (renkId === 'kraft') return birimFiyatKurus(olcu, 'kraft');
  if (renkId === 'beyaz') return birimFiyatKurus(olcu, 'beyaz');
  return birimFiyatKurus(olcu, 'renkli');
}

/** Bir ölçüde satılabilir varyant anahtarları. */
export function satilabilirVaryantlar(olcu) {
  return VARYANTLAR.filter((v) => typeof olcu.fiyatlar[v.anahtar] === 'number').map(
    (v) => v.anahtar,
  );
}

/** "18 × 8 × 24 cm" biçimi. */
export function olcuEtiketi(olcu) {
  return `${olcu.l} × ${olcu.w} × ${olcu.h} cm`;
}

/** Toplam ölçü sayısı (meta/OG metinlerinde "9 standart ölçü" için). */
export const OLCU_SAYISI = OLCULER.length;
