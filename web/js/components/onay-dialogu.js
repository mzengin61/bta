/**
 * js/components/onay-dialogu.js — <dialog> tabanlı onay (sepet/ürün kaldırma)
 * Promise döner: true → sil, false → vazgeç.
 */
import { el } from '../lib/dom.js';

export function onayDialoguOlustur() {
  const dialog = el('cart-confirm');
  if (!dialog) return { sor: async () => false };

  const baslik = el('cart-confirm-title');
  const mesaj = el('cart-confirm-message');
  const silDugmesi = el('cart-confirm-delete');
  const vazgecDugmesi = dialog.querySelector('button[value="cancel"]');

  vazgecDugmesi?.addEventListener('click', () => dialog.close('cancel'));
  silDugmesi?.addEventListener('click', () => dialog.close('delete'));
  dialog.addEventListener('cancel', () => { dialog.returnValue = 'cancel'; });

  /**
   * @param {{baslik:string, mesaj:string, onayMetni:string}} icerik
   * @returns {Promise<boolean>}
   */
  function sor({ baslik: b, mesaj: m, onayMetni }) {
    if (dialog.open) return Promise.resolve(false);
    if (baslik) baslik.textContent = b;
    if (mesaj) mesaj.textContent = m;
    if (silDugmesi) silDugmesi.textContent = onayMetni;
    dialog.returnValue = 'cancel';

    return new Promise((cozum) => {
      dialog.addEventListener('close', () => cozum(dialog.returnValue === 'delete'), { once: true });
      dialog.showModal();
    });
  }

  return { sor };
}
