/* © Bordo Tasarım Ambalaj - btambalaj.com | btambalajcom-7f3a */
/* Alan adı izi + pasif bağlantılar */
/* © Bordo Tasarım Ambalaj - btambalaj.com */
/* İz: btambalajcom-7f3a */
(function () {
  'use strict';

  const IZ = 'btambalajcom-7f3a';
  const IZINLI_ALANLAR = ['btambalaj.com', 'www.btambalaj.com', 'localhost', '127.0.0.1'];

  /* ---- 1. Sahiplik izi: yalnız uyarı; sayfa engellenmez ---- */
  if (!IZINLI_ALANLAR.includes(location.hostname)) {
    console.warn('[iz] İzinli olmayan alan adı: ' + location.hostname + ' · iz: ' + IZ);
  }

  /* ---- 2. Ortak parçalar (paralel ve iç içe destekli) ---- */
  async function parcalariYukle() {}

  /* ---- 3. Pasif (yakında) bağlantılar tıklanmaz ve sekme dışıdır ---- */
  function pasifBaglantilar() {
    const pasifler = [].slice.call(document.querySelectorAll('a[aria-disabled="true"]'));
    pasifler.forEach(function (a) {
      if (!a.hasAttribute('tabindex')) a.setAttribute('tabindex', '-1');
    });
    document.addEventListener('click', function (e) {
      const a = e.target.closest ? e.target.closest('a[aria-disabled="true"]') : null;
      if (a) e.preventDefault();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const a = e.target.closest ? e.target.closest('a[aria-disabled="true"]') : null;
      if (a) e.preventDefault();
    });
  }

  /* ---- 3b. Aktif sayfa bağlantısını URL'ye göre dinamik işaretle ---- */
  function yolNorm(yol) {
    let p = (yol || '/').replace(/\/index\.html$/i, '/');
    if (!p.startsWith('/')) p = '/' + p;
    if (p.length > 1 && !p.endsWith('/')) p += '/';
    return p;
  }

  function aktifBaglantiIsaretle() {
    const suAn = yolNorm(location.pathname);
    const kapsayicilar = document.querySelectorAll('.core-nav a[href], .core-drawer__nav a[href], .core-bottomnav a[href], #fl a[href]');
    [].slice.call(kapsayicilar).forEach(function (a) {
      if (a.getAttribute('aria-disabled') === 'true') return;
      const ham = a.getAttribute('href') || '';
      if (!ham || ham.startsWith('#') || ham.includes('#') || ham.startsWith('http') || ham.startsWith('mailto:') || ham.startsWith('tel:')) {
        a.removeAttribute('aria-current');
        return;
      }
      if (yolNorm(ham) === suAn) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }

  /* Üst menüde aynı anda tek panel; dışarı tıklama ve Escape ile kapatma. */
  function ustMenuBaglan() {
    const menuler = [].slice.call(document.querySelectorAll('.core-nav__acilir'));
    if (!menuler.length) return;
    function kapat(haric) {
      menuler.forEach(function (menu) {
        if (menu !== haric) menu.open = false;
      });
    }
    menuler.forEach(function (menu) {
      menu.addEventListener('toggle', function () {
        if (menu.open) kapat(menu);
      });
    });
    document.addEventListener('click', function (e) {
      const hedef = e.target;
      const menu = menuler.find(function (oge) { return oge.contains(hedef); });
      if (!menu) { kapat(); return; }
      const ozet = hedef.closest ? hedef.closest('summary') : null;
      if (ozet && ozet.parentElement === menu) { kapat(menu); return; }
      const baglanti = hedef.closest ? hedef.closest('a[href]') : null;
      if (baglanti && baglanti.getAttribute('aria-disabled') !== 'true') kapat();
    });
    document.addEventListener('focusin', function (e) {
      if (!menuler.some(function (menu) { return menu.contains(e.target); })) kapat();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      const acik = menuler.find(function (menu) { return menu.open; });
      if (!acik) return;
      e.preventDefault();
      kapat();
      const ozet = acik.querySelector('summary');
      if (ozet) ozet.focus();
    });
  }

  /* ---- 4. İkonlar: sprite'ta olmayanlar gömülü yol ---- */
  const EK_IKONLAR = {
    lock: 'M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z',
    eye: 'M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17M12,4.5C7,4.5 2.73,7.61 1,12C2.73,16.39 7,19.5 12,19.5C17,19.5 21.27,16.39 23,12C21.27,7.61 17,4.5 12,4.5Z',
    ok: 'M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z',
    timer: 'M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z',
    minus: 'M19,13H5V11H19V13Z'
  };
  function ikon(ad, sinif) {
    const sinifAdi = sinif || 'i';
    if (EK_IKONLAR[ad]) {
      return '<svg class="' + sinifAdi + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + EK_IKONLAR[ad] + '"></path></svg>';
    }
    return '<svg class="' + sinifAdi + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-' + ad + '"></use></svg>';
  }

  /* ---- 5. Yasal metinler ve pencere (bilgi-deposu/ kaynakları ve docs/PRIVACY.md ile uyumlu) ---- */
  const BTA_ORNAMENT = '<svg class="lg-o" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#d8b77f" stroke-opacity=".32"><circle cx="100" cy="100" r="28"/><circle cx="100" cy="100" r="48"/><circle cx="100" cy="100" r="68"/><circle cx="100" cy="100" r="88"/><path d="M100 6V194M6 100H194M33 33L167 167M167 33L33 167" stroke-opacity=".16"/></g></svg>';
  const BTA_LEGAL = [
    ['shield', 'Gizlilik politikası', 'Gizlilik ve güvenlik politikası', [
      '**1. Veri güvenliği:** Bordo Tasarım Ambalaj olarak müşterilerimizin iletişim bilgilerini ve kurumsal sipariş detaylarını üçüncü taraflarla paylaşmayız. Sitemiz SSL sertifikası ile şifrelenmiş güvenli altyapı üzerinden hizmet vermektedir.',
      '**2. Bilgi kullanımı:** Telefon, e-posta veya WhatsApp kanalıyla tarafımıza ilettiğiniz logo, fatura ve teslimat bilgileri yalnızca siparişinizin teklifi, üretimi, dijital grafik onayı ve kargo süreçlerinde kullanılır.',
      '**3. Dijital grafik güvenliği:** Üretim öncesinde gönderdiğiniz kurumsal vektörel logo dosyalarınız arşivimizde gizlilik esasıyla korunur ve izniniz olmaksızın başka hiçbir çalışma için kullanılmaz.'
    ]],
    ['doc', 'Mesafeli satış sözleşmesi', 'Mesafeli satış sözleşmesi', [
      '**1. Taraflar:** İşbu bilgilendirme Bordo Tasarım Ambalaj (satıcı) ile yazılı teklif üzerinden sipariş veren müşteri (alıcı) arasındaki sipariş ve teslimat esaslarını özetler.',
      '**2. Sipariş ve onay:** Baskısız ürünlerde ödeme peşindir; ödeme sonrası 2 iş günü içinde kargoya teslim edilir. Baskılı özel üretimde müşteri dijital grafik çalışmasını onayladıktan sonra üretim başlar; grafik onayından sonra %50 ön ödeme alınır, kalan %50 üretim bittikten sonra kargoya verilmeden önce ödenir.',
      '**3. Teslimat:** Ürünler anlaşmalı Sürat Kargo ile alıcının belirttiği adrese gönderilir; kargo ücreti alıcıya aittir. Teslim esnasında hasar gören koliler için kargo görevlisine tutanak tutturulmalıdır.',
      '**4. İade:** İade koşulları İptal ve İade sayfasında yer alır.'
    ]],
    ['doc', 'İptal ve iade koşulları', 'İptal ve iade koşulları', [
      '**1. Özel baskılı ve özel ölçülü ürünler:** Müşterinin logosu, özel ölçüsü veya özel renk talebi doğrultusunda üretilen **baskılı ya da özel üretim ürünlerde iade ve değişim yapılmamaktadır**.',
      '**2. Baskısız hazır ürünler:** Özel üretilmemiş baskısız hazır ürünlerde, ambalajı bozulmamış ve eksilmemiş siparişler teslim tarihinden itibaren **14 iş günü** içinde iade edilebilir. Yanlış ölçü seçimi veya beğenmeme gibi alıcı kaynaklı durumlarda kargo ücreti alıcıya aittir.',
      '**3. Hatalı üretim:** Üretim veya malzeme kaynaklı kusurlarda iade kargosunu biz karşılıyoruz; hatalı çıkan adet kadar ücret iadesi yapılır veya tercih edilirse bir sonraki siparişe o adet kadar fazla ürün ekleyip teslim ediyoruz.'
    ]],
    ['shield', 'KVKK aydınlatma metni', 'KVKK aydınlatma metni', [
      '**1. Veri sorumlusu:** 6698 sayılı Kişisel Verilerin Korunması Kanunu uyarınca sipariş süreçlerinde paylaşılan veriler Bordo Tasarım Ambalaj tarafından işlenmektedir. Veri sorumlusunun açık adresi: Seyrantepe Mah. Balık Sk. No: 4 İç Kapı No: 1, Kağıthane / İstanbul.',
      '**2. İşleme amacı:** Kimlik, iletişim ve fatura bilgileriniz yazılı teklif hazırlama, dijital grafik onayı alma, sevkiyat bilgilendirmesi ve yasal fatura yükümlülüklerini yerine getirme amacıyla sınırlı olarak işlenir.',
      '**3. Haklarınız:** KVKK’nın 11. maddesi kapsamında verilerinizin silinmesini, düzeltilmesini veya işlenip işlenmediğini öğrenme hakkına sahipsiniz. Taleplerinizi bilgi@btambalaj.com adresinden veya 0533 960 93 91 numaralı hattımızdan iletebilirsiniz.'
    ]],
    ['info', 'Çerez politikası', 'Çerez ve yerel depolama bilgilendirmesi', [
      'Web sitemizde reklam, analitik izleme veya oturum amaçlı **çerez (cookie) kullanılmamaktadır**.',
      'Yalnızca seçtiğiniz görünüm temasını (aydınlık veya karanlık mod) cihazınızda hatırlamak için tarayıcı yerel depolama alanı (**localStorage: bta_theme**) kullanılır; bu tercih sunucularımıza veya üçüncü taraflara gönderilmez.'
    ]]
  ];
  const BTA_LEGAL_ICONS = [['lock', 'eye', 'shield'], ['info', 'clip', 'truck'], ['print', 'box', 'ok'], ['shield', 'clip', 'doc'], ['info', 'lock']];

  function zengin(s) {
    return s.split('**').map(function (parca, i) {
      return i % 2 ? '<strong>' + parca + '</strong>' : parca;
    }).join('');
  }

  function amblem(ad) {
    return '<svg class="lg-m" viewBox="0 0 120 120" aria-hidden="true">' +
      '<defs><linearGradient id="bta-gg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#f3dfb9"></stop><stop offset="1" stop-color="#b98a45"></stop>' +
      '</linearGradient></defs>' +
      '<circle cx="60" cy="60" r="57" fill="none" stroke="url(#bta-gg)" stroke-width="1.5"></circle>' +
      '<circle class="lg-r" cx="60" cy="60" r="49" fill="none" stroke="url(#bta-gg)" stroke-width="1.2" stroke-dasharray="1.5 6" stroke-linecap="round"></circle>' +
      '<circle cx="60" cy="60" r="39" fill="#fff" fill-opacity=".08" stroke="url(#bta-gg)" stroke-width="1.5"></circle>' +
      '<g transform="translate(36 36) scale(2)"><use href="#i-' + (ad === 'doc' ? 'doc' : ad) + '" fill="url(#bta-gg)"></use></g></svg>';
  }

  /* Her yasal metnin kendi tam sayfası — footer panelinin altındaki bağlantı buraya gider. */
  const BTA_LEGAL_SAYFA = [
    'https://www.btambalaj.com/gizlilik.html',
    'https://www.btambalaj.com/mesafeli-satis.html',
    'https://www.btambalaj.com/iptal-iade.html',
    'https://www.btambalaj.com/kvkk.html',
    'https://www.btambalaj.com/cerez-politikasi.html'
  ];

  function yasalAc(n, tetikleyen) {
    const oge = BTA_LEGAL[n];
    if (!oge) return;
    const ikonListesi = BTA_LEGAL_ICONS[n] || [];
    const bolumler = oge[3].map(function (paragraf, k) {
      const m = paragraf.match(/^\*\*(\d+)\.\s*([^*]+?):\*\*\s*([\s\S]*)$/);
      const ik = ikonListesi[k] || 'info';
      return '<section class="lg-s"><span class="lg-i">' + ikon(ik) + '</span><div>' +
        (m ? '<h3><em>0' + m[1] + '</em>' + m[2] + '</h3><p>' + zengin(m[3]) + '</p>'
           : '<p>' + zengin(paragraf) + '</p>') + '</div></section>';
    }).join('');

    const dlg = document.getElementById('bta-legal');
    const kutu = document.getElementById('bta-legal-box');
    if (!dlg || !kutu) return;
    kutu.innerHTML = '<header class="lg-h">' + BTA_ORNAMENT + amblem(oge[0]) +
      '<div class="lg-t"><span class="lg-e">Yasal bilgilendirme</span><h2 id="bta-legal-title">' + oge[2] +
      '</h2><small>Bordo Tasarım Ambalaj</small></div></header>' +
      '<div class="lg-b">' + bolumler +
      '<a class="lg-tam" href="' + (BTA_LEGAL_SAYFA[n] || '/') + '">' +
      '<span><b>Tam metni ayrı sayfada oku</b><small>' + oge[2] + ' — Bordo Tasarım Ambalaj</small></span>' +
      ikon('right') + '</a>' +
      '<div class="lg-f">' + ikon('timer') +
      'Son güncelleme: Kasım 2026</div></div>' +
      '<button class="btn" type="button" id="bta-legal-close">Kapat</button>';
    dlg.className = 'lg';
    dlg.setAttribute('aria-label', oge[2]);
    dlg.showModal();
    dlg.scrollTop = 0;
    /* Odak "Kapat" düğmesine verilince panel kendini en alta kaydırıyordu;
       bunun yerine panelin kendisine odaklanıyoruz ki başlık ve ilk bölüm görünsün. */
    if (typeof dlg.focus === 'function') dlg.focus({ preventScroll: true });
    dlg.scrollTop = 0;
    const kapat = document.getElementById('bta-legal-close');
    if (kapat) {
      kapat.onclick = function () {
        dlg.close();
        if (tetikleyen && typeof tetikleyen.focus === 'function') tetikleyen.focus();
      };
    }
  }

  function yasalBaglan() {
    const dlg = document.getElementById('bta-legal');
    if (!dlg) return;
    window.addEventListener('bta:yasal', function (e) {
      const detay = e.detail && typeof e.detail === 'object' ? e.detail : { index: e.detail };
      yasalAc(Number(detay.index), detay.tetikleyen);
    });
  }

  /* ---- 6. Kabuk davranışları ---- */
  const TEMA_ANAHTARI = 'bta_theme';
  const depo = (function () {
    try {
      const s = window.localStorage;
      s.getItem('__bta_probe__');
      return s;
    } catch (e) {
      const bellek = Object.create(null);
      return {
        getItem: function (k) { return Object.prototype.hasOwnProperty.call(bellek, k) ? bellek[k] : null; },
        setItem: function (k, v) { bellek[k] = String(v); }
      };
    }
  })();

  function temaOku() {
    const kayitli = depo.getItem(TEMA_ANAHTARI);
    if (kayitli === 'dark' || kayitli === 'light') return kayitli;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function kabukBaglan() {
    const header = document.querySelector('header.core-header');
    const drawer = document.getElementById('core-drawer');
    const backdrop = document.querySelector('.core-backdrop');
    const main = document.querySelector('main');
    if (!header || !drawer || !backdrop) return;

    const acBtn = document.querySelector('.core-icon-btn[aria-controls="core-drawer"]');
    const altAcBtn = document.querySelector('.core-bottomnav__link[aria-controls="core-drawer"]');
    const kapatBtn = drawer.querySelector('.core-drawer__close');

    let itildi = false;
    let sonAcanBtn = null;

    function gorunurMu(el) {
      return Boolean(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length));
    }

    function ayarla(acik) {
      const acikti = !drawer.hidden;
      drawer.hidden = !acik;
      backdrop.hidden = !acik;
      if (acBtn) acBtn.setAttribute('aria-expanded', String(acik));
      if (altAcBtn) altAcBtn.setAttribute('aria-expanded', String(acik));
      document.documentElement.classList.toggle('core-lock', acik);
      [main, document.querySelector('footer.ft'), document.querySelector('.core-skip')].forEach(function (el) {
        if (el) el.toggleAttribute('inert', acik);
      });
      header.toggleAttribute('inert', acik);
      document.querySelectorAll('.core-bottomnav > :not([aria-controls="core-drawer"])').forEach(el => el.toggleAttribute('inert', acik));
      if (acik && kapatBtn) {
        kapatBtn.focus();
      } else if (acikti) {
        const hedefOdak = gorunurMu(sonAcanBtn) ? sonAcanBtn : (gorunurMu(acBtn) ? acBtn : altAcBtn);
        if (hedefOdak) hedefOdak.focus();
      }
    }

    function ac(tetikleyen) {
      sonAcanBtn = tetikleyen || acBtn;
      ayarla(true);
      try { history.pushState({ kabukCekmece: true }, ''); itildi = true; } catch (e) { itildi = false; }
    }
    function kapat() { if (itildi) history.back(); else ayarla(false); }
    function degistir(tetikleyen) { if (drawer.hidden) ac(tetikleyen); else kapat(); }

    if (acBtn) acBtn.addEventListener('click', function () { degistir(acBtn); });
    if (altAcBtn) altAcBtn.addEventListener('click', function () { degistir(altAcBtn); });
    if (kapatBtn) kapatBtn.addEventListener('click', kapat);
    backdrop.addEventListener('click', kapat);

    function cekmeceOdaklari() {
      return Array.prototype.filter.call(
        drawer.querySelectorAll('a[href], button, input, select, textarea, [role="switch"]'),
        function (el) {
          const gizli = el.closest('[hidden]');
          if (gizli && gizli !== drawer) return false;
          if (el.hasAttribute('disabled') || el.getAttribute('tabindex') === '-1') return false;
          return gorunurMu(el);
        });
    }

    document.addEventListener('keydown', function (e) {
      if (drawer.hidden) return;
      if (e.key === 'Escape') {
        kapat();
        return;
      }
      if (e.key !== 'Tab') return;
      const liste = cekmeceOdaklari();
      if (!liste.length) return;
      const ilk = liste[0];
      const son = liste[liste.length - 1];
      const aktif = document.activeElement;
      if (e.shiftKey) {
        if (aktif === ilk || !drawer.contains(aktif)) {
          e.preventDefault();
          son.focus();
        }
      } else if (aktif === son || !drawer.contains(aktif)) {
        e.preventDefault();
        ilk.focus();
      }
    });
    window.addEventListener('popstate', function () {
      itildi = false;
      if (!drawer.hidden) ayarla(false);
    });
    window.addEventListener('pageshow', function (e) {
      if (e.persisted && !drawer.hidden) { itildi = false; ayarla(false); }
    });

    drawer.addEventListener('click', function (e) {
      const a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || a.getAttribute('aria-disabled') === 'true') return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      if (a.getAttribute('aria-current') === 'page') { e.preventDefault(); kapat(); return; }
      const hedefUrl = new URL(a.href, location.href);
      const ayniSayfaHash = yolNorm(hedefUrl.pathname) === yolNorm(location.pathname) && hedefUrl.hash;
      if (ayniSayfaHash) {
        e.preventDefault();
        const bolum = document.getElementById(hedefUrl.hash.slice(1));
        ayarla(false);
        if (itildi) {
          itildi = false;
          try { history.replaceState(null, '', hedefUrl.hash); } catch (err) { /* yoksay */ }
        }
        if (bolum) bolum.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      if (itildi) { e.preventDefault(); location.replace(a.href); }
    });

    /* Alt listenin yüksekliğini içerikten hesaplayıp geçişi başlatır.
       Kapanış bitince `hidden` verilir → erişilebilirlik ağacından çıkar.
       Guide: css/animate-to-intrinsic-sizes (+ MANDATORY a11y eşlemesi). */
    function altListeyiAc(alt) {
      alt.hidden = false;
      alt.removeAttribute('data-kapali');
      // Başlangıç ölçüsü sabit 0'dan içerik yüksekliğine geçiş (intrinsic hedef).
      alt.style.blockSize = '0px';
      requestAnimationFrame(function () {
        alt.style.blockSize = ''; // CSS `auto` → interpolate-size devreye girer
      });
    }

    function altListeyiKapat(alt) {
      if (!alt || alt.hidden) return;
      alt.setAttribute('data-kapali', '');
      const gecisler = (alt.getAnimations ? alt.getAnimations() : [])
        .filter(function (a) { return typeof CSSTransition !== 'undefined' && a instanceof CSSTransition; });
      Promise.allSettled(gecisler.map(function (t) { return t.finished; })).then(function () {
        if (alt.hasAttribute('data-kapali')) alt.hidden = true;
      });
      // Hareket azaltılmışsa geçiş yok: hemen gizle.
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) alt.hidden = true;
    }

    const ogeler = [].slice.call(drawer.querySelectorAll('.core-drawer__link[aria-controls]'));
    ogeler.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const hedef = document.getElementById(btn.getAttribute('aria-controls'));
        const acilacak = btn.getAttribute('aria-expanded') !== 'true';
        ogeler.forEach(function (diger) {
          diger.setAttribute('aria-expanded', 'false');
          const alt = document.getElementById(diger.getAttribute('aria-controls'));
          if (alt) altListeyiKapat(alt);
          const gosterge = diger.querySelector('.core-drawer__indicator');
          if (gosterge) gosterge.innerHTML = ikon('plus');
        });
        if (acilacak && hedef) {
          btn.setAttribute('aria-expanded', 'true');
          altListeyiAc(hedef);
          const gosterge = btn.querySelector('.core-drawer__indicator');
          if (gosterge) gosterge.innerHTML = ikon('minus');
        }
      });
    });

    const anahtar = drawer.querySelector('.core-drawer__theme-toggle');
    function uygula(tema) {
      document.documentElement.setAttribute('data-theme', tema);
      depo.setItem(TEMA_ANAHTARI, tema);
      if (anahtar) anahtar.setAttribute('aria-checked', String(tema === 'dark'));
    }
    uygula(temaOku());
    if (anahtar) anahtar.addEventListener('click', function () {
      uygula(anahtar.getAttribute('aria-checked') === 'true' ? 'light' : 'dark');
    });

    /* Yasal metinler iki yerden açılır: footer alt şeridi (#ll) ve
       footer "Yasal" sütunu (#fl-yasal) + menü çekmecesi. Tek bir belge
       seviyesi dinleyici hepsini kapsar; böylece yeni bir yer eklendiğinde
       bağlantı sessizce ölü kalmaz. */
    document.addEventListener('click', function (e) {
      const btn = e.target && e.target.closest ? e.target.closest('[data-l]') : null;
      if (!btn || btn.tagName !== 'BUTTON') return;
      window.dispatchEvent(new CustomEvent('bta:yasal', { detail: { index: Number(btn.dataset.l), tetikleyen: btn } }));
    });
  }

  /* ---- 7. Başlat ---- */
  parcalariYukle().then(function () {
    pasifBaglantilar();
    aktifBaglantiIsaretle();
    ustMenuBaglan();
    kabukBaglan();
    yasalBaglan();
    window.__btaParcalarHazir = true;
    window.dispatchEvent(new CustomEvent('bta:parcalar-hazir'));
  });
})();
