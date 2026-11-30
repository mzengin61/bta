/**
 * js/lib/dom.js — Küçük DOM yardımcıları (durum tutmaz)
 */

/** id ile tek eleman; yoksa null. */
export function el(id) {
  return document.getElementById(id);
}

/** Sorgu; yoksa null. */
export function sec(secici, kok = document) {
  return kok.querySelector(secici);
}

/** Sorgu; tüm eşleşmeler dizi olarak. */
export function secHepsi(secici, kok = document) {
  return Array.from(kok.querySelectorAll(secici));
}

/**
 * Sınıf listesini tek seferde değiştirir.
 * @param {Element} dugum
 * @param {{ekle?:string[], cikar?:string[], degistir?:Record<string,boolean>}} islem
 */
export function siniflariAyarla(dugum, { ekle = [], cikar = [], degistir = {} } = {}) {
  if (!dugum || !dugum.classList) return;
  if (cikar.length) dugum.classList.remove(...cikar);
  if (ekle.length) dugum.classList.add(...ekle);
  for (const [sinif, acik] of Object.entries(degistir)) dugum.classList.toggle(sinif, Boolean(acik));
}

/** HTML kaçışı — şablonlara kullanıcı/veri metni basarken. */
export function kacis(metin) {
  return String(metin).replace(/[&<>"']/g, (k) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[k]));
}

/** Elemanı görünür/gizli tutar (hidden niteliği). */
export function gizle(dugum, gizli = true) {
  if (dugum) dugum.hidden = Boolean(gizli);
}

/** Saniye kadar sonra fn çalıştır; önceki zamanlayıcıyı iptal eder. */
export function gecikmeli(fn, ms) {
  let zaman = null;
  return () => {
    clearTimeout(zaman);
    zaman = setTimeout(fn, ms);
  };
}
