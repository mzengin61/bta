/**
 * ============================================================================
 *  js/config/katalog-fiyat.js
 *  Katalog kartlarındaki fiyatları js/data/fiyatlar.js ile SENKRON tutar.
 * ============================================================================
 *
 *  Neden: HTML'deki fiyatlar (data-kraft / data-beyaz / data-renkli) yalnızca
 *  başlangıç değeridir. Tek doğru kaynak js/data/fiyatlar.js'tir.
 *
 *  Bu modül:
 *   1. Her `data-l/w/h` taşıyan .size-card kartını fiyat verisiyle eşleştirir,
 *   2. Kart içindeki fiyat kutularını (bta-price-kraft / -white / -color) günceller,
 *   3. Veride olup HTML'de olmayan ölçü için kart üretir,
 *   4. HTML'de olup veride olmayan kartı gizler (tek kaynak ilkesi),
 *   5. Kartın data-kraft/beyaz/renkli niteliklerini de tazeler (konfigüratör okur).
 *
 *  Böylece fiyat değişikliği için tek dosya düzenlenir: js/data/fiyatlar.js
 */
import { OLCULER, VARYANTLAR, birimFiyat, olcuEtiketi } from '../data/fiyatlar.js';
import { paraBicimle } from '../lib/para.js';
import { isBolu } from '../lib/is-zamanlayici.js';

const SECICI = {
  kart: '.size-card',
  fiyatKutusu: '.bta-price-box',
  fiyatDeger: '.font-label-md',
};

/** Kart içindeki fiyat kutularının sınıf eşlemesi */
const KUTU_SINIFI = {
  kraft: 'bta-price-kraft',
  beyaz: 'bta-price-white',
  renkli: 'bta-price-color',
};

/** Veri anahtarı → HTML data-* niteliği */
const DATA_NITELIGI = { kraft: 'data-kraft', beyaz: 'data-beyaz', renkli: 'data-renkli' };

/**
 * Bir katalog kartını veriyle eşleştir.
 * Önce boyutlara bakar; kart üretilirken data-olcu-id de yazılır.
 * @param {HTMLElement} kart
 */
function kartinOlcusu(kart) {
  const id = kart.getAttribute('data-olcu-id');
  if (id) return OLCULER.find((o) => o.id === id) ?? null;
  const l = Number(kart.getAttribute('data-l'));
  const w = Number(kart.getAttribute('data-w'));
  const h = Number(kart.getAttribute('data-h'));
  return OLCULER.find((o) => o.l === l && o.w === w && o.h === h) ?? null;
}

/**
 * Kartın fiyat kutularını günceller.
 * @param {HTMLElement} kart
 * @param {typeof OLCULER[number]} olcu
 */
function kartFiyatlariniYaz(kart, olcu) {
  for (const varyant of VARYANTLAR) {
    const fiyat = birimFiyat(olcu, varyant.anahtar);

    // Konfigüratörün okuduğu data-* nitelikleri
    kart.setAttribute(DATA_NITELIGI[varyant.anahtar], fiyat === null ? 'null' : String(fiyat));

    const kutu = kart.querySelector(`.${KUTU_SINIFI[varyant.anahtar]}`);
    if (!kutu) continue;

    const deger = kutu.querySelector(SECICI.fiyatDeger);
    if (!deger) continue;

    if (fiyat === null) {
      /* Üretilmeyen varyant: tablodaki gibi "—" (CSS'te soluk kesikli kutu).
         Ekran okuyucu "yok" duyar: görsel işaret tek başına anlam taşımaz. */
      deger.textContent = '—';
      deger.setAttribute('aria-label', 'Bu ölçüde üretilmiyor');
      kutu.setAttribute('data-yok', 'true');
      kutu.setAttribute('title', `${varyant.etiket} bu ölçüde üretilmiyor`);
    } else {
      deger.textContent = paraBicimle(fiyat);
      kutu.removeAttribute('data-yok');
      deger.removeAttribute('aria-label');
      kutu.removeAttribute('title');
    }
  }

  // Kart erişilebilir adı: ölçü + başlangıç fiyatı
  const ilkFiyat = birimFiyat(olcu, 'kraft') ?? birimFiyat(olcu, 'beyaz');
  if (ilkFiyat !== null) {
    kart.setAttribute('data-baslangic-fiyat', String(ilkFiyat));
    const etiket = kart.querySelector('[data-olcu-etiket]');
    if (etiket) etiket.textContent = olcuEtiketi(olcu);
  }
}

