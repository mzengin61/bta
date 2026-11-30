/**
 * ============================================================================
 *  js/lib/analitik.js — Toplu (batch) ve ertelenmiş olay gönderimi
 * ============================================================================
 *  Guide: performance/batch-analytics-events
 *    • Analitik, kullanıcıya yanıt vermekten düşük önceliklidir: gönderim
 *      kullanıcı sayfadan ayrılana kadar ertelenebilir.
 *    • `fetchLater()` varsa `activateAfter` ile pencere içindeki TÜM olaylar
 *      tek yükte birleştirilir ve kullanıcı sayfadan erken ayrılsa bile
 *      gönderim güvenilir olur.
 *    • Her yeni olayda önceki zamanlanmış istek iptal edilir (`AbortController`)
 *      ve tam kuyrukla yeniden zamanlanır → tek beacon.
 *    • `fetchLater()` yoksa: `visibilitychange`/`pagehide` anında
 *      `navigator.sendBeacon`, o da yoksa `fetch(..., {keepalive:true})`.
 *
 *  Bu projede uç nokta (endpoint) YOK: modül varsayılan olarak `kapali`
 *  durumdadır ve hiçbir ağ isteği üretmez. Bir uç nokta verildiğinde aynı
 *  toplama/erteleme mantığı devreye girer.
 */

import { arkaPlanGorevi } from './is-zamanlayici.js';

const KUYRUK_SINIRI = 50;

/**
 * Kişisel veri temizliği — guide: privacy/privacy §3 "DO scrub PII from logs".
 * Analitik yüküne kullanıcı metni, e-posta, telefon, adres gibi alanlar
 * KAÇARSA yakalanıp maskelenir. Varsayılan olarak zaten hiçbir PII toplanmaz;
 * bu süzgeç, ileride yanlışlıkla eklenirse verinin dışarı çıkmasını engeller.
 */
const PII_DESENLERI = [
  [/[\w.+-]+@[\w-]+\.[\w.]{2,}/g, '[e-posta]'],
  [/(\+?\d[\d\s().-]{7,}\d)/g, '[telefon]'],
  [/\b\d{11}\b/g, '[numara]'],
];

const PII_ANAHTARLARI = /^(ad|isim|name|email|e-?posta|telefon|phone|tel|adres|address|iban|kart|card|tc|tckn)$/i;

/** Serbest metin ve PII alanlarını maskeler. Derin kopya döner. */
export function piiTemizle(deger, derinlik = 0) {
  if (derinlik > 4 || deger == null) return deger;
  if (typeof deger === 'string') {
    return PII_DESENLERI.reduce((metin, [desen, yer]) => metin.replace(desen, yer), deger);
  }
  if (typeof deger !== 'object') return deger;
  if (Array.isArray(deger)) return deger.map((d) => piiTemizle(d, derinlik + 1));
  const cikti = {};
  for (const [anahtar, kirli] of Object.entries(deger)) {
    cikti[anahtar] = PII_ANAHTARLARI.test(anahtar) ? '[gizlendi]' : piiTemizle(kirli, derinlik + 1);
  }
  return cikti;
}

/**
 * @param {object} [ayar]
 * @param {string} [ayar.ucNokta]  gönderim adresi (verilmezse kapalı)
 * @param {number} [ayar.gecikme]  fetchLater activateAfter (ms)
 * @returns {{olay: (ad: string, veri?: object) => void, bosalt: () => void, kuyruk: () => object[]}}
 */
export function analitikBaslat({ ucNokta = '', gecikme = 15000 } = {}) {
  /** @type {Array<{ad: string, veri: object, t: number}>} */
  let kuyruk = [];
  let iptal = null;
  let sonZamanlama = null;

  const yuk = () => ({ olaylar: kuyruk.map((o) => ({ ...o, veri: piiTemizle(o.veri) })), gonderim: Date.now() });

  function zamanla() {
    if (!ucNokta || typeof fetchLater !== 'function') return;
    // Önceki planlı isteği iptal et → tek beacon (guide'ın "batch" adımı)
    iptal?.abort();
    iptal = new AbortController();
    try {
      fetchLater(
        ucNokta,
        {
          method: 'POST',
          body: JSON.stringify(yuk()),
          signal: iptal.signal,
          activateAfter: gecikme, // süre dolunca VEYA kullanıcı ayrılınca gider
        },
      );
      sonZamanlama = Date.now();
    } catch {
      // fetchLater desteklenip yapılandırma reddedilirse sessizce yedeğe düşülür
      iptal = null;
    }
  }

  function hemenGonder() {
    if (!ucNokta || kuyruk.length === 0) return;
    const govde = JSON.stringify(yuk());
    if (typeof navigator.sendBeacon === 'function') {
      navigator.sendBeacon(ucNokta, new Blob([govde], { type: 'application/json' }));
    } else {
      /* Ağ isteği arka plan önceliğinde başlatılır: kullanıcı girdisinin
         önüne geçmez (guide: performance/schedule-tasks-by-priority). */
      arkaPlanGorevi(() =>
        fetch(ucNokta, { method: 'POST', body: govde, keepalive: true }).catch(() => {}),
      );
    }
    kuyruk = [];
  }

  return {
    olay(ad, veri = {}) {
      /* Toplama anında temizle: kuyrukta bile PII durmasın (veri minimizasyonu). */
      kuyruk.push({ ad, veri: piiTemizle(veri), t: Date.now() });
      if (kuyruk.length > KUYRUK_SINIRI) kuyruk = kuyruk.slice(-KUYRUK_SINIRI);
      zamanla();
    },
    bosalt: hemenGonder,
    kuyruk: () => kuyruk.slice(),
    get sonZamanlama() {
      return sonZamanlama;
    },
  };
}

/**
 * Tam oturum telemetrisi — guide: performance/full-session-analytics
 * ---------------------------------------------------------------------------
 * `fetchLater()` oturumun TAMAMINI kapsayan veri için en güvenilir yoldur:
 * yanıt beklenmez, gönderim zamanı acil değildir ve kullanıcı sayfadan
 * ayrılsa bile istek gider. `unload` içinde `<img>` pikseli üretmek gibi
 * eski yöntemler güvenilmezdir ve sayfayı bfcache dışında bırakır — burada
 * `unload`/`beforeunload` DİNLEYİCİSİ YOKTUR.
 *
 * Not: bfcache uyumluluğu için yalnız `pagehide` kullanılır (unload yok).
 * @param {{ucNokta?: string, gecikme?: number}} [ayar]
 */
export function oturumTelemetrisiBaslat({ ucNokta = '', gecikme = 60000 } = {}) {
  const analitik = analitikBaslat({ ucNokta, gecikme });
  const kapanista = () => analitik.bosalt();

  // `pagehide` bfcache'e uygundur; `unload` KULLANILMAZ.
  window.addEventListener('pagehide', kapanista);

  return {
    ...analitik,
    birak() {
      window.removeEventListener('pagehide', kapanista);
    },
  };
}
