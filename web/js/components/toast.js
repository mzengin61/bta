/**
 * js/components/toast.js — Kısa bildirim (toast)
 */
import { el } from '../lib/dom.js';
import { duyur } from '../lib/bildirim.js';

export function toastBileseniOlustur() {
  const kutu = el('cartToast');
  // Toast kutusu kendisi canlı bölge olmasın; tek merkezi bölge kullanılır.
  if (kutu) kutu.removeAttribute('aria-live');
  const metin = el('cartToastMsg');
  const GIZLI = ['opacity-0', 'pointer-events-none', '-translate-y-4'];
  let zaman = null;

  /** @param {string} mesaj */
  function goster(mesaj) {
    if (!kutu) return;
    if (metin) metin.textContent = mesaj;
    // Görsel toast + ekran okuyucu duyurusu tek yerden (aria-live polite).
    duyur(mesaj);
    kutu.classList.remove(...GIZLI);
    clearTimeout(zaman);
    zaman = setTimeout(() => kutu.classList.add(...GIZLI), 2800);
  }

  return { goster };
}
