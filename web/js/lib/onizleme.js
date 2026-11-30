/**
 * js/lib/onizleme.js — 3D çanta SVG'sini renge ve ölçüye göre boyar.
 * DOM okur/yazar ama durum tutmaz.
 */
import { renkBul } from '../data/renkler.js';

/** Kraft ve beyaz için degrade durakları (fotoğrafik görünüm). */
const DEGRADE = {
  kraft: ['#c9a06b', '#c19965', '#b68c56', '#a67c48'],
  beyaz: ['#ffffff', '#f7f6f4', '#ebe7df', '#ded9cf'],
};

const SAP_RENGI = { kraft: '#b6905c' };

/**
 * @param {{l:number,w:number,h:number,renkId:string}} durum
 * @param {ParentNode} [kok]
 */
export function onizlemeyiBoya(durum, kok = document) {
  const sarmal = kok.getElementById?.('previewSvgWrapper') ?? kok.querySelector('#previewSvgWrapper');
  if (!sarmal) return;

  const renk = renkBul(durum.renkId);

  /* Gövde degradesi */
  const duraklar = sarmal.querySelectorAll('#kraftFront stop');
  if (duraklar.length) {
    duraklar.forEach((d) => d.removeAttribute('stop-opacity'));
    const palet = DEGRADE[renk.id];
    if (palet) {
      duraklar.forEach((d, i) => palet[i] && d.setAttribute('stop-color', palet[i]));
    } else {
      duraklar.forEach((d) => {
        d.setAttribute('stop-color', renk.hex);
        d.setAttribute('stop-opacity', '1');
      });
    }
  }

  /* Burgu sap */
  const sapRengi = SAP_RENGI[renk.id] ?? '#f8f8f5';
  const onSap = document.getElementById('bagHandleFront');
  const arkaSap = document.getElementById('bagHandleBack');
  if (onSap && arkaSap) {
    onSap.setAttribute('stroke', sapRengi);
    arkaSap.setAttribute('stroke', sapRengi);
  }

  /* Ölçü etiketleri */
  const yaz = (grupId, metin) => {
    sarmal.querySelectorAll(`#${grupId} text`).forEach((t) => { t.textContent = metin; });
  };
  yaz('width-dimension', `${durum.l} cm (en)`);
  yaz('height-dimension', `${durum.h} cm (boy)`);
  yaz('gusset-dimension', `${durum.w} cm (körük)`);
}
