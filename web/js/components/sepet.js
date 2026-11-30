/**
 * js/components/sepet.js — Sepet çekmecesi + alt bar özeti + sayaçlar
 * Fiyat yazmaz: tutarlar sepet modelinden (js/config/sepet.js) gelir.
 */
import { el } from '../lib/dom.js';
import { paraBicimle } from '../lib/para.js';
import { kdvDahildenAyristir } from '../lib/para.js';
import { guvenliYaz } from '../lib/guvenli-html.js';
import { renkBul } from '../data/renkler.js';
import { ADET } from '../data/fiyatlar.js';
import { sepetSatirEtiketi } from '../config/sepet.js';
import { duyur } from '../lib/bildirim.js';

/**
 * @param {{sepet: ReturnType<typeof import('../config/sepet.js').sepetOlustur>,
 *          durum: ReturnType<typeof import('../config/durum.js').durumOlustur>,
 *          onay: {sor: Function}, toast: {goster: Function},
 *          onWhatsapp: ()=>string}} ayar
 */
export function sepetBileseniOlustur({ sepet, durum, onay, toast, onWhatsapp }) {
  const list = el('cartItemsContainer');
  const bosDurum = el('cartEmptyState');
  const kalemRozeti = el('cartItemCountBadge');
  const toplamAdet = el('cartTotalPieces');
  const araToplam = el('cartSubtotal');
  const kdvTutari = el('cartVat');
  const genelToplam = el('cartGrandTotal');
  /* Boş sepet gizleme hedefleri (guide: erişilebilirlik — boş durumda
     tutar/CTA gösterilmez). */
  const ozetBlogu = el('cartTotalsBlock');
  const siparisDugmesi = document.querySelector('[data-cart-order]');
  const baslikSayaci = el('headerCartCount');
  const navSayaci = el('navCartCountBadge');

  /* Alt bar (mobil sabit bar) öğeleri */
  const barOnek = el('footerBarPrefix');
  const barOlcu = el('footerSummarySize');
  const barNokta = el('footerSummaryDot');
  const barRenk = el('footerSummaryColor');
  const barAlt = el('footerBarSubLine');
  const barEtiket = el('footerTotalLabel');
  const barTutar = el('footerTotalPrice');
  const altDugme = el('openDrawerBottomBtn');
  const altIkon = el('bottomBtnIcon');
  const altMetin = el('bottomBtnText');
  const waDugmesi = el('footerQuickWhatsAppBtn');
  const sepetWaDugmesi = el('cartModalWhatsAppBtn');
  const modalWaDugmesi = el('modalWhatsAppBtn');

  /** Sepet satırı DOM'u — tek şablon. */
  function satirKur(kalem) {
    const renk = renkBul(kalem.renkId);
    const kart = document.createElement('div');
    kart.className = 'bta-cart-product';
    /* Guide: security/sanitize-untrusted-html — HTML üretimi tek kapıdan:
       `innerHTML` yerine Sanitizer API (yoksa kısıtlı ayrıştırıcı). */
    guvenliYaz(kart, `
        <div class="bta-cart-product-head">
          <div class="bta-cart-product-swatch" style="background-color:${renk.hex};border-color:${renk.kenar}" aria-hidden="true"></div>
          <div class="bta-cart-product-name">
            <strong>${kalem.l} × ${kalem.w} × ${kalem.h} cm</strong>
            <span>${renk.ad} · <strong class="bta-cart-unit-emphasis">${paraBicimle(kalem.birimFiyat)}/adet</strong> <small>(KDV hariç)</small></span>
          </div>
          <button type="button" class="bta-cart-remove" data-action="remove" data-id="${kalem.id}" title="Ürünü kaldır" aria-label="${sepetSatirEtiketi(kalem)} ürünü kaldır"><span class="material-symbols-outlined" aria-hidden="true">delete</span></button>
        </div>
        
        <div class="bta-cart-quantity"><div class="bta-cart-stepper">
          <button type="button" data-action="decrease" data-id="${kalem.id}" aria-label="Adedi ${ADET.sepetAdimi} azalt">−</button>
          <strong>${kalem.adet}</strong>
          <button type="button" data-action="increase" data-id="${kalem.id}" aria-label="Adedi ${ADET.sepetAdimi} artır">+</button>
        </div></div>
        <div class="bta-cart-line"><span>Kalem tutarı <small>KDV hariç</small></span><strong>${paraBicimle(kalem.birimFiyat * kalem.adet)}</strong></div>
      `);
    return kart;
  }

  /** Sepet listesini yeniden çizer. */
  function listeyiCiz() {
    if (!list) return;
    const kalemler = sepet.kalemler;
    list.replaceChildren();

    if (kalemler.length === 0) {
      list.classList.add('hidden');
      bosDurum?.classList.remove('hidden');
      bosDurum?.classList.add('flex');
      return;
    }

    list.classList.remove('hidden');
    bosDurum?.classList.add('hidden');
    bosDurum?.classList.remove('flex');
    kalemler.forEach((k) => list.append(satirKur(k)));
  }

  /** Tüm sepet arayüzünü (sayac, çekmece, alt bar, WhatsApp bağlantıları) günceller. */
  /** İlk çizimde duyuru yapılmaz; yalnız değişimde. */
  let ilkCizim = true;

  function guncelle() {
    const { kalemSayisi, adet, net } = sepet.ozet();
    /* Sepetteki birim fiyatlar KDV DAHİL'dir (fiyatlar.js → kdvDahil).
       Bu yüzden matrah/KDV, dahil toplamdan AYRILIR; toplam büyütülmez. */
    const { net: ara, kdv, toplam } = kdvDahildenAyristir(net);

    if (baslikSayaci) baslikSayaci.textContent = kalemSayisi;
    if (navSayaci) navSayaci.textContent = kalemSayisi;
    if (kalemRozeti) kalemRozeti.textContent = `${kalemSayisi} Farklı Kalem`;
    if (toplamAdet) toplamAdet.textContent = `${adet} Adet`;
    if (araToplam) araToplam.textContent = paraBicimle(ara);
    if (kdvTutari) kdvTutari.textContent = paraBicimle(kdv);
    if (genelToplam) genelToplam.textContent = paraBicimle(toplam);

    /* Boş sepette tutar bloğu ve sipariş düğmesi gizlenir: aksi hâlde
       sıfır tutarlar ve pasif bir sipariş butonu görünür. Sepete bir kalem
       girince blok kendiliğinden açılır. */
    const sepetVar = kalemSayisi > 0;
    if (ozetBlogu) ozetBlogu.hidden = !sepetVar;
    if (siparisDugmesi) siparisDugmesi.hidden = !sepetVar;

    const d = durum.deger;
    const aktifToplam = durum.netTutar; /* zaten KDV dahil */

    if (kalemSayisi > 0) {
      if (barOnek) barOnek.textContent = 'Sepet:';
      if (barOlcu) barOlcu.textContent = `${kalemSayisi} Kalem`;
      if (barNokta) barNokta.style.display = 'inline-block';
      if (barRenk) barRenk.textContent = `${adet} Adet`;
      if (barAlt) guvenliYaz(barAlt, '<span>Çoklu Sipariş Kalemi</span>');
      if (barEtiket) barEtiket.textContent = 'Sepet Toplamı (KDV Dahil)';
      if (barTutar) barTutar.textContent = paraBicimle(toplam);
      if (altIkon) altIkon.textContent = 'shopping_bag';
      if (altMetin) altMetin.textContent = `Sepeti İncele (${kalemSayisi})`;
    } else {
      if (barOnek) barOnek.textContent = 'Aktif Seçim:';
      if (barOlcu) barOlcu.textContent = `${d.l} × ${d.w} × ${d.h} cm`;
      if (barNokta) barNokta.style.display = 'inline-block';
      if (barRenk) barRenk.textContent = renkBul(d.renkId).ad;
      if (barAlt) {
        guvenliYaz(barAlt, `<span>${paraBicimle(durum.birimFiyat)}</span>/adet • <span>${d.adet} Adet</span> (KDV Hariç)`);
      }
      if (barEtiket) barEtiket.textContent = 'Toplam Tutar (KDV Dahil)';
      if (barTutar) barTutar.textContent = paraBicimle(aktifToplam);
      if (altIkon) altIkon.textContent = 'tune';
      if (altMetin) altMetin.textContent = 'Yapılandır & Sepete Ekle';
    }

    // Sepet toplamı değiştiğinde ekran okuyucuya kibar duyuru (ilk çizim hariç).
    if (!ilkCizim) duyur(`Sepet güncellendi: ${kalemSayisi} kalem, ${adet} adet, toplam ${paraBicimle(toplam)}`);
    ilkCizim = false;

    const waHref = onWhatsapp();
    [sepetWaDugmesi, waDugmesi, modalWaDugmesi].forEach((a) => a?.setAttribute('href', waHref));

    listeyiCiz();
  }

  /* ---- Satır içi eylemler (delegasyon) ---- */
  list?.addEventListener('click', async (e) => {
    const dugme = e.target.closest?.('[data-action]');
    if (!dugme) return;
    const id = dugme.getAttribute('data-id');
    const kalem = sepet.kalemler.find((k) => k.id === id);
    if (!kalem) return;
    const eylem = dugme.getAttribute('data-action');

    if (eylem === 'increase') {
      sepet.adetAyarla(id, kalem.adet + ADET.sepetAdimi);
      return;
    }

    if (eylem === 'decrease') {
      if (kalem.adet > ADET.sepetAdimi) {
        sepet.adetAyarla(id, kalem.adet - ADET.sepetAdimi);
      } else {
        kalemSil(kalem, dugme);
      }
      return;
    }

    if (eylem === 'remove') kalemSil(kalem, dugme);
  });

  async function kalemSil(kalem, tetikleyen) {
    const onaylandi = await onay.sor({
      baslik: 'Ürünü kaldıralım mı?',
      mesaj: `${kalem.l} × ${kalem.w} × ${kalem.h} cm • ${renkBul(kalem.renkId).ad} • ${kalem.adet} adet sepetinizden kaldırılacak.`,
      onayMetni: 'Evet, kaldır',
    });
    if (!onaylandi) {
      tetikleyen?.focus?.();
      return;
    }
    sepet.cikar(kalem.id);
    toast.goster('Ürün sepetinizden kaldırıldı.');
    (list?.querySelector('[data-action="remove"]') ?? el('cartEmptyConfigureBtn'))?.focus?.();
  }

  async function sepetiTemizle(tetikleyen) {
    const onaylandi = await onay.sor({
      baslik: 'Sepeti temizleyelim mi?',
      mesaj: 'Sepetinizdeki tüm ürünler kaldırılacak.',
      onayMetni: 'Evet, temizle',
    });
    if (!onaylandi) {
      tetikleyen?.focus?.();
      return;
    }
    sepet.temizle();
    toast.goster('Sepetiniz temizlendi.');
    (list?.querySelector('[data-action="remove"]') ?? el('cartEmptyConfigureBtn'))?.focus?.();
  }

  sepet.dinle(guncelle);

  return { guncelle, sepetiTemizle, altDugme };
}
