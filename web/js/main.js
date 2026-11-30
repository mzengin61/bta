/**
 * js/main.js — Uygulama girişi
 * DOM hazır olduğunda konfigüratörü başlatır; hata durumunda sayfa çalışmaya devam eder.
 */
import { uygulamayiBaslat } from './app.js';
import { olcumBaslat, ilkGorunurlukDurumu } from './lib/olcum.js';
import { oturumTelemetrisiBaslat } from './lib/analitik.js';
import { inpIzlemeBaslat } from './lib/inp-izleme.js';

function baslat() {
  try {
    uygulamayiBaslat();
  } catch (hata) {
    console.error('[bta] Konfigüratör başlatılamadı:', hata);
  }
  /* Ön plan (foreground) süresi ölçümü — guide:
     performance/calculate-total-foreground-time. Yalnız `visibility-state`
     girdilerinden okunur; hiçbir veri gönderilmez. Ölçüm başlatılamazsa
     sayfa davranışı değişmez. */
  try {
    window.__btaOlcum = olcumBaslat();
    /* İlk görünürlük durumu — guide:
       performance/detect-initial-visibility-state (yarış koşuluna kapalı). */
    const ilkDurum = ilkGorunurlukDurumu();
    if (ilkDurum) window.__btaIlkGorunurluk = ilkDurum;
  } catch (hata) {
    console.error('[bta] Ölçüm başlatılamadı:', hata);
  }
  /* Analitik kuyruğu: uç nokta verilene kadar KAPALI (ağ isteği yok).
     Guide: performance/batch-analytics-events. */
  try {
    window.__btaAnalitik = oturumTelemetrisiBaslat();
    /* Çizim atlanınca/başlayınca haber veren olay (guide:
       performance/efficient-background-processing). `content-visibility: auto`
       kullanan her bölüm kendi olayını yayar; bugün dinleyen ağır iş yok,
       ileride canvas/animasyon eklenirse buradan duraklatılır. */
    /* Uzun animasyon kareleri + INP alt parçaları (guide:
       performance/identify-heavy-scripts, performance/identify-inp-causes).
       Yalnız ölçer; hiçbir veri gönderilmez. */
    window.__btaInp = inpIzlemeBaslat();
    document.querySelectorAll('#main > div > section').forEach((bolum) => {
      bolum.addEventListener('contentvisibilityautostatechange', (olay) => {
        bolum.dataset.cizimAtlandi = String(olay.skipped);
      });
    });
  } catch (hata) {
    console.error('[bta] Analitik başlatılamadı:', hata);
  }

}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', baslat, { once: true });
} else {
  baslat();
}

/* Özel öğe tanımı: <bta-rozet> (guide: html/custom-elements, shadow-dom,
   styling-web-components, prerendering-custom-elements). Tanım modül
   yüklenirken bir kez yapılır; HTML'de öğe tanımdan ÖNCE bulunabilir ve
   tarayıcı tanım anında yükseltir (upgrade). */
import './components/rozet.js';

/* Global hata yakalama — `cause` zinciri (guide: js/js §2).
   Yükleme sırasındaki hatalar sessizce yutulmaz; konsola tek satır düşer,
   kullanıcıya ek arayüz gösterilmez (parite korunur). */
function hataRaporla(olay) {
  const hata = olay.error ?? olay.reason;
  const sarmal =
    hata instanceof Error
      ? hata
      : new Error('Bilinmeyen hata', { cause: hata });
  console.error('[bta]', sarmal.message, sarmal.cause ?? '');
}
window.addEventListener('error', hataRaporla);
window.addEventListener('unhandledrejection', hataRaporla);
