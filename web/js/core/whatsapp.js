/* © Bordo Tasarım Ambalaj - btambalaj.com | btambalajcom-7f3a */
/* WhatsApp numarası + mesaj kalıbı */
/* © Bordo Tasarım Ambalaj - btambalaj.com */
/* İz: btambalajcom-7f3a */
(function () {
  'use strict';

  /* Numara ve mesaj kalıbı tek yerde. Değer `bilgi-deposu/urun-bilgisi.md` ile doğrulanır. */
  const NUMARA = '905339609391';
  const VARSAYILAN = 'Merhaba, ambalaj ürünleriniz hakkında bilgi ve fiyat almak istiyorum.';

  function sayfaUrunBilgisi() {
    const kaynak = document.querySelector('main[data-urun], body[data-urun], [data-sayfa-urun]');
    if (!kaynak) return { urun: '', olcu: '' };
    return {
      urun: kaynak.dataset.urun || kaynak.dataset.sayfaUrun || '',
      olcu: kaynak.dataset.olcu || kaynak.dataset.sayfaOlcu || ''
    };
  }

  function baglanti(mesaj, urun, olcu) {
    if (!NUMARA) return null;
    let metin = mesaj || VARSAYILAN;
    if (urun) {
      metin = 'Merhaba, ' + urun + (olcu ? ' (' + olcu + ')' : '') +
        ' hakkında bilgi ve fiyat almak istiyorum.';
    }
    return 'https://wa.me/' + NUMARA + '?text=' + encodeURIComponent(metin);
  }

  function baslat() {
    const sayfa = sayfaUrunBilgisi();
    const baglantilar = [].slice.call(document.querySelectorAll('a[data-wa]'));
    baglantilar.forEach(function (a) {
      const urun = a.dataset.urun || (!a.dataset.waMesaj ? sayfa.urun : '');
      const olcu = a.dataset.olcu || (!a.dataset.waMesaj ? sayfa.olcu : '');
      const adres = baglanti(a.dataset.waMesaj, urun, olcu);
      if (!adres) {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled', 'true');
        a.setAttribute('tabindex', '-1');
        console.warn('[whatsapp] Numara tanımlı değil; bağlantı pasif.');
        return;
      }
      a.href = adres;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
  }

  window.BTAWhatsApp = { baglanti: baglanti, baslat: baslat, NUMARA: NUMARA };
  if (window.__btaParcalarHazir) baslat();
  else window.addEventListener('bta:parcalar-hazir', baslat, { once: true });
})();
