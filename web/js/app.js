/**
 * ============================================================================
 *  js/app.js — Kompozisyon kökü
 * ============================================================================
 *  Tüm modülleri birleştirir; iş mantığı içermez.
 *  Fiyatlar: js/data/fiyatlar.js  ·  Renkler: js/data/renkler.js
 *  Sıra: durum → sepet modeli → bileşenler → olay bağlantıları
 */
import { durumOlustur } from './config/durum.js';
import { sepetOlustur } from './config/sepet.js';
import { katalogBileseniOlustur } from './components/katalog.js';
import { onizlemeBileseniOlustur } from './components/onizleme.js';
import { sepetBileseniOlustur } from './components/sepet.js';
import { yapilandiriciBileseniOlustur } from './components/yapilandirici.js';
import { cekmeceleriOlustur } from './components/cekmeceler.js';
import { onayDialoguOlustur } from './components/onay-dialogu.js';
import { toastBileseniOlustur } from './components/toast.js';
import { siparisMesaji } from './lib/mesaj.js';
import { ILETISIM } from './data/iletisim.js';
import { whatsappAdresi as whatsappAdresiUret } from './lib/mesaj.js';
import { el } from './lib/dom.js';
import { hataBildirimiBaslat } from './bta/hata-bildirimi.js';
import { metinOlceginiUygula } from './bta/metin-olcegi.js';

export function uygulamayiBaslat() {
  const durum = durumOlustur();
  const sepet = sepetOlustur();
  const toast = toastBileseniOlustur();
  const onay = onayDialoguOlustur();
  const onizleme = onizlemeBileseniOlustur();

  /* WhatsApp bağlantısı — TEK üretici (js/lib/mesaj.js):
       • sepet doluysa → sepet mesajı (kalem kalem + toplamlar)
       • sepet boşsa  → aktif konfigürasyonun tek kalemlik mesajı
     Numara her durumda ILETISIM.whatsapp (tek kaynak). */
  const whatsappAdresi = () =>
    whatsappAdresiUret(
      siparisMesaji({
        kalemler: sepet.kalemler,
        aktif: durum.sepetKalemi(),
      }),
      ILETISIM.whatsapp,
    );

  let cekmeceler; // aşağıda atanır; geri çağrılar geç bağlanır

  const sepetBileseni = sepetBileseniOlustur({
    sepet,
    durum,
    onay,
    toast,
    onWhatsapp: whatsappAdresi,
    /* "Sepete eklendi · Sepeti gör" bildirimindeki eylem */
    onSepetAc: () => cekmeceler?.sepetAc(),
  });

  const yapilandirici = yapilandiriciBileseniOlustur({
    durum,
    sepet,
    sepetBileseni,
    toast,
    onSepeteEklendi: ({ mesaj, panelli } = {}) => {
      /* Panel kendiliğinden AÇILMAZ (kullanıcı talebi). Konfigüratör kapanır;
         "Sepeti gör" eylemi bildirimin içinde sunulur. */
      cekmeceler.konfiguratorKapat();
      if (mesaj) sepetBileseni.eklendiBildir(mesaj, panelli);
    },
  });

  cekmeceler = cekmeceleriOlustur({
    onKonfiguratorAcildi: () => yapilandirici.hazirla(),
    onSepetAcildi: () => sepetBileseni.guncelle(),
  });

  /* Ölçü kartı seçimi → durum + önizleme + konfigüratör */
  const katalog = katalogBileseniOlustur({
    host: el('boxSizeList'),
    onSecim: (boyut) => {
      durum.olcuSec(boyut);
      onizleme.guncelle(durum.deger);
      sepetBileseni.guncelle();
      cekmeceler.konfiguratorAc();
    },
  });

  /* Durum değişince görünüm tazelenir */
  durum.dinle(() => {
    onizleme.guncelle(durum.deger);
    sepetBileseni.guncelle();
  });

  /* Sepet / konfigüratör düğmeleri */
  el('topCartIconBtn')?.addEventListener('click', cekmeceler.sepetAc);
  el('openCartFromConfigBtn')?.addEventListener('click', cekmeceler.sepetAc);
  el('navCartBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    cekmeceler.sepetAc();
  });
  el('clearCartBtn')?.addEventListener('click', (e) => sepetBileseni.sepetiTemizle(e.currentTarget));

  /* Mobil alt bar: sepette ürün varsa sepeti, yoksa konfigüratörü açar */
  el('openDrawerBottomBtn')?.addEventListener('click', () => {
    if (sepet.kalemler.length > 0) cekmeceler.sepetAc();
    else cekmeceler.konfiguratorAc();
  });

  /* Erişilebilirlik: form varsa hata duyurusu katmanı devreye girer (yoksa sessiz). */
  hataBildirimiBaslat();

  /* OS metin ölçeği %125 ve üzerindeyse düzeni esnet (ölçeği tarayıcı uygular). */
  metinOlceginiUygula();

  /* Açılış: kalıcı sepet geri yüklendi; artık geçerli olmayan kalem varsa bildir. */
  sepetBileseni.acilistaBildir();

  /* İlk kurulum */
  katalog.seciliIsaretle(durum.deger);
  yapilandirici.renkIzgarasiniCiz();
  onizleme.guncelle(durum.deger);
  sepetBileseni.guncelle();

  /* Hata ayıklama/denetim kancası (scripts/check-web.mjs kullanır) */
  window.__bta = { durum, sepet };

  return { durum, sepet };
}
