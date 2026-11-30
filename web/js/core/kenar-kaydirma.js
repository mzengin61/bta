/* © Bordo Tasarım Ambalaj - btambalaj.com | btambalajcom-7f3a */
/* Yukarı/aşağı kaydırma düğmeleri */
/* © Bordo Tasarım Ambalaj - btambalaj.com */
/* İz: btambalajcom-7f3a */
/* Ortak sayfa kaydırma düğmeleri: yukarı (başa dön) / aşağı (sona git).
   Parça: /ortak/parcalar/kenar-kaydirma.html — <div data-parca="kenar-kaydirma"></div> */
(function () {
  'use strict';

  const ESIK = 8; /* px — yuvarlama farkını yut */

  function baslat() {
    const kutu = document.getElementById('kenar-kaydirma');
    if (!kutu) return;
    const yukari = document.getElementById('kenar-yukari');
    const asagi = document.getElementById('kenar-asagi');
    const azHareket = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const davranis = azHareket ? 'auto' : 'smooth';

    /* Kaydırılacak alan yoksa kutu hiç görünmesin (kısa sayfalar: 404, 500, çerez). */
    function kaydirilabilir() {
      const belge = document.documentElement;
      return (belge.scrollHeight - window.innerHeight) > ESIK;
    }

    function enUst() {
      return (window.scrollY || document.documentElement.scrollTop || 0) <= ESIK;
    }

    function enAlt() {
      const belge = document.documentElement;
      const kalan = belge.scrollHeight - window.innerHeight - (window.scrollY || belge.scrollTop || 0);
      return kalan <= ESIK;
    }

    function durumGuncelle() {
      /* Kaydırılacak yer yoksa (kısa sayfa) hiçbir düğme çıkmaz. */
      if (!kaydirilabilir()) {
        kutu.hidden = true;
        yukari.hidden = true;
        asagi.hidden = true;
        return;
      }
      const ust = enUst();
      const alt = enAlt();
      /* En üstte yalnız "aşağı", en altta yalnız "yukarı", ortada ikisi birden. */
      yukari.hidden = ust;
      asagi.hidden = alt;
      kutu.hidden = ust && alt;
    }

    /* Kaydırma bitince iş yap (guide: performance/defer-work-until-scroll-ends).
       Kaydırma sürerken her olayda düzen okumak (scrollHeight/innerHeight)
       zorunlu senkron yerleşim üretir; bu yüzden güncelleme kaydırma
       durduktan sonra BİR kez çalışır. 120 ms, momentumlu kaydırmada
       titremeyecek kadar uzun, algılanabilir gecikme üretmeyecek kadar kısa. */
    /* Kaydırma BİTİNCE iş yap (guide: performance/defer-work-until-scroll-ends).
       `scrollend` tam olarak kaydırma durduğunda, geçişler bittiğinde ve
       dokunma bırakıldığında tetiklenir; `setTimeout` ile tahmin etmek
       güvenilir değildir (kullanıcı hâlâ kaydırıyor olabilir).
       Desteklenmeyen tarayıcıda aynı işi yapan rAF tabanlı yedek devreye girer. */
    let kuyruk = false;
    const scrollendVar = 'onscrollend' in window;

    function uygula() {
      kuyruk = false;
      durumGuncelle();
    }

    function zamanla() {
      if (kuyruk) return;
      kuyruk = true;
      window.requestAnimationFrame(uygula);
    }

    /* Yedek: `scrollend` yoksa kaydırma olayları bittiğinde bir kez çalıştır. */
    let yedekZamanlayici = 0;
    function scrollYedegi() {
      if (scrollendVar) return;
      window.clearTimeout(yedekZamanlayici);
      yedekZamanlayici = window.setTimeout(zamanla, 120);
    }

    yukari.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: davranis });
      yukari.blur();
      zamanla();
    });

    asagi.addEventListener('click', function () {
      const hedef = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: hedef, behavior: davranis });
      asagi.blur();
      zamanla();
    });

    window.addEventListener('scroll', scrollYedegi, { passive: true });
    if (scrollendVar) window.addEventListener('scrollend', zamanla, { passive: true });
    window.addEventListener('resize', zamanla, { passive: true });
    window.addEventListener('load', zamanla, { once: true });
    durumGuncelle();
  }

  /* Parça fetch() ile sonradan enjekte edilir; kutu gelene kadar bekle. */
  function bekle() {
    if (document.getElementById('kenar-kaydirma')) { baslat(); return; }
    const gozcu = new MutationObserver(function () {
      if (document.getElementById('kenar-kaydirma')) {
        gozcu.disconnect();
        baslat();
      }
    });
    gozcu.observe(document.body, { childList: true, subtree: true });
    /* 10 sn sonra vazgeç (parça yüklenemezse boşa dinlemesin). */
    window.setTimeout(function () { gozcu.disconnect(); }, 10000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bekle, { once: true });
  } else {
    bekle();
  }
})();
