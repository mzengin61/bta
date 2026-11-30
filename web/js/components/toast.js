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
  /** @type {HTMLButtonElement|null} */
  let eylemDugmesi = null;

  /* Toast'ın içine eylem düğmesi (ör. "Sepeti gör", "Geri al") eklenebilsin
     diye bir kap oluşturulur. Buton DOM'da hazır durur, gerekmedikçe gizli. */
  function eylemKabi() {
    if (!kutu) return null;
    let kap = kutu.querySelector('[data-toast-action]');
    if (!kap) {
      kap = document.createElement('button');
      kap.type = 'button';
      kap.setAttribute('data-toast-action', '');
      kap.className = 'bta-toast-action';
      kap.hidden = true;
      kutu.append(kap);
    }
    return kap;
  }

  function temizle() {
    clearTimeout(zaman);
    if (eylemDugmesi) eylemDugmesi.hidden = true;
    eylemDugmesi = null;
  }

  function goster(mesaj, { sure = 2800 } = {}) {
    if (!kutu) return;
    if (metin) metin.textContent = mesaj;
    // Görsel toast + ekran okuyucu duyurusu tek yerden (aria-live polite).
    duyur(mesaj);
    kutu.classList.remove(...GIZLI);
    temizle();
    zaman = setTimeout(() => kutu.classList.add(...GIZLI), sure);
  }

  /**
   * Süreli, eylem düğmeli bildirim (tek kullanım: "Geri al").
   * Düğmeye basınca bildirim kapanır ve eylem çalışır.
   */
  function gosterKalici(mesaj, { etiket, eylem, sure = 5000 }) {
    if (!kutu) return;
    if (metin) metin.textContent = mesaj;
    duyur(mesaj);
    kutu.classList.remove(...GIZLI);
    clearTimeout(zaman);

    const dugme = eylemKabi();
    if (dugme) {
      dugme.textContent = etiket;
      dugme.hidden = false;
      /* Zamanlayıcıyı sıfırlamak için düğmeyi klonlayıp değiştiriyoruz. */
      const yeni = dugme.cloneNode(true);
      dugme.replaceWith(yeni);
      yeni.addEventListener('click', () => {
        yeni.hidden = true;
        kutu.classList.add(...GIZLI);
        eylem?.();
      });
      eylemDugmesi = yeni;
    }

    zaman = setTimeout(() => {
      kutu.classList.add(...GIZLI);
      if (eylemDugmesi) eylemDugmesi.hidden = true;
    }, sure);
  }

  /**
   * Kalıcı olmayan, eylem düğmeli bildirim: süre dolunca kendiliğinden kapanır.
   * "Sepete eklendi · Sepeti gör" bunu kullanır.
   */
  function gosterEylemli(mesaj, { etiket, eylem, sure = 5000 }) {
    gosterKalici(mesaj, { etiket, eylem, sure });
  }

  return { goster, gosterKalici, gosterEylemli };
}
