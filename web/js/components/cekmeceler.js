/**
 * js/components/cekmeceler.js — Konfigüratör ve sepet çekmecelerinin açma/kapama yönetimi
 * Aynı anda yalnız bir panel açıktır; geçişlerde bekleyen animasyonlar iptal edilir.
 */
import { el } from '../lib/dom.js';

export function cekmeceleriOlustur({ onKonfiguratorAcildi, onSepetAcildi } = {}) {
  const konfigurator = {
    backdrop: el('orderModalBackdrop'),
    sheet: el('orderModalSheet'),
  };
  const sepet = {
    backdrop: el('cartModalBackdrop'),
    sheet: el('cartModalSheet'),
  };

  const ciftler = [
    [konfigurator, 'config'],
    [sepet, 'cart'],
  ];

  const gizleSiniflari = ['hidden', 'pointer-events-none', 'opacity-0'];
  const gizleSayfaSinifi = 'translate-y-full';

  function panelAyarla(panel) {
    for (const [hedef, ad] of ciftler) {
      const aktif = panel === ad;
      gizleSiniflari.forEach((s) => hedef.backdrop?.classList.toggle(s, !aktif));
      hedef.sheet?.classList.toggle(gizleSayfaSinifi, !aktif);
      /* Masaüstünde panel sağdan kayar (CSS `translateX`); yön sınıfı
         burada verilir ki CSS tek başına karar vermesin. */
      hedef.sheet?.classList.toggle('bta-panel-acik', aktif);
    }
    document.documentElement.classList.toggle('bta-panel-open', Boolean(panel));
  }

  function konfiguratorAc() {
    onKonfiguratorAcildi?.();
    panelAyarla('config');
  }

  function konfiguratorKapat() {
    if (konfigurator.backdrop?.classList.contains('hidden')) return;
    panelAyarla(null);
  }

  function sepetAc() {
    onSepetAcildi?.();
    panelAyarla('cart');
  }

  function sepetKapat() {
    if (sepet.backdrop?.classList.contains('hidden')) return;
    panelAyarla(null);
  }

  /* Kapatma düğmeleri ve arka plan tıklaması */
  el('closeOrderModalBtn')?.addEventListener('click', konfiguratorKapat);
  el('closeCartModalBtn')?.addEventListener('click', sepetKapat);

  konfigurator.backdrop?.addEventListener('click', (e) => {
    if (e.target === konfigurator.backdrop) konfiguratorKapat();
  });
  sepet.backdrop?.addEventListener('click', (e) => {
    if (e.target === sepet.backdrop) sepetKapat();
  });

  /* Paneller arası geçiş düğmeleri */
  el('openCartFromConfigBtn')?.addEventListener('click', sepetAc);
  el('continueShoppingBtn')?.addEventListener('click', sepetKapat);
  el('cartEmptyConfigureBtn')?.addEventListener('click', () => {
    sepetKapat();
    konfiguratorAc();
  });
  el('openModalFromPreviewBtn')?.addEventListener('click', konfiguratorAc);

  /* Escape ile kapatma (diğer tüm panelleri de kapsar) */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!konfigurator.backdrop?.classList.contains('hidden')) konfiguratorKapat();
    else if (!sepet.backdrop?.classList.contains('hidden')) sepetKapat();
  });

  return { konfiguratorAc, konfiguratorKapat, sepetAc, sepetKapat };
}
