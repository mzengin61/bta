/**
 * ============================================================================
 *  js/core/whatsapp.js — Sayfadaki TÜM WhatsApp bağlantılarını tek üreticiden
 *  doldurur: js/lib/mesaj.js
 * ============================================================================
 *  Kural (kullanıcı talimatı):
 *    • Tüm WhatsApp linkleri AYNI numarayı kullanır → data/iletisim.js
 *    • Mesaj TEK dosyada üretilir → lib/mesaj.js
 *    • Elle %20 YAZILMAZ → tüm metin tek encodeURIComponent ile kodlanır
 *
 *  HTML'de bağlantılar yalnız `https://wa.me/<numara>` olarak durur
 *  (JavaScript kapalıysa da çalışır); mesaj burada eklenir.
 *
 *  Üç ayrı mesaj:
 *    a[data-wa]                  → genel mesaj       (genel buton)
 *    a[data-wa-urun]             → ürün mesajı       (seçili ölçü+renk+adet)
 *    a[data-wa-siparis]          → sepet mesajı      (sepet.js ayrıca günceller)
 * ============================================================================
 */
import { ILETISIM } from '../data/iletisim.js';
import { genelMesaj, urunMesaji, whatsappAdresi } from '../lib/mesaj.js';

const NUMARA = ILETISIM.whatsapp;

function baglantiKur(a, metin) {
  if (!NUMARA) {
    /* Numara yoksa bağlantı pasifleştirilir; sahte hedef gösterilmez. */
    a.removeAttribute('href');
    a.setAttribute('aria-disabled', 'true');
    a.setAttribute('tabindex', '-1');
    console.warn('[whatsapp] Numara tanımlı değil; bağlantı pasif.');
    return;
  }
  a.href = whatsappAdresi(metin, NUMARA);
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
}

/**
 * Ürün butonu: seçili ölçü + renk + adet yazılır.
 * Konfigüratör durumu bu modülde TUTULMAZ; seçim değiştiğinde
 * yapilandirici.js bu fonksiyonu çağırır.
 */
export function urunBaglantisiGuncelle(secim) {
  const metin = urunMesaji(secim);
  document.querySelectorAll('a[data-wa-urun]').forEach((a) => baglantiKur(a, metin));
}

export function whatsappBaglantilariniDoldur() {
  document.querySelectorAll('a[data-wa]').forEach((a) => baglantiKur(a, genelMesaj()));
  /* a[data-wa-urun]   → yapilandirici.js (seçim hazır olunca)
     a[data-wa-siparis]→ sepet.js (sepet içeriğiyle) */
}

/* Dışa aktarım: eski çağrılar için ince köprü (tek üreticiye yönlendirir). */
export const baglanti = (mesaj) => whatsappAdresi(mesaj, NUMARA);

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', whatsappBaglantilariniDoldur, { once: true });
} else {
  whatsappBaglantilariniDoldur();
}
/* Bileşenler DOM'u sonradan basarsa yeniden bağla. */
document.addEventListener('bta:parcalar-hazir', whatsappBaglantilariniDoldur);
