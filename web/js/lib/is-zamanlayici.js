/**
 * ============================================================================
 *  js/lib/is-zamanlayici.js — Ana iş parçacığını bloklamayan iş bölme
 * ============================================================================
 *  Guide: performance/break-up-long-tasks
 *    • `scheduler.yield()` varsa o kullanılır: çalışan görevi duraklatır,
 *      tarayıcı bekleyen girdiyi/çizimi işler, sonra devam eder.
 *    • Yoksa `MessageChannel` tabanlı makro-görev yedeği (setTimeout'tan daha
 *      erken, 4 ms kırpma kuyruğuna girmez) devreye girer.
 *    • `scheduler.yield()` TEK BAŞINA görev önceliği/iptali yerine geçmez
 *      (guide'ın uyarısı). Burada yalnız "uzun görevi böl" ihtiyacı var;
 *      öncelik/iptal gerekirse `scheduler.postTask` + `TaskController` eklenir.
 *
 *  Kullanım:
 *      await isBolu(adimlar, async (adim) => {...});    // her adımdan sonra verim
 */

const verimYedegi = (() => {
  /* Node'da `MessageChannel` süreç kapanışını engeller (testler askıda kalır):
     orada `setImmediate` kullanılır — tarayıcıda yok, aynı makro-görev etkisi. */
  if (typeof window === 'undefined') {
    return () => new Promise((coz) => setTimeout(coz, 0));
  }
  const kanal = new MessageChannel();
  const kuyruk = [];
  kanal.port1.onmessage = () => kuyruk.shift()?.();
  return () =>
    new Promise((coz) => {
      kuyruk.push(coz);
      kanal.port2.postMessage(0);
    });
})();

/** Tek bir verim noktası: tarayıcıya nefes aldırır. */
export function verim() {
  return typeof globalThis.scheduler?.yield === 'function'
    ? globalThis.scheduler.yield()
    : verimYedegi();
}

/**
 * Bir iş listesini dilimleyerek çalıştırır.
 * @template T
 * @param {Iterable<T>|ArrayLike<T>} ogeler
 * @param {(oge: T, sira: number) => unknown|Promise<unknown>} islev
 * @param {{dilim?: number}} [ayar] dilim = verimden önce işlenecek öğe sayısı
 * @returns {Promise<void>}
 */
export async function isBolu(ogeler, islev, { dilim = 40 } = {}) {
  const liste = Array.from(ogeler);
  for (let i = 0; i < liste.length; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    await islev(liste[i], i);
    if ((i + 1) % dilim === 0 && i + 1 < liste.length) await verim();
  }
}

/**
 * Öncelikli görev zamanlama — guide: performance/schedule-tasks-by-priority
 * ---------------------------------------------------------------------------
 * `scheduler.postTask()` görevlerin BİRBİRİNE GÖRE ne zaman BAŞLAYACAĞINI
 * denetler (`user-blocking` > `user-visible` > `background`); tek bir uzun
 * geri çağırımı bölmez. Uzun işi bölmek için yukarıdaki `isBolu()` kullanılır
 * — ikisi birlikte: `postTask` içinde `yield`.
 *
 * `scheduler` yoksa `queueMicrotask`/`setTimeout` yedeğine düşer; davranış
 * aynı kalır, yalnız öncelik sıralaması garanti edilmez.
 */

/**
 * @template T
 * @param {() => T|Promise<T>} islev
 * @param {{oncelik?: 'user-blocking'|'user-visible'|'background', sinyal?: AbortSignal, gecikme?: number}} [ayar]
 * @returns {Promise<T>}
 */
export function gorevZamanla(islev, { oncelik = 'user-visible', sinyal, gecikme = 0 } = {}) {
  if (typeof globalThis.scheduler?.postTask === 'function') {
    return globalThis.scheduler.postTask(islev, {
      priority: oncelik,
      ...(sinyal ? { signal: sinyal } : {}),
      ...(gecikme ? { delay: gecikme } : {}),
    });
  }
  /* Yedek: iptal edilebilir setTimeout. `AbortSignal` zaten iptal edildiyse
     iş hiç çalıştırılmaz (postTask ile aynı sözleşme). */
  return new Promise((coz, reddet) => {
    if (sinyal?.aborted) {
      reddet(sinyal.reason ?? new DOMException('İptal edildi', 'AbortError'));
      return;
    }
    const zamanlayici = setTimeout(() => {
      sinyal?.removeEventListener('abort', iptal);
      Promise.resolve().then(islev).then(coz, reddet);
    }, gecikme);
    function iptal() {
      clearTimeout(zamanlayici);
      reddet(sinyal.reason ?? new DOMException('İptal edildi', 'AbortError'));
    }
    sinyal?.addEventListener('abort', iptal, { once: true });
  });
}

/** Arka plan işi (analitik, ön yükleme) — kullanıcı girdisinin önüne geçmez. */
export const arkaPlanGorevi = (islev, ayar = {}) =>
  gorevZamanla(islev, { ...ayar, oncelik: 'background' });

/** Kullanıcıya görünür iş (liste çizimi gibi) — varsayılan seviye. */
export const gorunurGorev = (islev, ayar = {}) =>
  gorevZamanla(islev, { ...ayar, oncelik: 'user-visible' });