/**
 * HTML'de kartı olmayan ölçüler için kart üretir (yeni ölçü eklemek kolay olsun).
 * Mevcut bir kartın yapısını şablon olarak kullanır — Tailwind sınıfları korunur.
 * @param {HTMLElement} liste  #boxSizeList
 * @param {typeof OLCULER[number]} olcu
 * @returns {HTMLElement}
 */
function kartUret(liste, olcu) {
  const sablon = liste.querySelector(SECICI.kart);
  if (!sablon) throw new Error('Katalog kartı şablonu bulunamadı (#boxSizeList .size-card)');

  const kart = sablon.cloneNode(true);
  kart.setAttribute('data-l', String(olcu.l));
  kart.setAttribute('data-w', String(olcu.w));
  kart.setAttribute('data-h', String(olcu.h));
  kart.setAttribute('data-olcu-id', olcu.id);
  kart.setAttribute('data-allcolors', String(olcu.tumRenkler));
  kart.classList.remove('active');

  const etiket = kart.querySelector('[data-olcu-etiket]');
  if (etiket) etiket.textContent = olcuEtiketi(olcu);

  // Seçim göstergesini sıfırla
  const gosterge = kart.querySelector('.status-indicator');
  if (gosterge) {
    gosterge.className =
      'w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center status-indicator border-2 border-outline-variant';
    gosterge.replaceChildren();
  }

  liste.append(kart);
  return kart;
}

/**
 * Tüm katalog kartlarını fiyat verisiyle senkronize eder.
 * @param {{liste?: HTMLElement}} [secenekler]
 * @returns {{guncellenen:number, uretilen:number, gizlenen:number}}
 */
export async function katalogFiyatlariniSenkronla(secenekler = {}) {
  const liste = secenekler.liste ?? document.getElementById('boxSizeList');
  const sonuc = { guncellenen: 0, uretilen: 0, gizlenen: 0 };
  if (!liste) return sonuc;

  const kartlar = [...liste.querySelectorAll(SECICI.kart)];
  const eslesen = new Set();

  /* Uzun görev bölme (guide: performance/break-up-long-tasks).
     Kart sayısı arttıkça tek bir senkron döngü ana iş parçacığını kilitler;
     dilimler arasında tarayıcıya verim verilir. İlk kartlar senkron işlendiği
     için ilk boya gecikmez; parite testi ilk dilimden sonra da aynıdır. */
  await isBolu(kartlar, (kart) => {
    const olcu = kartinOlcusu(kart);
    if (!olcu) {
      // Veride yok → tek kaynak ilkesi: kart gizlenir
      kart.hidden = true;
      sonuc.gizlenen += 1;
      return;
    }
    kart.hidden = false;
    kart.setAttribute('data-olcu-id', olcu.id);
    kart.setAttribute('data-allcolors', String(olcu.tumRenkler));
    kartFiyatlariniYaz(kart, olcu);
    eslesen.add(olcu.id);
    sonuc.guncellenen += 1;
  }, { dilim: 4 });

  // Veride olup HTML'de olmayan ölçüler için kart üret (o da dilimlenir)
  const eksikler = OLCULER.filter((olcu) => !eslesen.has(olcu.id));
  await isBolu(eksikler, (olcu) => {
    const kart = kartUret(liste, olcu);
    kartFiyatlariniYaz(kart, olcu);
    sonuc.uretilen += 1;
  }, { dilim: 4 });

  // Fiyat kutusu olmayan (ürün aileleri gibi) kartlarda fiyat özeti niteliği kalmasın
  return sonuc;
}

/**
 * Tek bir kartın fiyatlarını tazele (konfigüratörde fiyat değişince).
 * @param {HTMLElement} kart
 */
export function kartFiyatiniTazele(kart) {
  const olcu = kartinOlcusu(kart);
  if (olcu) kartFiyatlariniYaz(kart, olcu);
}

// DOM hazır olduğunda otomatik çalış (modül defer ile yüklendiği için DOM hazırdır)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { void katalogFiyatlariniSenkronla(); }, { once: true });
} else {
  void katalogFiyatlariniSenkronla();
}
