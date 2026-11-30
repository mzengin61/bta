/**
 * ============================================================================
 *  js/bta/hata-bildirimi.js — Erişilebilir hata duyurusu
 *  Kaynak: Modern Web Guidance → accessibility/accessible-error-announcement
 * ============================================================================
 *
 *  Neden: `:user-invalid` yalnız GÖRSEL durum verir. Ekran okuyucu için
 *  `aria-invalid` ve hata metninin `aria-describedby` ile bağlanması gerekir.
 *  Ayrıca hata, sayfa açılışında değil kullanıcı alanla etkileşime girdiğinde
 *  duyurulmalıdır (Firefox/Safari boş `required` alanı açılışta geçersiz sayar).
 *
 *  Bu modül o formu olmayan sayfalarda da yüklenir; form yoksa hiçbir şey yapmaz.
 *  İleride bir sipariş/teklif formu eklendiğinde hazır çalışır.
 *
 *  Sözleşme:
 *   <input required data-error="eposta-hata">
 *   <span id="eposta-hata">Geçerli bir e-posta girin.</span>
 */
import { duyur } from '../lib/bildirim.js';

/** Hata metnini aria-describedby'ye yalnız görünürken ekler. */
function hatayiBagla(alan, gorunur) {
  const hataId = alan.dataset.error;
  if (!hataId) return;
  const kimlikler = (alan.getAttribute('aria-describedby') || '')
    .split(/\s+/)
    .filter((k) => k && k !== hataId);
  if (gorunur) kimlikler.push(hataId);
  if (kimlikler.length) alan.setAttribute('aria-describedby', kimlikler.join(' '));
  else alan.removeAttribute('aria-describedby');
}

/** Ekran okuyucunun okuyacağı metin: aria-hidden içerik çıkarılır. */
function okunurMetin(dugum) {
  const kopya = dugum.cloneNode(true);
  kopya.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
  return kopya.textContent.replace(/\s+/g, ' ').trim();
}

/** Bir alanın hatasını kibar bölgede duyurur (odak sonraki alana geçmeden önce). */
function hatayiDuyur(alan) {
  const hata = document.getElementById(alan.dataset.error);
  if (!hata) return;
  const etiket = alan.labels?.[0] ? `${okunurMetin(alan.labels[0])}: ` : '';
  duyur(`${etiket}${okunurMetin(hata)}`, { gecikme: 500 });
}

/* Bu betiğin işaretlemediği (ör. sunucudan gelen) aria-invalid'e dokunulmaz. */
const isaretli = new WeakSet();
const duyurulmus = new WeakSet();

/**
 * Görsel (:user-invalid) ve programatik (aria-invalid) durumu eşitler.
 * @param {Element} alan
 * @param {boolean} [duyurusuz]
 */
export function hatayiEsitle(alan, duyurusuz = false) {
  if (!alan?.matches?.('input, select, textarea')) return;
  const gecersiz = alan.matches(':user-invalid');

  if (gecersiz) {
    alan.setAttribute('aria-invalid', 'true');
    hatayiBagla(alan, true);
    isaretli.add(alan);
    if (!duyurusuz && !duyurulmus.has(alan)) {
      hatayiDuyur(alan);
      duyurulmus.add(alan);
    }
  } else if (isaretli.has(alan) || alan.getAttribute('aria-invalid') !== 'true') {
    alan.setAttribute('aria-invalid', 'false');
    hatayiBagla(alan, false);
    isaretli.delete(alan);
    duyurulmus.delete(alan);
  }
}

export function hataBildirimiBaslat(kok = document) {
  const alanlar = kok.querySelectorAll('input, select, textarea');
  if (alanlar.length === 0) return false; // form yok — modül sessizce bekler

  // Başlangıçta hepsi aria-invalid="false" (açılışta erken "geçersiz" duyurusunu önler).
  alanlar.forEach((a) => hatayiEsitle(a, true));

  // blur → göster ve duyur; input → temizle
  document.addEventListener('blur', (e) => hatayiEsitle(e.target, false), true);
  document.addEventListener('input', (e) => {
    if (e.target.hasAttribute('aria-invalid')) hatayiEsitle(e.target, true);
  });
  document.addEventListener('change', (e) => hatayiEsitle(e.target, false), true);

  // Başarısız gönderim: her hatalı alanda 'invalid' olayı tetiklenir (kabarmaz).
  document.addEventListener(
    'invalid',
    (e) => {
      duyurulmus.add(e.target); // odak zaten o alana gider, hata orada okunur
      hatayiEsitle(e.target, true);
    },
    true,
  );

  // Sıfırlama :user-invalid durumunu gecikmeli temizler.
  document.addEventListener(
    'reset',
    (e) => setTimeout(() => [...e.target.elements].forEach((a) => hatayiEsitle(a, true)), 0),
    true,
  );

  return true;
}
