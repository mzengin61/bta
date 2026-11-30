# YAYIN-KONTROL.md — manuel test listesi

Yayına almadan önce elle denenecekler. Her satır **gözlemlenebilir** bir sonuç
içerir; "çalışıyor gibi" değil, "şu görünüyor" düzeyinde yazıldı.

Yerel önizleme: `npm run serve:web` → <http://localhost:8080>

---

## 1. Açılış ve ilk izlenim

| # | Yapılacak | Beklenen | ✓ |
|---|---|---|---|
| 1.1 | Sayfayı aç | 3 saniyede tam yüklenir, boş alan/ziplama yok | ☐ |
| 1.2 | Konsolu aç (F12) | **0 hata, 0 uyarı** | ☐ |
| 1.3 | Sekme başlığı | "Bordo Tasarım Ambalaj \| Kraft Çanta Fiyat Listesi" | ☐ |
| 1.4 | Sayfayı WhatsApp'ta paylaş | Başlık + açıklama + görsel kartı çıkar (og etiketleri) | ☐ |
| 1.5 | Adres çubuğuna `.../yok.html` yaz | 404 sayfası çıkar, "Fiyat listesine dön" çalışır | ☐ |

## 2. Fiyat hesabı (işin kalbi)

| # | Yapılacak | Beklenen | ✓ |
|---|---|---|---|
| 2.1 | Ölçü kartlarına tek tek bas (7 tane) | Her kartta fiyat değişir, seçili kart vurgulanır | ☐ |
| 2.2 | `18×8×24` + Kraft seç | Birim **3,90 ₺** | ☐ |
| 2.3 | Aynı ölçü + Beyaz | Birim **4,20 ₺** | ☐ |
| 2.4 | Aynı ölçü + renkli (3. sütun) | Birim **4,70 ₺** | ☐ |
| 2.5 | `28×15×30` seç, sonra renkli renk dene | Renkli seçenek **kapalı/uygun değil** görünür (o ebatta üretim yok) | ☐ |
| 2.6 | Adet `+` / `−` | 50'lik adımlarla artar/azalır, toplam anında güncellenir | ☐ |
| 2.7 | Adedi 0'a indirmeye çalış | En az 50'de durur, eksiye inmez | ☐ |
| 2.8 | Toplam tut | **KDV dahil** yazar; KDV hariç tutar ayrı görünür | ☐ |
| 2.9 | Sayfa açılışındaki toplam | **2.619,00 ₺** | ☐ |

## 3. Sepet

| # | Yapılacak | Beklenen | ✓ |
|---|---|---|---|
| 3.1 | "Yapılandır & Sepete Ekle" | Kalem sepete girer, sipariş çubuğu "Sepet: 1 Kalem" olur | ☐ |
| 3.2 | Aynı ölçüyü tekrar ekle | Adet artar, **ikinci satır açılmaz** (birleşir) | ☐ |
| 3.3 | Farklı ölçü ekle | İkinci satır açılır, toplam ikisini kapsar | ☐ |
| 3.4 | Sepeti aç (üstteki çanta ikonu) | Modal açılır, kalemler listelenir | ☐ |
| 3.5 | Satırda `+` / `−` | Satır tutarı ve genel toplam güncellenir | ☐ |
| 3.6 | Satırda çöp kutusu | Kalem silinir; son kalem silinince sepet boş durumuna döner | ☐ |
| 3.7 | Esc tuşu | Sepet modalı kapanır | ☐ |
| 3.8 | Modal dışına tıkla | Kapanır (light-dismiss) | ☐ |
| 3.9 | Modal açıkken sayfayı kaydırmayı dene | **Arka plan kaymaz** | ☐ |

## 4. Sipariş / WhatsApp

| # | Yapılacak | Beklenen | ✓ |
|---|---|---|---|
| 4.1 | Sepetteyken "Siparişi Tamamla" | Onay dialogu açılır, özet doğru | ☐ |
| 4.2 | Dialogda "İptal" | Kapanır, sepet korunur | ☐ |
| 4.3 | "WhatsApp'a Gönder" | Yeni sekmede WhatsApp açılır, mesaj **dolu** gelir | ☐ |
| 4.4 | Mesaj içeriğini oku | Her kalem: ölçü, renk, adet, birim, tutar; KDV hariç/dahil toplam ayrı | ☐ |
| 4.5 | Boş sepetle göndermeyi dene | Gönderilmez / uyarı verir | ☐ |
| 4.6 | Alt bilgi çubuğundaki WhatsApp | Doğru numaraya (**+90 533 960 93 91**) gider | ☐ |

