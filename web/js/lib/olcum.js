/**
 * ============================================================================
 *  js/lib/olcum.js — Foreground (gerçek görüntüleme) süresi ölçümü
 * ============================================================================
 *  Guide: performance/calculate-total-foreground-time
 *    MANDATORY: gerçek ön plan süresi, `visibility-state` performance
 *    girdilerinden hesaplanır — `visibilitychange` olayını dinleyip elle süre
 *    biriktirmek yerine tarayıcının tuttuğu zaman çizelgesi okunur.
 *    Böylece sekmede geçirilen (arka plan) süre sayılmaz.
 *
 *  Not: Hiçbir veri sunucuya gönderilmez; değer yalnız bellekte tutulur ve
 *  `bta:olcum` olayıyla dışa açılır (analitik eklenirse oradan okur).
 */

/** Arka planda geçen süreler için performans girdisi var mı? */
export const gorunurlukGirdisiVar =
  typeof PerformanceObserver !== 'undefined' &&
  PerformanceObserver.supportedEntryTypes?.includes('visibility-state');

/**
 * SAF HESAP: verilen visibility-state girdilerinden ön plan süresi (ms).
 * Yan etkisi yoktur; birim testi bu işlevi doğrudan çağırır
 * (`web/tests/olcum.test.mjs`) — böylece "gizli sekme" dalı tarayıcı
 * gerektirmeden doğrulanabilir.
 * @param {Array<{name: string, startTime: number}>} girdiler
 * @param {number} simdi               zaman çizelgesindeki şimdiki an (ms)
 * @param {boolean} suAnGorunur       sayfa şu anda görünür mü
 * @returns {number}
 */
export function girdilerdenOnPlanSuresi(girdiler, simdi, suAnGorunur) {
  let toplam = 0;
  let acilis = null; // görünür aralığın başı

  for (const girdi of girdiler) {
    if (girdi.name === 'visible' && acilis === null) acilis = girdi.startTime;
    else if (girdi.name === 'hidden' && acilis !== null) {
      toplam += girdi.startTime - acilis;
      acilis = null;
    }
  }
  // Sayfa hâlâ görünürse açık aralığı kapat.
  if (acilis !== null && suAnGorunur) toplam += simdi - acilis;

  return Math.round(toplam);
}

/**
 * Toplam ön plan süresi (ms) — tarayıcıdan okur.
 * Girdiler yoksa `null` döner — uydurma bir değer üretilmez.
 * @returns {number|null}
 */
export function onPlanSuresi() {
  if (!gorunurlukGirdisiVar) return null;
  const girdiler = performance.getEntriesByType?.('visibility-state') ?? [];
  if (!girdiler.length) return null;
  return girdilerdenOnPlanSuresi(girdiler, performance.now(), document.visibilityState === 'visible');
}

/**
 * Ölçümü kurar: sekme görünürlüğü değiştikçe değeri yayınlar.
 * @returns {{oku: () => number|null, birak: () => void}}
 */
export function olcumBaslat() {
  const yayinla = () => {
    const ms = onPlanSuresi();
    if (ms === null) return;
    window.dispatchEvent(new CustomEvent('bta:olcum', { detail: { onPlanMs: ms } }));
  };

  let gozlemci = null;
  if (gorunurlukGirdisiVar) {
    gozlemci = new PerformanceObserver(yayinla);
    try {
      gozlemci.observe({ type: 'visibility-state', buffered: true });
    } catch {
      gozlemci = null;
    }
  }
  document.addEventListener('visibilitychange', yayinla);

  return {
    oku: onPlanSuresi,
    birak() {
      gozlemci?.disconnect();
      document.removeEventListener('visibilitychange', yayinla);
    },
  };
}

/**
 * Sayfanın YÜKLENDİĞİ andaki görünürlük durumu.
 * Guide: performance/detect-initial-visibility-state
 *   MANDATORY: yürütme anında `document.visibilityState` okumak yarış koşuluna
 *   açıktır; zaman çizelgesindeki İLK `visibility-state` girdisi kullanılır —
 *   script ne zaman çalışırsa çalışsın doğru sonucu verir.
 * @returns {'visible'|'hidden'|null}
 */
export function ilkGorunurlukDurumu() {
  const girdiler = performance.getEntriesByType?.('visibility-state') ?? [];
  if (girdiler.length === 0) return null;
  const ilk = girdiler[0].name;
  return ilk === 'visible' || ilk === 'hidden' ? ilk : null;
}

/** Arka planda yüklenmiş mi? (performans ölçümlerinden ayıklanmalı) */
export function arkaPlandaYuklendi() {
  return ilkGorunurlukDurumu() === 'hidden';
}
