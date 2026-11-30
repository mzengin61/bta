/**
 * js/lib/bildirim.js — Merkezi canlı bölge (aria-live)
 * ---------------------------------------------------------------------------
 * Tek "polite" ve tek "assertive" bölge: ekran okuyucu duyuruları dağınık
 * olmasın (Modern Web Guidance → accessibility §8 "Managing announcements").
 *
 * Kural: bölge DOM'da kalıcıdır, yalnız metni değişir. Göster→gizle yapılan
 * bölgeler güvenilir duyurulmaz; bu yüzden hep aynı düğüm kullanılır.
 */

const POLITE_ID = 'bta-live-polite';
const ASSERTIVE_ID = 'bta-live-assertive';

/** Bölge varsa döndürür, yoksa oluşturur (JS kapalıysa hiç oluşmaz). */
function bolge(id, aciliyet) {
  let el = document.getElementById(id);
  if (el) return el;
  el = document.createElement('div');
  el.id = id;
  el.className = 'visually-hidden';
  el.setAttribute('aria-live', aciliyet); // 'polite' | 'assertive'
  el.setAttribute('aria-atomic', 'true');
  if (aciliyet === 'assertive') el.setAttribute('role', 'status');
  document.body.append(el);
  return el;
}

let politeT = null;
let assertiveT = null;

/**
 * Kibar duyuru (toast, kaydetme, sepet eklendi).
 * @param {string} metin
 * @param {{gecikme?:number}} [secenek]  Varsayılan 150 ms: odak/duyuru çakışmasın.
 */
export function duyur(metin, { gecikme = 150 } = {}) {
  if (!metin) return;
  const el = bolge(POLITE_ID, 'polite');
  clearTimeout(politeT);
  // Aynı metin üst üste gelirse ekran okuyucu tekrar okumaz; sıfırla + yaz.
  el.textContent = '';
  politeT = setTimeout(() => { el.textContent = metin; }, gecikme);
}

/**
 * Acil duyuru (veri kaybı, oturum, kritik hata). Normalde kullanılmaz.
 * @param {string} metin
 */
export function duyurAcil(metin) {
  if (!metin) return;
  const el = bolge(ASSERTIVE_ID, 'assertive');
  clearTimeout(assertiveT);
  el.textContent = '';
  assertiveT = setTimeout(() => { el.textContent = metin; }, 50);
}