## 5. Menü, tema, klavye

| # | Yapılacak | Beklenen | ✓ |
|---|---|---|---|
| 5.1 | Menü (☰) aç | Çekmece sağdan gelir, odak içine girer | ☐ |
| 5.2 | "Yasal Sayfalar"a bas | Alt liste açılır, 5 yasal sayfa listelenir | ☐ |
| 5.3 | Her yasal linke bas | btambalaj.com'da **doğru sayfa** açılır | ☐ |
| 5.4 | Tema anahtarı | Açık ↔ koyu geçer, **sayfa yenilenince hatırlanır** | ☐ |
| 5.5 | Tema değiştir, tüm bölümleri gez | Hiçbir yerde okunmayan metin/kontrast hatası yok | ☐ |
| 5.6 | Sadece `Tab` ile baştan sona gez | Odak halkası her adımda **görünür**, odak kaybolmaz | ☐ |
| 5.7 | İlk `Tab` | "İçeriğe geç" atlama bağlantısı çıkar, basınca ana içeriğe atlar | ☐ |
| 5.8 | Modal açıkken `Tab` | Odak modalın **içinde** kalır, arkaya kaçmaz | ☐ |

## 6. Mobil (gerçek telefonda)

| # | Yapılacak | Beklenen | ✓ |
|---|---|---|---|
| 6.1 | Telefonda aç | Yatay kaydırma yok, hiçbir şey taşmıyor | ☐ |
| 6.2 | Adet/ölçü düğmelerine başparmakla bas | Hedefler rahat basılır (≥44 px) | ☐ |
| 6.3 | Sayfayı kaydır | Alt sipariş çubuğu görünür kalır, içeriği kapatmaz | ☐ |
| 6.4 | Telefonu yan çevir | Yerleşim bozulmaz | ☐ |
| 6.5 | Sistem yazı boyutunu büyüt | Metin büyür, taşma/kırpılma olmaz | ☐ |
| 6.6 | Karanlık mod açık telefonda | Site koyu temada açılır (sistemle uyumlu) | ☐ |
| 6.7 | Yavaş bağlantı (3G) | İskelet/boş ekran yerine içerik okunur gelir | ☐ |

## 7. Tarayıcı matrisi

Chrome · Safari (iPhone) · Firefox · Edge — her birinde: sayfa açılışı, fiyat
değişimi, sepet, tema. **Safari'ye ayrı dikkat** (iOS'ta kaydırma ve modal
davranışı farklı).

## 8. Yayın öncesi teknik

| # | Kontrol | Komut / yer | ✓ |
|---|---|---|---|
| 8.1 | Gömülü stil/script yok | `npm run check:web` → 0 hata | ☐ |
| 8.2 | Referansla parite | `node web/tests/parite.mjs` → ✔ | ☐ |
| 8.3 | Erişilebilirlik | `node web/scripts/audit.mjs` → 10/10 ✓ | ☐ |
| 8.4 | Gizli dosya sızıntısı | Sunucuya `.env`, `node_modules`, `_referans/`, `tests/` **gitmiyor** | ☐ |
| 8.5 | HTTPS | Sertifika geçerli, `http://` → `https://` yönleniyor | ☐ |
| 8.6 | `og-kraft-canta.jpg` | 1200×630 görsel gerçekten sunucuda var (yoksa oluşturulacak) | ☐ |
| 8.7 | Canonical adres | Sayfadaki canonical, sitenin **gerçek** adresiyle aynı | ☐ |
| 8.8 | Google'a bildir | Search Console → URL denetimi → dizine ekleme isteği | ☐ |

---

### Bilinen ve kabul edilmiş sınırlar

- **SEO etiketleri:** description/canonical/og artık var; ancak `canonical` ve
  `og:url` içindeki adres **`https://www.btambalaj.com/kraft-canta-fiyat-listesi.html`**
  varsayıldı. Farklı bir adrese yayınlanacaksa `web/scripts/build-index.mjs`
  içindeki `PROD_KOK` / `SAYFA_ADI` değiştirilip yeniden üretilmeli.
- `og-kraft-canta.jpg` (1200×630) **henüz yok**; paylaşım kartının görselli
  çıkması için üretilip köke konmalı.
- `manifest`/PWA yok — bilinçli (tek sayfa, kurulabilir uygulama değil).
- Analytics yok — bilinçli (KVKK, üçüncü taraf yok).
