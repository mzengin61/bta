/**
 * ============================================================================
 *  js/data/fiyatlar.js  —  TEK FİYAT KAYNAĞI
 *  © Bordo Tasarım Ambalaj - btambalaj.com
 * ============================================================================
 *
 *  Fiyat değiştirmek için SADECE bu dosyayı düzenle.
 *  HTML, CSS ve diğer JS dosyalarında fiyat yazılmaz; her şey buradan okunur.
 *
 *  Kurallar:
 *   • Birim fiyatlar KDV HARİÇ, Türk Lirası (₺) ve ADET başınadır.
 *   • `null`  → o ölçüde o varyant üretilmiyor (arayüzde "yok" görünür).
 *   • Katalog ekranındaki fiyat kutuları bu dosyadan SENKRONİZE edilir
 *     (js/config/katalog-fiyat.js → katalogFiyatlariniSenkronla()).
 *   • Fiyatı 3,90 → 4,25 yapmak için tek yapılacak: `kraft: 4.25`.
 *   • Yeni ölçü eklemek: listeye yeni nesne; arayüzdeki kart da bu veriden üretilir
 *     (kart yoksa js/config/katalog-fiyat.js kartı otomatik oluşturur).
 *
 *  Değişiklikten sonra çalıştır:  node scripts/check-web.mjs
 * ============================================================================
 */

/** KDV oranı (0.20 = %20). Ara toplam, KDV ve genel toplam bu orana göre hesaplanır. */
export const KDV_ORANI = 0.2;

/** Para simgesi ve yerel ayar (Intl biçimlendirmesi için). */
export const PARA_SIMGESI = '₺';
export const YEREL_AYAR = 'tr-TR';

/**
 * Varyant tanımları — pill sırası ve etiketleri.
 * `anahtar`, her ölçünün `fiyatlar` nesnesindeki alan adıyla eşleşir.
 */
export const VARYANTLAR = Object.freeze([
  { anahtar: 'kraft', etiket: 'Kraft', renk: '#B88B4A', standart: true },
  { anahtar: 'beyaz', etiket: 'Beyaz', renk: '#FFFFFF', standart: true },
  { anahtar: 'renkli', etiket: 'Renkli (11 Renk)', renk: '#974724', standart: false },
]);

/**
 * ÖLÇÜ KATALOĞU
 * id        : benzersiz kimlik (data-* ve sepet kaydı için)
 * l/w/h     : cm cinsinden en × derinlik (körük) × boy
 * tumRenkler: true → 13 rengin tamamı üretilir; false → yalnız Kraft + Beyaz
 * fiyatlar  : { kraft, beyaz, renkli } — KDV hariç birim fiyat (₺/adet)
 */
export const OLCULER = Object.freeze([
  { id: '18x8x24', l: 18, w: 8, h: 24, tumRenkler: true, fiyatlar: { kraft: 3.9, beyaz: 4.2, renkli: 4.7 } },
  { id: '25x12x31', l: 25, w: 12, h: 31, tumRenkler: true, fiyatlar: { kraft: 4.5, beyaz: 5.1, renkli: 5.8 } },
  { id: '28x15x30', l: 28, w: 15, h: 30, tumRenkler: false, fiyatlar: { kraft: 4.9, beyaz: 5.5, renkli: null } },
  { id: '31x12x41', l: 31, w: 12, h: 41, tumRenkler: true, fiyatlar: { kraft: 5.0, beyaz: 6.1, renkli: 7.1 } },
  { id: '40x12x40', l: 40, w: 12, h: 40, tumRenkler: false, fiyatlar: { kraft: 6.3, beyaz: 7.0, renkli: null } },
  { id: '32x20x32', l: 32, w: 20, h: 32, tumRenkler: false, fiyatlar: { kraft: 5.6, beyaz: 6.6, renkli: null } },
  { id: '45x15x50', l: 45, w: 15, h: 50, tumRenkler: false, fiyatlar: { kraft: 8.0, beyaz: 9.0, renkli: null } },
]);

/** Toptan adet kuralları — adım ve alt sınır tek yerde. */
export const ADET = Object.freeze({
  varsayilan: 100,
  altSinir: 50,
  adim: 25,
  hizliSecenekler: [50, 100, 250, 500],
  sepetAdimi: 50,
});

/**
 * Ölçüyü id ile bul.
 * @param {string} id  örn. '18x8x24'
 * @returns {(typeof OLCULER)[number] | null}
 */
export function olcuBul(id) {
  return OLCULER.find((o) => o.id === id) ?? null;
}

/**
 * Ölçüyü boyutlarına göre bul (sepet kaydı ve URL uyumu için).
 * @param {number} l
 * @param {number} w
 * @param {number} h
 */
export function olcuBulBoyut(l, w, h) {
  return OLCULER.find((o) => o.l === l && o.w === w && o.h === h) ?? null;
}

/**
 * Bir ölçüde varyantın birim fiyatı.
 * @param {object} olcu
 * @param {'kraft'|'beyaz'|'renkli'} varyant
 * @returns {number|null} null → üretilmiyor
 */
export function birimFiyat(olcu, varyant) {
  if (!olcu) return null;
  const fiyat = olcu.fiyatlar[varyant];
  return typeof fiyat === 'number' ? fiyat : null;
}

/** Renk seçimine göre birim fiyat (renkli renkler aynı fiyatı paylaşır). */
export function rengeGoreBirimFiyat(olcu, renkId) {
  if (renkId === 'kraft') return birimFiyat(olcu, 'kraft');
  if (renkId === 'beyaz') return birimFiyat(olcu, 'beyaz');
  return birimFiyat(olcu, 'renkli');
}

/** Bir ölçüde satılabilir varyant anahtarları. */
export function satilabilirVaryantlar(olcu) {
  return VARYANTLAR.filter((v) => typeof olcu.fiyatlar[v.anahtar] === 'number').map((v) => v.anahtar);
}

/** "18 × 8 × 24 cm" biçimi. */
export function olcuEtiketi(olcu) {
  return `${olcu.l} × ${olcu.w} × ${olcu.h} cm`;
}
