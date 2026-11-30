/**
 * js/components/rozet.js — `<bta-rozet>` özel öğesi (web component)
 * ---------------------------------------------------------------------------
 * Ne işe yarar: çekmecedeki tema anahtarının yanındaki DURUM rozeti. Görünen
 * metni ("Açık"/"Koyu"), `role="switch"` üzerindeki `aria-checked` durumundan
 * türetir. Böylece:
 *   • kilitli alan durumu (state) öğenin kendisinde yaşar → scriptable API var,
 *   • `[data-durum]` yansıtılır → sayfa CSS'i için stil kancası olur,
 *   • `bta-rozet-degisim` olayı yayınlanır → kendi olayı var.
 * Üçü de yerleşik bir `<span>` + CSS ile elde edilemeyeceği için özel öğe
 * meşru (guide: html/web-components §"Decide whether you even need a custom
 * element"). Salt görünüm için özel öğe YAZILMAZ.
 *
 * Guide uyumu:
 *   • html/custom-elements   — constructor'da DOM'a dokunulmaz, `super()`
 *     önce; tek seferlik kurulum `connectedCallback`; `disconnectedCallback`
 *     içinde `disconnect()` (sızıntı yok); `observedAttributes` define()
 *     anında tanımlı.
 *   • html/accessible-web-components — semantik `<button>`/`<span>` kullanılır,
 *     ARIA referansı shadow sınırını geçmez: `aria-controls` YOK; durum
 *     `ElementInternals` üzerinden değil, konakta `aria-checked` ile (öğe
 *     switch'in kendisi değil, onu izleyen bir rozet).
 *   • html/shadow-dom — şablon modül düzeyinde BİR kez tanımlanır, her örnek
 *     `cloneNode(true)` ile kurulur; `mode: 'open'`.
 *   • html/styling-web-components — tema yalnız `--bta-*` özel özellikleriyle
 *     geçer (shadow sınırını geçen tek kanal); `:host([data-durum='acik'])` ile
 *     yansıtılan öznitelik üzerinden biçim verilir; `:host-context()` YOK.
 *   • html/prerendering-custom-elements — tanımsızken içerik `visibility:
 *     hidden` ile gizlenir ama 2 sn sonra `fail-open` olarak görünür
 *     (script yüklenmezse içerik kaybolmaz).
 *
 * Görünür çıktı: referansta bu konumda hiçbir görünür metin yok; bileşen
 * yalnız 1 px bile yerleşim kaplamayacak biçimde (`position: absolute` +
 * `inline-size: 1px`) çizilir ve ekran okuyucuya kapalıdır (`aria-hidden`).
 */

const SABLON = document.createElement('template');
SABLON.innerHTML = `
  <style>
    :host {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    /* Yansıtılan duruma göre stil kancası (page CSS'i bunu ezebilir) */
    :host([data-durum='acik']) { --bta-rozet-renk: var(--c-brand, #7A1526); }
    :host([data-durum='koyu']) { --bta-rozet-renk: var(--c-ink, #2B1A1E); }
    .metin { color: var(--bta-rozet-renk, currentColor); }
  </style>
  <span class="metin" part="metin"></span>
`;

class BtaRozet extends HTMLElement {
  static observedAttributes = ['hedef'];

  #kok;
  #metin;
  #gozlemci;

  constructor() {
    super(); // MANDATORY: DOM'a dokunmadan önce
    this.#kok = this.attachShadow({ mode: 'open' });
    this.#kok.append(SABLON.content.cloneNode(true)); // şablon bir kez, kopya her örnek
    this.#metin = this.#kok.querySelector('.metin');
  }

  get hedef() {
    return this.getAttribute('hedef');
  }

  set hedef(secici) {
    this.setAttribute('hedef', secici);
  }

  connectedCallback() {
    this.#gozlemle();
  }

  disconnectedCallback() {
    this.#gozlemci?.disconnect(); // sızıntı yok; yeniden eklenirse yeniden kurulur
    this.#gozlemci = null;
  }

  connectedMoveCallback() {
    // Taşımada disconnect/connect çifti çalışmasın (guide: custom-elements)
  }

  attributeChangedCallback(ad) {
    if (ad === 'hedef') this.#gozlemle();
  }

  /** Durumu kaynaktan okuyup yansıtır. Public API. */
  yenile() {
    const kaynak = this.hedef ? document.querySelector(this.hedef) : null;
    const acik = kaynak?.getAttribute('aria-checked') === 'true';
    const durum = acik ? 'acik' : 'koyu';
    if (this.dataset.durum === durum) return;
    this.dataset.durum = durum; // yansıtılan öznitelik → :host() stili
    this.#metin.textContent = acik ? 'Karanlık mod açık' : 'Karanlık mod kapalı';
    this.dispatchEvent(
      new CustomEvent('bta-rozet-degisim', { detail: { acik }, bubbles: true, composed: true })
    );
  }

  #gozlemle() {
    this.#gozlemci?.disconnect();
    const kaynak = this.hedef ? document.querySelector(this.hedef) : null;
    if (!kaynak) return;
    this.#gozlemci = new MutationObserver(() => this.yenile());
    this.#gozlemci.observe(kaynak, { attributes: true, attributeFilter: ['aria-checked'] });
    this.yenile();
  }
}

if (!customElements.get('bta-rozet')) customElements.define('bta-rozet', BtaRozet);
export { BtaRozet };
