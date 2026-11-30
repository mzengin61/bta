/**
 * js/components/katalog.js — Ölçü kartları (seçim davranışı)
 * Fiyat yazmaz: kart fiyatları js/config/katalog-fiyat.js tarafından doldurulur.
 */

const AKTIF = ['active', 'border-2', 'border-secondary', 'bg-secondary-fixed/20', 'shadow-sm'];
const PASIF_EK = ['border', 'border-outline-variant/40', 'bg-surface-container-lowest'];
const GOSTERGE_AKTIF = ['bg-secondary', 'text-on-secondary'];
const GOSTERGE_PASIF = ['border-2', 'border-outline-variant'];

/**
 * @param {{host: HTMLElement, onSecim: (boyut:{l:number,w:number,h:number})=>void}} ayar
 */
export function katalogBileseniOlustur({ host, onSecim }) {
  if (!host) return { seciliIsaretle() {}, yenile() {} };

  const kartlar = () => Array.from(host.querySelectorAll('.size-card'));

  function gostergeAyarla(kart, aktif) {
    const gosterge = kart.querySelector('.status-indicator');
    if (!gosterge) return;
    gosterge.classList.remove(...(aktif ? GOSTERGE_PASIF : GOSTERGE_AKTIF));
    gosterge.classList.add(...(aktif ? GOSTERGE_AKTIF : GOSTERGE_PASIF));
    /* Seçim durumu erişilebilirlik ağacına da yazılır (guide: forms/forms §2 —
       görsel durum tek başına yeterli değil). Görünür çıktı değişmez. */
    kart.setAttribute('aria-pressed', String(aktif));
    gosterge.innerHTML = aktif
      ? '<span class="material-symbols-outlined text-[13px] font-bold">check</span>'
      : '';
  }

  function kartDurumu(kart, aktif) {
    kart.classList.remove(...(aktif ? PASIF_EK : AKTIF));
    kart.classList.add(...(aktif ? AKTIF : PASIF_EK));
    gostergeAyarla(kart, aktif);
  }

  /** Verilen ölçüyü işaretler, diğerlerini temizler. */
  function seciliIsaretle({ l, w, h } = {}) {
    let bulunan = null;
    for (const kart of kartlar()) {
      const ayni =
        Number(kart.getAttribute('data-l')) === l &&
        Number(kart.getAttribute('data-w')) === w &&
        Number(kart.getAttribute('data-h')) === h;
      kartDurumu(kart, ayni);
      if (ayni) bulunan = kart;
    }
    return bulunan;
  }

  // Tek dinleyici (delegasyon): yeni üretilen kartlar da otomatik çalışır.
  host.addEventListener('click', (e) => {
    const kart = e.target.closest?.('.size-card');
    if (!kart || !host.contains(kart)) return;
    const boyut = {
      l: Number(kart.getAttribute('data-l')),
      w: Number(kart.getAttribute('data-w')),
      h: Number(kart.getAttribute('data-h')),
    };
    seciliIsaretle(boyut);
    onSecim(boyut);
  });

  return { seciliIsaretle, yenile: () => kartlar() };
}
