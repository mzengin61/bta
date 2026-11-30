/**
 * js/components/onizleme.js — Teknik önizleme kartı (rozet + ölçü + renk + SVG)
 */
import { el } from '../lib/dom.js';
import { onizlemeyiBoya } from '../lib/onizleme.js';
import { renkBul } from '../data/renkler.js';

export function onizlemeBileseniOlustur() {
  const boyutRozeti = el('previewSizeBadge');
  const renkAdi = el('previewColorName');
  const rozetNoktasi = el('previewBadgeDot');
  const ipucuNoktasi = el('tintIndicatorDot');
  const ipucuMetni = el('tintIndicatorText');
  const dimEn = el('previewDimEn');
  const dimKoruk = el('previewDimKoruk');
  const dimBoy = el('previewDimBoy');

  /** @param {{l:number,w:number,h:number,renkId:string}} durum */
  function guncelle(durum) {
    const renk = renkBul(durum.renkId);
    if (boyutRozeti) boyutRozeti.textContent = `${durum.l} × ${durum.w} × ${durum.h} cm`;
    if (renkAdi) renkAdi.textContent = renk.ad;
    if (rozetNoktasi) rozetNoktasi.style.backgroundColor = renk.hex;
    if (ipucuNoktasi) ipucuNoktasi.style.backgroundColor = renk.hex;
    if (ipucuMetni) ipucuMetni.textContent = `${renk.ad} gövde • Burgu sap`;
    if (dimEn) dimEn.textContent = `${durum.l} cm`;
    if (dimKoruk) dimKoruk.textContent = `${durum.w} cm`;
    if (dimBoy) dimBoy.textContent = `${durum.h} cm`;

    onizlemeyiBoya(durum);
  }

  return { guncelle };
}
