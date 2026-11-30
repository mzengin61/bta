/**
 * ============================================================================
 *  js/lib/guvenli-html.js — Güvenilmeyen HTML'i güvenli DOM'a çevirme
 * ============================================================================
 *  Guide: security/sanitize-untrusted-html
 *    • Yerleşik **Sanitizer API** varsa `element.setHTML(markup, {sanitizer})`
 *      tek adımda ayrıştırır + temizler (tarayıcı optimizasyonlu, context'e
 *      duyarlı). `innerHTML`'e güvenilmeyen metin asla verilmez.
 *    • Sanitizer API yoksa **kısıtlı biçimlendirme ayrıştırıcı** devreye girer:
 *      yalnız izinli etiket/öznitelik kümesi üretilir, metin düğümleri
 *      `textContent` ile yazılır. `innerHTML` yedeği BİLİNÇLİ olarak yok —
 *      "temizle" diye bir şey yapmıyoruz, doğrudan güvenli DOM kuruyoruz.
 *
 *  Bu projede şablonlar sabit kod metinlerinden gelir (kullanıcı girdisi
 *  yok); yine de HTML üreten her çağrı bu modülden geçer ki ileride dinamik
 *  içerik eklenirse güvenlik açığı doğmasın.
 */

/* Kısıtlı yedek ayrıştırıcının izin listesi: yalnız satır içi biçimlendirme. */
const IZINLI_ETIKET = new Set([
  'SPAN', 'STRONG', 'B', 'I', 'EM', 'SMALL', 'BR', 'P', 'DIV', 'DIALOG', 'BUTTON', 'A',
  'LABEL', 'INPUT', 'SVG', 'PATH', 'USE',
]);

const IZINLI_OZNITELIK = new Set([
  'class', 'id', 'title', 'role', 'type', 'for',
  'aria-label', 'aria-hidden', 'aria-live', 'aria-describedby', 'aria-invalid',
  'aria-current', 'aria-expanded', 'aria-controls', 'hidden',
  'data-id', 'data-action', 'data-qty', 'data-color', 'data-name', 'data-hex',
  'data-renk', 'data-kalem', 'data-color-picker',
  /* Sepet adet girdisi: sayı alanı. `value`/`min`/`step` yalnız sayısal
     içerik taşır; `on*` olay işleyicileri zaten yasak. */
  'value', 'min', 'max', 'step', 'inputmode', 'name',
  'viewbox', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin',
  'width', 'height', 'd', 'href', 'style',
]);

/* `style` yalnız renk/kenarlık gibi zararsız bildirimler için (renk swatch'ı);
   davranış değiştiren özellikler (position/url/expression) reddedilir. */
const GUVENLI_STIL = /^(background-color|border-color|color)\s*:\s*[^;"'<>]{1,60};?$/i;

/** Güvenli olmayan bir öznitelik değeri mi? */
function oznitelikGuvenli(ad, deger) {
  const anahtar = ad.toLowerCase();
  if (!IZINLI_OZNITELIK.has(anahtar)) return false;
  if (anahtar.startsWith('on')) return false; // olay işleyicileri yasak
  if (anahtar === 'href') return !/^\s*(javascript|data|vbscript):/i.test(deger);
  if (anahtar === 'style') {
    return deger
      .split(';')
      .map((d) => d.trim())
      .filter(Boolean)
      .every((d) => GUVENLI_STIL.test(d));
  }
  return true;
}

/**
 * Kısıtlı yedek ayrıştırıcı: markuptan YALNIZ izinli düğümleri üretir.
 * @param {string} markup
 * @returns {DocumentFragment}
 */
function kisitliAyristir(markup) {
  const sablon = document.createElement('template');
  sablon.innerHTML = String(markup); // ayrıştırma; hiçbir şey belgeye bağlanmaz
  const cikti = document.createDocumentFragment();

  const kopyala = (kaynak, hedef) => {
    for (const dugum of kaynak.childNodes) {
      if (dugum.nodeType === Node.TEXT_NODE) {
        hedef.append(document.createTextNode(dugum.textContent));
        continue;
      }
      if (dugum.nodeType !== Node.ELEMENT_NODE) continue;
      if (!IZINLI_ETIKET.has(dugum.tagName)) continue; // script/style/iframe... düşer

      const yeni = document.createElementNS(dugum.namespaceURI, dugum.tagName.toLowerCase());
      for (const { name, value } of [...dugum.attributes]) {
        if (oznitelikGuvenli(name, value)) yeni.setAttribute(name, value);
      }
      kopyala(dugum, yeni);
      hedef.append(yeni);
    }
  };

  kopyala(sablon.content, cikti);
  return cikti;
}

/**
 * Güvenilmeyen markup'ı hedefe yazar.
 * @param {Element} hedef
 * @param {string} markup
 * @returns {Element} hedef
 */
export function guvenliYaz(hedef, markup) {
  if (!hedef) return hedef;
  const metin = String(markup ?? '');

  /* 1) Tercih edilen yol: Sanitizer API (context'e duyarlı, tarayıcı hızında).
        `setHTML` yoksa veya fırlatırsa yedeğe düşülür. */
  if (typeof hedef.setHTML === 'function') {
    try {
      hedef.setHTML(metin);
      return hedef;
    } catch {
      /* aşağıdaki yedeğe düş */
    }
  }

  /* 2) Yedek: kısıtlı ayrıştırıcı. `innerHTML`'e güvenilmeyen metin verilmez. */
  hedef.replaceChildren(kisitliAyristir(metin));
  return hedef;
}

/** Test edilebilir saf yardımcı: markup → güvenli DocumentFragment. */
export function guvenliParca(markup) {
  return kisitliAyristir(markup);
}
