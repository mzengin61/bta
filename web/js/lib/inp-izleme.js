/**
 * ============================================================================
 *  js/lib/inp-izleme.js — Uzun animasyon kareleri + etkileşim gecikmesi ölçümü
 * ============================================================================
 *  Guide: performance/identify-heavy-scripts  (Long Animation Frames API)
 *  Guide: performance/identify-inp-causes     (INP alt parçaları)
 *
 *  Ne yapar:
 *    • `long-animation-frame` girdilerini toplar, script'leri `sourceURL`'e göre
 *      gruplar (tek uzun script mi, çok kez koşan kısa script mi? — guide'ın
 *      ayırt etmek istediği şey).
 *    • INP'yi alt parçalarına ayırır: giriş gecikmesi / işlem süresi / sunum
 *      gecikmesi. Hangi kodun sorunlu olduğunu tahmin etmeden ÖLÇER.
 *    • Stil yeniden hesaplama (`styleDuration`) ile yerleşim (`layoutDuration`)
 *      ayrımını korur: zorlanmış stil/yerleşim script içinde mi, kare
 *      çiziminde mi?
 *
 *  Hiçbir veri gönderilmez; sonuçlar `window.__btaInp` ve `bta:inp` olayıyla
 *  dışa açılır. Ölçüm, sayfa davranışını değiştirmez.
 */

const DESTEK = {
  icp:
    typeof PerformanceObserver !== 'undefined' &&
    PerformanceObserver.supportedEntryTypes?.includes('interaction-contentful-paint'),
  loaf:
    typeof PerformanceObserver !== 'undefined' &&
    PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame'),
  event:
    typeof PerformanceObserver !== 'undefined' &&
    PerformanceObserver.supportedEntryTypes?.includes('event'),
};

/** Yalnız etkileşim sayılan olaylar (INP tanımı). */
const ETKILESIM = new Set(['pointerdown', 'pointerup', 'click', 'keydown', 'keyup']);

export function inpIzlemeBaslat() {
  /** @type {Array<object>} */
  const kareler = [];
  /** @type {Array<object>} */
  const etkilesimler = [];
  /** @type {Array<object>} */
  const boyalar = [];
  const gozlemciler = [];

  if (DESTEK.loaf) {
    const gozlemci = new PerformanceObserver((liste) => {
      for (const girdi of liste.getEntries()) {
        kareler.push({
          sure: Math.round(girdi.duration),
          // Kare çiziminde harcanan stil/yerleşim (sunum gecikmesi tarafı)
          stilMs: Math.round(girdi.styleDuration ?? 0),
          yerlesimMs: Math.round(girdi.layoutDuration ?? 0),
          scriptler: (girdi.scripts ?? []).map((s) => ({
            kaynak: s.sourceURL || '(inline)',
            sure: Math.round(s.duration),
            // Script İÇİNDE zorlanmış stil/yerleşim (asıl INP suçlusu)
            zorlaStil: Math.round(s.forcedStyleDuration ?? 0),
            zorlaYerlesim: Math.round(s.forcedLayoutDuration ?? 0),
          })),
        });
      }
      if (kareler.length > 100) kareler.splice(0, kareler.length - 100);
    });
    try {
      gozlemci.observe({ type: 'long-animation-frame', buffered: true });
      gozlemciler.push(gozlemci);
    } catch {
      /* desteklenmiyorsa sessizce geç */
    }
  }

  if (DESTEK.event) {
    const gozlemci = new PerformanceObserver((liste) => {
      for (const girdi of liste.getEntries()) {
        if (!ETKILESIM.has(girdi.name)) continue;
        etkilesimler.push({
          ad: girdi.name,
          sure: Math.round(girdi.duration),
          girisGecikmesi: Math.round(girdi.processingStart - girdi.startTime),
          islemSuresi: Math.round(girdi.processingEnd - girdi.processingStart),
          sunumGecikmesi: Math.round(girdi.startTime + girdi.duration - girdi.processingEnd),
        });
      }
      if (etkilesimler.length > 200) etkilesimler.splice(0, etkilesimler.length - 200);
    });
    try {
      gozlemci.observe({ type: 'event', durationThreshold: 16, buffered: true });
      gozlemciler.push(gozlemci);
    } catch {
      /* sessizce geç */
    }
  }

  /* Tıklama sonrası İÇERİK boyası (guide: performance/interaction-paint-timing).
     Klasik INP yalnız bir sonraki kareyi ölçer; modal/dialog içeriğinin
     boyanması `interaction-contentful-paint` ile ayrıca görülür. */
  if (DESTEK.icp) {
    const gozlemci = new PerformanceObserver((liste) => {
      for (const girdi of liste.getEntries()) {
        boyalar.push({
          etkilesimId: girdi.interactionId,
          sure: Math.round(girdi.duration),
          boyamaZamani: Math.round(girdi.paintTime ?? 0),
          sunumZamani: Math.round(girdi.presentationTime ?? 0),
          id: girdi.largestContentfulPaint?.element?.id ?? '',
        });
      }
      if (boyalar.length > 100) boyalar.splice(0, boyalar.length - 100);
    });
    try {
      gozlemci.observe({ type: 'interaction-contentful-paint', buffered: true });
      gozlemciler.push(gozlemci);
    } catch {
      /* sessizce geç */
    }
  }

  /** Script'leri kaynağa göre toplar — "hangi dosya ne kadar sürüyor?" */
  function scriptOzeti() {
    const harita = new Map();
    for (const kare of kareler) {
      for (const s of kare.scriptler) {
        const kayit = harita.get(s.kaynak) ?? { kaynak: s.kaynak, kez: 0, toplamMs: 0 };
        kayit.kez += 1;
        kayit.toplamMs += s.sure;
        harita.set(s.kaynak, kayit);
      }
    }
    return [...harita.values()].sort((a, b) => b.toplamMs - a.toplamMs);
  }

  /** En kötü etkileşim (INP yaklaşımı) ve alt parçaları. */
  function enKotuEtkilesim() {
    return etkilesimler.toSorted((a, b) => b.sure - a.sure)[0] ?? null;
  }

  return {
    destek: DESTEK,
    kareler,
    etkilesimler,
    boyalar,
    scriptOzeti,
    enKotuEtkilesim,
    ozet() {
      return {
        uzunKareSayisi: kareler.length,
        enUzunKareMs: kareler.length ? Math.max(...kareler.map((k) => k.sure)) : 0,
        kareStilMs: kareler.reduce((t, k) => t + k.stilMs, 0),
        kareYerlesimMs: kareler.reduce((t, k) => t + k.yerlesimMs, 0),
        etkilesimSayisi: etkilesimler.length,
        inp: enKotuEtkilesim(),
        etkilesimBoyalari: boyalar.slice(-5),
        enPahaliScriptler: scriptOzeti().slice(0, 5),
      };
    },
    birak() {
      gozlemciler.forEach((g) => g.disconnect());
      gozlemciler.length = 0;
    },
  };
}
