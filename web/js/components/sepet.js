/**
 * ============================================================================
 *  js/components/sepet.js — Sepet paneli (DOM)
 * ============================================================================
 *  HESAP YAPMAZ: tüm tutarlar js/lib/sepet-hesap.js'ten okunur.
 *  Sepet bir ÖDEME sepeti değil, WhatsApp'a gönderilen SİPARİŞ LİSTESİ'dir;
 *  bu yüzden "ödeme" dili kullanılmaz.
 * ============================================================================
 */
import { el } from '../lib/dom.js';
import { paraBicimle } from '../lib/para.js';
import { guvenliYaz } from '../lib/guvenli-html.js';
import { renkBul } from '../data/renkler.js';
import { ADET } from '../data/fiyatlar.js';
import { sepetSatirEtiketi } from '../config/sepet.js';
import { duyur } from '../lib/bildirim.js';
import { satirHesabi, sepetHesabi, olcudekiRenkler, adetYaz } from '../lib/sepet-hesap.js';
import { SATIS_MODELI, siparisMesaji } from '../lib/mesaj.js';

/* Geri al bildiriminin ekranda kalma süresi (ms). */
const GERI_AL_SURESI = 5000;

export function sepetBileseniOlustur({ sepet, durum, onay, toast, onWhatsapp, onSepetAc }) {
  const list = el('cartItemsContainer');
  const bosDurum = el('cartEmptyState');
  const kalemRozeti = el('cartItemCountBadge');
  const baslik = el('cartSheetTitle');
  const toplamAdet = el('cartTotalPieces');
  const araToplam = el('cartSubtotal');
  const kdvTutari = el('cartVat');
  const genelToplam = el('cartGrandTotal');
  const ozetBlogu = el('cartTotalsBlock');
  const siparisDugmesi = document.querySelector('[data-cart-order]');
  const kargoNotu = el('cartShippingNote');
  const odemeNotu = el('cartPaymentNote');
  const depoNotu = el('cartStorageNote');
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

  const fiyatli = SATIS_MODELI === 'fiyatli';

  /* -------------------------------------------------------------------------
   *  Etiketler: model seçimine göre tek yerden
   * ----------------------------------------------------------------------- */
  function etiketleriUygula() {
    if (baslik) baslik.textContent = fiyatli ? 'Sepetim' : 'Teklif Listesi';
    if (kargoNotu) kargoNotu.hidden = !fiyatli;
    /* Ödeme cümlesi metin onayına bağlı: hidden kaldırılmadan yayınlanmaz. */
  }

  /* -------------------------------------------------------------------------
   *  Satır şablonu
   * ----------------------------------------------------------------------- */
  function satirKur(kalem) {
    const renk = renkBul(kalem.renkId);
    const h = satirHesabi(kalem);
    const kart = document.createElement('div');
    kart.className = 'bta-cart-product';
    kart.setAttribute('data-kalem', kalem.id);

    const adetKutusu = fiyatli
      ? `<div class="bta-cart-quantity">
           <label class="bta-cart-qty-label" for="adet-${kalem.id}">Adet</label>
           <div class="bta-cart-stepper">
             <button type="button" data-action="decrease" data-id="${kalem.id}" aria-label="Adedi ${ADET.sepetAdimi} azalt">−</button>
             <input class="bta-cart-qty-input" id="adet-${kalem.id}" data-action="set-qty" data-id="${kalem.id}"
                    type="number" inputmode="numeric" min="${ADET.altSinir}" step="${ADET.sepetAdimi}"
                    value="${kalem.adet}" aria-label="${sepetSatirEtiketi(kalem)} adet"
                    aria-describedby="adet-yardim-${kalem.id}">
             <button type="button" data-action="increase" data-id="${kalem.id}" aria-label="Adedi ${ADET.sepetAdimi} artır">+</button>
           </div>
           <small class="bta-cart-qty-help" id="adet-yardim-${kalem.id}">${ADET.altSinir} adetten az olamaz · ${ADET.sepetAdimi}'lik adım</small>
         </div>`
      : `<div class="bta-cart-quantity">
           <span class="bta-cart-qty-label">Adet</span>
           <div class="bta-cart-stepper">
             <button type="button" data-action="decrease" data-id="${kalem.id}" aria-label="Adedi ${ADET.sepetAdimi} azalt">−</button>
             <strong>${adetYaz(kalem.adet)}</strong>
             <button type="button" data-action="increase" data-id="${kalem.id}" aria-label="Adedi ${ADET.sepetAdimi} artır">+</button>
           </div>
         </div>`;

    const tutarBlogu = fiyatli
      ? `<div class="bta-cart-line">
           <span>${paraBicimle(h.birimFiyat)} × ${adetYaz(h.adet)} <small>KDV hariç</small></span>
           <strong>${paraBicimle(h.matrahTL)}</strong>
         </div>`
      : '';

    guvenliYaz(kart, `
        <div class="bta-cart-product-head">
          <div class="bta-cart-product-thumb" aria-hidden="true">
            <svg viewBox="0 0 24 32" width="22" height="29" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
              <path d="M4 9h16l1 20H3L4 9Z"/><path d="M8.5 9V6.5a3.5 3.5 0 0 1 7 0V9"/>
            </svg>
            <span class="bta-cart-product-swatch" style="background-color:${renk.hex};border-color:${renk.kenar}"></span>
          </div>
          <div class="bta-cart-product-name">
            <strong>${kalem.l} × ${kalem.w} × ${kalem.h} cm</strong>
            <span>${renk.ad}</span>
          </div>
          <button type="button" class="bta-cart-remove" data-action="remove" data-id="${kalem.id}"
                  title="Ürünü kaldır" aria-label="${sepetSatirEtiketi(kalem)} ürünü kaldır">
            <span class="material-symbols-outlined" aria-hidden="true">delete</span>
          </button>
        </div>
        ${adetKutusu}
        <div class="bta-cart-row-actions">
          <button type="button" class="bta-cart-link" data-action="change-color" data-id="${kalem.id}">Rengi değiştir</button>
        </div>
        ${tutarBlogu}
      `);

    /* "Rengi değiştir" açılır listesi — yalnız o ölçüde üretilen renkler. */
    const renkler = olcudekiRenkler(kalem.l, kalem.w, kalem.h);
    if (renkler.length > 1) {
      const secici = document.createElement('div');
      secici.className = 'bta-cart-colors';
      secici.hidden = true;
      secici.setAttribute('data-color-picker', kalem.id);
      renkler.forEach((anahtar) => {
        const r = renkBul(anahtar === 'renkli' ? 'bordo' : anahtar);
        const d = document.createElement('button');
        d.type = 'button';
        d.className = 'bta-cart-color-opt';
        d.dataset.action = 'pick-color';
        d.dataset.id = kalem.id;
        d.dataset.renk = anahtar;
        if (anahtar === kalem.renkId) d.setAttribute('aria-current', 'true');
        d.innerHTML =
          `<span class="bta-cart-color-dot" style="background-color:${r.hex};border-color:${r.kenar}"></span>` +
          `<span>${anahtar === 'renkli' ? 'Renkli (11 renk)' : r.ad}</span>`;
        secici.append(d);
      });
      kart.append(secici);
    } else {
      kart.querySelector('[data-action="change-color"]')?.remove();
    }

    return kart;
  }

  /* -------------------------------------------------------------------------
   *  Çizim
   * ----------------------------------------------------------------------- */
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

  let ilkCizim = true;

  function guncelle() {
    const kalemler = sepet.kalemler;
    /* TEK HESAP: ekrandaki her sayı buradan gelir. */
    const h = sepetHesabi(kalemler);
    const sepetVar = h.kalemSayisi > 0;

    /* Rozet = KALEM SAYISI (adet değil) — kullanıcı talebi. */
    if (baslikSayaci) baslikSayaci.textContent = String(h.kalemSayisi);
    if (navSayaci) navSayaci.textContent = String(h.kalemSayisi);
    if (kalemRozeti) {
      kalemRozeti.textContent = sepetVar
        ? `${h.kalemSayisi} Farklı Kalem · ${adetYaz(h.adet)} Adet`
        : 'Henüz ürün yok';
    }

    if (toplamAdet) toplamAdet.textContent = `${adetYaz(h.adet)} Adet`;
    if (araToplam) araToplam.textContent = paraBicimle(h.matrahTL);
    if (kdvTutari) kdvTutari.textContent = paraBicimle(h.kdvTL);
    if (genelToplam) genelToplam.textContent = paraBicimle(h.toplamTL);

    /* Boş sepette: toplamlar ve sipariş butonu YOK, yalnız "Ölçü seç". */
    if (ozetBlogu) ozetBlogu.hidden = !sepetVar;
    if (siparisDugmesi) siparisDugmesi.hidden = !sepetVar;
    if (kargoNotu) kargoNotu.hidden = !sepetVar || !fiyatli;
    if (odemeNotu) odemeNotu.hidden = !sepetVar;
    if (depoNotu) depoNotu.hidden = sepet.depolamaVar !== false;

    /* Teklif modelinde tutar/KDV alanları tamamen kalkar. */
    document.querySelectorAll('[data-kdv-satiri]').forEach((n) => (n.hidden = !fiyatli));
    document.querySelectorAll('[data-kdv-etiket]').forEach((n) => (n.hidden = !fiyatli));

    /* Alt bar */
    const d = durum.deger;
    if (sepetVar) {
      if (barOnek) barOnek.textContent = fiyatli ? 'Sepet:' : 'Liste:';
      if (barOlcu) barOlcu.textContent = `${h.kalemSayisi} Kalem`;
      if (barNokta) barNokta.style.display = 'inline-block';
      if (barRenk) barRenk.textContent = `${adetYaz(h.adet)} Adet`;
      if (barAlt) guvenliYaz(barAlt, fiyatli ? '<span>KDV dahil</span>' : '<span>Teklif listesi</span>');
      if (barEtiket) barEtiket.textContent = 'Toplam (KDV Dahil)';
      if (barTutar) barTutar.textContent = paraBicimle(h.toplamTL);
      if (altIkon) altIkon.textContent = 'shopping_bag';
      if (altMetin) altMetin.textContent = `Sepeti İncele (${h.kalemSayisi})`;
    } else {
      if (barOnek) barOnek.textContent = 'Aktif Seçim:';
      if (barOlcu) barOlcu.textContent = `${d.l} × ${d.w} × ${d.h} cm`;
      if (barNokta) barNokta.style.display = 'inline-block';
      if (barRenk) barRenk.textContent = renkBul(d.renkId).ad;
      if (barAlt) {
        guvenliYaz(barAlt, `<span>${paraBicimle(durum.birimFiyat)}</span>/adet • <span>${d.adet} Adet</span> KDV dahil`);
      }
      if (barEtiket) barEtiket.textContent = 'Toplam (KDV Dahil)';
      if (barTutar) barTutar.textContent = paraBicimle(durum.netTutar);
      if (altIkon) altIkon.textContent = 'tune';
      if (altMetin) altMetin.textContent = 'Yapılandır & Sepete Ekle';
    }

    if (!ilkCizim) {
      duyur(`Sepet güncellendi: ${h.kalemSayisi} kalem, ${h.adet} adet, toplam ${paraBicimle(h.toplamTL)}`);
    }
    ilkCizim = false;

    /* WhatsApp sepet bağlantısı — tek üretici (lib/mesaj.js).
       `onWhatsapp()` sepet doluysa sepet mesajını, boşsa aktif kalemi verir. */
    const waHref = onWhatsapp();
    document.querySelectorAll('[data-wa-siparis]').forEach((a) => a?.setAttribute('href', waHref));
    kopyalaDugmesiniHazirla(sepet.kalemler.length > 0 ? siparisMesaji({ kalemler: sepet.kalemler }) : '');

    listeyiCiz();
  }

  /* -------------------------------------------------------------------------
   *  "Sipariş özetini kopyala"
   *  WhatsApp metni uzun sepetlerde (≥20 kalem) bazı Android/iOS
   *  sürümlerinde kesilebiliyor. Bu düğme AYNI metni (aynı üretici:
   *  siparisMesaji) panoya yazar; kullanıcı WhatsApp'ta yapıştırır.
   *  Metin kısaltılmaz, sadeleştirilmez — birebir aynı özet.
   * ----------------------------------------------------------------------- */
  const kopyalaDugmesi = el('cartCopyOrderBtn');
  const kopyalaMetni = el('cartCopyOrderBtnText');
  const kopyalaNotu = el('cartCopyOrderNote');
  let kopyalanacakMetin = '';

  function kopyalaDugmesiniHazirla(metin) {
    kopyalanacakMetin = metin;
    if (kopyalaDugmesi) kopyalaDugmesi.hidden = !metin;
  }

  kopyalaDugmesi?.addEventListener('click', async () => {
    if (!kopyalanacakMetin) return;
    let basarili = false;
    try {
      await navigator.clipboard.writeText(kopyalanacakMetin);
      basarili = true;
    } catch {
      /* Pano API izni yoksa (http, eski tarayıcı) sessiz yedek yol. */
      const alan = document.createElement('textarea');
      alan.value = kopyalanacakMetin;
      alan.setAttribute('readonly', '');
      alan.style.position = 'fixed';
      alan.style.opacity = '0';
      document.body.append(alan);
      alan.select();
      try { basarili = document.execCommand('copy'); } catch { basarili = false; }
      alan.remove();
    }
    if (kopyalaMetni) kopyalaMetni.textContent = basarili ? 'Kopyalandı' : 'Kopyalanamadı';
    if (kopyalaNotu) kopyalaNotu.hidden = false;
    setTimeout(() => {
      if (kopyalaMetni) kopyalaMetni.textContent = 'Sipariş özetini kopyala';
      if (kopyalaNotu) kopyalaNotu.hidden = true;
    }, 4000);
  });

  /* -------------------------------------------------------------------------
   *  Satır eylemleri
   * ----------------------------------------------------------------------- */
  list?.addEventListener('click', (e) => {
    const dugme = e.target.closest?.('[data-action]');
    if (!dugme) return;
    const id = dugme.getAttribute('data-id');
    const kalem = sepet.kalemler.find((k) => k.id === id);
    if (!kalem) return;
    const eylem = dugme.getAttribute('data-action');

    if (eylem === 'increase') {
      sepet.adetArtir(id);
      return;
    }

    if (eylem === 'decrease') {
      const sonuc = sepet.adetAzalt(id);
      /* Alt sınırdayken azaltma = silme (onay penceresi YOK, geri al var). */
      if (sonuc === null) kalemSil(kalem, dugme);
      return;
    }

    if (eylem === 'remove') {
      kalemSil(kalem, dugme);
      return;
    }

    if (eylem === 'change-color') {
      const secici = list.querySelector(`[data-color-picker="${id}"]`);
      if (!secici) return;
      secici.hidden = !secici.hidden;
      dugme.setAttribute('aria-expanded', String(!secici.hidden));
      if (!secici.hidden) secici.querySelector('button')?.focus();
      return;
    }

    if (eylem === 'pick-color') {
      const renkId = dugme.getAttribute('data-renk');
      const sonuc = sepet.renkDegistir(id, renkId);
      if (!sonuc.degisti) {
        toast.goster('Bu renk seçili ölçüde üretilmiyor.');
        return;
      }
      toast.goster(sonuc.sebep === 'birlesti' ? 'Aynı ürünle birleştirildi.' : 'Renk güncellendi.');
    }
  });

  /* Elle yazılan adet: sessizce düzeltme YOK — kısa uyarı + doğru değer. */
  list?.addEventListener('change', (e) => {
    const girdi = e.target.closest?.('[data-action="set-qty"]');
    if (!girdi) return;
    const id = girdi.getAttribute('data-id');
    const sonuc = sepet.adetAyarla(id, girdi.value);
    if (sonuc.duzeltildi) {
      toast.goster(adetUyarisi(sonuc.sebep, sonuc.adet));
      girdi.value = String(sonuc.adet);
      girdi.setAttribute('aria-invalid', 'false');
    }
  });

  list?.addEventListener('keydown', (e) => {
    const girdi = e.target.closest?.('[data-action="set-qty"]');
    if (!girdi || e.key !== 'Enter') return;
    e.preventDefault();
    girdi.blur();
  });

  /** Düzeltme sebebine göre kısa, açıklayıcı uyarı. */
  function adetUyarisi(sebep, adet) {
    switch (sebep) {
      case 'alt-sinir':
        return `En az ${ADET.altSinir} adet sipariş edilebilir; ${adet} adete getirildi.`;
      case 'adim':
        return `Adet ${ADET.sepetAdimi}'lik adımlarla seçilir; ${adet} adete getirildi.`;
      case 'sayi-degil':
        return `Geçerli bir adet yazın; ${adet} adete getirildi.`;
      case 'ust-sinir':
        return `Üst sınıra ulaşıldı; ${adet} adete getirildi.`;
      default:
        return `Adet ${adet} olarak güncellendi.`;
    }
  }

  /* -------------------------------------------------------------------------
   *  Silme + 5 saniyelik "Geri al"
   * ----------------------------------------------------------------------- */
  let geriAlZaman = null;

  function kalemSil(kalem, tetikleyen) {
    const etiket = sepetSatirEtiketi(kalem);
    const { silindi, kayit } = sepet.cikar(kalem.id);
    if (!silindi) return;

    /* Onay penceresi YOK: silme anında olur, geri alma 5 sn açık kalır.
       Tek silme için onay sormak akışı yavaşlatır; kaza ile silme geri
       alınabilir olduğu için risk düşük. */
    toast.gosterKalici(
      `${etiket} kaldırıldı.`,
      {
        etiket: 'Geri al',
        sure: GERI_AL_SURESI,
        eylem: () => {
          if (sepet.geriAl(kayit)) {
            toast.goster('Ürün geri eklendi.');
            duyur(`${etiket} sepetinize geri eklendi.`);
          } else {
            toast.goster('Ürün geri eklenemedi; fiyat listesinde değişiklik olmuş olabilir.');
          }
        },
      },
    );
    clearTimeout(geriAlZaman);
    geriAlZaman = setTimeout(() => {
      /* Süre doldu: geri alma kapandı (toast kendini gizler). */
      geriAlZaman = null;
    }, GERI_AL_SURESI);

    (list?.querySelector('[data-action="remove"]') ?? el('cartEmptyConfigureBtn'))?.focus?.();
  }

  /* -------------------------------------------------------------------------
   *  Temizleme: TEK onay penceresi burada
   * ----------------------------------------------------------------------- */
  async function sepetiTemizle(tetikleyen) {
    if (sepet.kalemler.length === 0) return;
    const onaylandi = await onay.sor({
      baslik: 'Sepeti temizleyelim mi?',
      mesaj: 'Sepetinizdeki tüm ürünler kaldırılacak. Bu işlem geri alınamaz.',
      onayMetni: 'Evet, temizle',
    });
    if (!onaylandi) {
      tetikleyen?.focus?.();
      return;
    }
    sepet.temizle();
    toast.goster('Sepetiniz temizlendi.');
    el('cartEmptyConfigureBtn')?.focus?.();
  }

  /* -------------------------------------------------------------------------
   *  Bildirim: ürün eklenince panel AÇILMAZ
   * ----------------------------------------------------------------------- */
  function eklendiBildir(mesaj) {
    toast.gosterEylemli(mesaj, { etiket: 'Sepeti gör', eylem: () => onSepetAc?.() });
  }

  /* -------------------------------------------------------------------------
   *  Açılış: kayıttan düşen kalem varsa bildir
   * ----------------------------------------------------------------------- */
  function acilistaBildir() {
    const atilan = sepet.atilanlariAl?.() ?? [];
    if (atilan.length === 0) return;
    const adet = atilan.length;
    toast.goster(
      adet === 1
        ? 'Sepetinizdeki 1 ürün artık üretilmiyor; listeden çıkarıldı.'
        : `Sepetinizdeki ${adet} ürün artık üretilmiyor; listeden çıkarıldı.`,
    );
  }

  etiketleriUygula();
  sepet.dinle(() => guncelle());

  return { guncelle, sepetiTemizle, altDugme, eklendiBildir, acilistaBildir };
}
