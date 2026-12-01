/**
 * js/components/yapilandirici.js — Konfigüratör çekmecesi
 * Renk ızgarası, adet adımlayıcı, fiyat özeti ve "sepete ekle".
 * Fiyat yazmaz; durum.birimFiyat → js/data/fiyatlar.js
 */
import { el } from '../lib/dom.js';
import { guvenliYaz } from '../lib/guvenli-html.js';
import { paraBicimle } from '../lib/para.js';
import { satirHesabi } from '../lib/sepet-hesap.js';
import { RENKLER, renkBul, standartRenkler } from '../data/renkler.js';
import { urunBaglantisiGuncelle as whatsappUrunGuncelle } from '../core/whatsapp.js';
import { ADET } from '../data/fiyatlar.js';

const SECILI_SINIF =
  'ring-2 ring-primary ring-offset-2 ring-offset-surface scale-105 shadow-md border-2 border-primary';
const SECILI_DEGIL_SINIF =
  'border border-outline-variant/50 hover:border-primary/60 hover:scale-105 shadow-xs';

export function yapilandiriciBileseniOlustur({ durum, sepet, sepetBileseni, toast, onSepeteEklendi }) {
  const izgara = el('colorGrid');
  const uyari = el('colorSupportAlert');
  const renkSayaci = el('colorCountIndicator');
  const adetEkrani = el('modalQtyDisplay');
  const birimFiyatEl = el('modalUnitPrice');
  const netEl = el('modalNetPrice');
  const kdvEl = el('modalVatPrice');
  const toplamEl = el('modalTotalPrice');
  const modalAltBaslik = el('modalHeaderSub');
  const seciliRenkEtiketi = el('selectedColorLabel');
  const seciliRenkNoktasi = el('selectedColorDotPreview');
  const artiDugmesi = el('modalQtyPlus');
  const eksiDugmesi = el('modalQtyMinus');
  const cipSatiri = el('compactQtyRow');
  const ekleDugmesi = el('modalAddToCartBtn');

  /* ---------------- Renk ızgarası ---------------- */
  function swatchKur(renk) {
    const secili = durum.deger.renkId === renk.id;
    const dugme = document.createElement('button');
    dugme.type = 'button';
    dugme.dataset.color = renk.id;
    dugme.dataset.name = renk.ad;
    dugme.dataset.hex = renk.hex;
    dugme.title = renk.ad;
    /* Seçim durumu erişilebilirlik ağacında da duyurulur (guide: forms/forms §2).
       Renk adı zaten `title` + `data-name` ile var; görünür çıktı değişmez. */
    dugme.setAttribute('aria-pressed', String(secili));
    dugme.className = `w-11 h-11 rounded-full p-0.5 flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-90 relative ${
      secili ? SECILI_SINIF : SECILI_DEGIL_SINIF
    }`;

    const ic = document.createElement('div');
    ic.className =
      'w-full h-full rounded-full flex items-center justify-center shadow-inner border pointer-events-none';
    ic.style.backgroundColor = renk.hex;
    ic.style.borderColor = renk.kenar;

    if (secili) {
      const tik = document.createElement('span');
      tik.className = `material-symbols-outlined text-[18px] font-bold leading-none ${
        renk.yazi === '#ffffff' ? 'text-white' : 'text-primary'
      }`;
      tik.style.color = renk.yazi;
      tik.textContent = 'check';
      ic.append(tik);
    }

    dugme.append(ic);
    return dugme;
  }

  function renkIzgarasiniCiz() {
    if (!izgara) return;
    const tumu = durum.tumRenkler;
    const gorunur = tumu ? RENKLER : standartRenkler();

    izgara.replaceChildren();
    izgara.className = tumu
      ? 'grid grid-cols-5 gap-2.5 pt-1 justify-items-center'
      : 'grid grid-cols-2 gap-3 pt-1 justify-items-center w-full max-w-[260px] mx-auto';

    if (uyari) {
      guvenliYaz(uyari, tumu
        ? `<span class="material-symbols-outlined text-[16px] text-emerald-600 flex-shrink-0">verified</span>
        <p class="text-[11px] leading-tight text-on-surface"><strong class="font-bold text-primary">13 Rengin Tümü Aktif:</strong> Kraft, beyaz ve 11 özel renk stoktan aynı gün sevk edilir.</p>`
        : `<span class="material-symbols-outlined text-[16px] text-primary flex-shrink-0">info</span>
        <p class="text-[11px] leading-tight text-on-surface"><strong class="font-bold text-primary">Bu Ebatta Kraft ve Beyaz Mevcuttur:</strong> ${durum.deger.l}×${durum.deger.w}×${durum.deger.h} cm için yalnızca doğal Kraft ve Beyaz renk seçenekleri üretilmektedir.</p>`);
    }
    if (renkSayaci) renkSayaci.textContent = `${gorunur.length} Renk Seçeneği`;

    izgara.append(...gorunur.map(swatchKur));
  }

  if (izgara) izgara.setAttribute('role', 'group');
  if (izgara) izgara.setAttribute('aria-label', 'Renk seçenekleri');

  izgara?.addEventListener('click', (e) => {
    const dugme = e.target.closest?.('[data-color]');
    if (!dugme) return;
    e.preventDefault();
    durum.renkSec(dugme.dataset.color);
    renkIzgarasiniCiz();
    arayuzuGuncelle();
  });

  /* ---------------- Adet ---------------- */
  function cipleriEslestir() {
    if (!cipSatiri) return;
    cipSatiri.querySelectorAll('.qty-chip').forEach((cip) => {
      const deger = Number(cip.getAttribute('data-qty'));
      const secili = deger === durum.deger.adet;
      cip.className = secili
        ? 'qty-chip py-1.5 px-1 rounded-lg text-center border-2 border-secondary bg-secondary-fixed/40 text-secondary font-title-md text-xs font-bold cursor-pointer active:scale-95 transition-all flex items-center justify-center gap-1 shadow-xs active'
        : 'qty-chip py-1.5 px-1 rounded-lg text-center border border-outline-variant/40 bg-surface-container-lowest hover:border-secondary/40 text-on-surface font-title-md text-xs font-medium cursor-pointer active:scale-95 transition-all flex items-center justify-center gap-1';

      cip.setAttribute('aria-pressed', String(secili));
      const tik = cip.querySelector('.material-symbols-outlined');
      if (secili && !tik) {
        const yeni = document.createElement('span');
        yeni.className = 'material-symbols-outlined text-[12px] font-bold';
        yeni.textContent = 'check';
        cip.append(yeni);
      } else if (!secili && tik) {
        tik.remove();
      }
    });
  }

  cipSatiri?.addEventListener('click', (e) => {
    const cip = e.target.closest?.('.qty-chip');
    if (!cip) return;
    /* Adet kuralı tek yerde: 50'nin katı (ADET.adim). */
    durum.adetAyarla(Number(cip.getAttribute('data-qty')));
    arayuzuGuncelle();
  });

  artiDugmesi?.addEventListener('click', () => {
    durum.adetArtir();
    arayuzuGuncelle();
  });

  eksiDugmesi?.addEventListener('click', () => {
    if (!durum.adetAzalt()) toast.goster(`Minimum sipariş adedi ${ADET.altSinir} adettir.`);
    arayuzuGuncelle();
  });

  /* ---------------- Fiyat özeti ---------------- */
  function fiyatlariYaz() {
    /* KDV YÖNÜ TEK: birim fiyat KDV HARİÇ → ara toplam = birim × adet,
       KDV = %20, genel toplam = ara + KDV. Sepetle AYNI fonksiyon
       (satirHesabi) kullanılır; panel ile sepet çelişemez. */
    const hesap = satirHesabi({
      birimKurus: durum.birimFiyatKurus,
      adet: durum.deger.adet,
    });
    const birim = hesap.birimFiyat;
    const { matrahTL: net, kdvTL: kdv, toplamTL: toplam } = hesap;
    const d = durum.deger;
    const renk = renkBul(d.renkId);

    if (birimFiyatEl) birimFiyatEl.textContent = paraBicimle(birim);
    if (netEl) netEl.textContent = paraBicimle(net);
    if (kdvEl) kdvEl.textContent = paraBicimle(kdv);
    if (toplamEl) toplamEl.textContent = paraBicimle(toplam);
    if (adetEkrani) adetEkrani.textContent = d.adet;
    if (modalAltBaslik) modalAltBaslik.textContent = `Seçilen: ${d.l} × ${d.w} × ${d.h} cm • ${renk.ad}`;
    if (seciliRenkEtiketi) seciliRenkEtiketi.textContent = renk.ad;
    if (seciliRenkNoktasi) seciliRenkNoktasi.style.backgroundColor = renk.hex;
  }

  function arayuzuGuncelle() {
    fiyatlariYaz();
    cipleriEslestir();
    sepetBileseni?.guncelle();
    /* Ürün WhatsApp butonu seçili ölçü + renk + adetle tazelenir
       (tek üretici: js/core/whatsapp.js → js/lib/mesaj.js). */
    whatsappUrunGuncelle(durum.deger);
  }

  /* ---------------- Sepete ekle ---------------- */
  /* "Sepete Ekle & Devam Et": panel AÇILMAZ; çekmece kapanır ve
     "Sepete eklendi · Sepeti gör" bildirimi çıkar. Fiyat yazılmaz —
     model kendi matrisinden okur. */
  ekleDugmesi?.addEventListener('click', () => {
    const d = durum.deger;
    const sonuc = sepet.ekle({ l: d.l, w: d.w, h: d.h, renkId: d.renkId, adet: d.adet });

    if (!sonuc.eklendi) {
      toast.goster(
        sonuc.sebep === 'renk-yok'
          ? 'Bu renk seçili ölçüde üretilmiyor.'
          : 'Bu ölçü artık listede değil.',
      );
      return;
    }

    /* Adet geçersizse sessizce düzeltilmez; kısa uyarı gösterilir. */
    if (sonuc.uyari) {
      toast.goster(
        sonuc.uyari.sebep === 'alt-sinir'
          ? `En az ${ADET.altSinir} adet sipariş edilebilir; ${sonuc.uyari.adet} adet eklendi.`
          : `Adet ${ADET.sepetAdimi}'lik adımlarla seçilir; ${sonuc.uyari.adet} adet eklendi.`,
      );
    }

    const etiket = `${renkBul(d.renkId).ad} · ${d.l}×${d.w}×${d.h} cm · ${sonuc.adet} adet`;
    onSepeteEklendi?.({
      mesaj: sonuc.birlesik
        ? `Sepete eklendi, aynı ürünle birleştirildi · ${etiket}`
        : `Sepete eklendi · ${etiket}`,
      panelli: true,
    });
  });

  /** Çekmece açılırken çağrılır. */
  function hazirla() {
    renkIzgarasiniCiz();
    arayuzuGuncelle();
  }

  /* İLK ÇİZİM: sayfa açılışında kartlar ve panel boş kalmasın.
     (BULGU: ürün WhatsApp düğmesi yalnız panel ilk kez açılınca
     tazeleniyordu; ilk yüklemede href'i mesajsız kalıyordu.)
     whatsapp.js DOMContentLoaded'da genel/sepet bağlantılarını kurar;
     ürün bağlantısı ise seçimin hazır olduğu bu noktada kurulur. */
  renkIzgarasiniCiz();
  arayuzuGuncelle();

  return { hazirla, arayuzuGuncelle, renkIzgarasiniCiz };
}
