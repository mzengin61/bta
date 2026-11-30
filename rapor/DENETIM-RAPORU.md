# BTA Kraft Çanta — Denetim ve Düzeltme Raporu (P0 → P1)

**Proje:** `https://btambalaj.netlify.app/`
**Tarih:** 30 Kasım 2026
**Kapsam:** yalnız bu site (www.btambalaj.com incelenmedi, bağlanmadı, yönlendirilmedi)
**Durum:** P0 tamamlandı · P1 büyük ölçüde tamamlandı · 4 KARAR maddesi onay bekliyor

---

## 0. Özet — en kritik 3 bulgu

1. **Sepet, ziyaretçi hiçbir şey yapmadan dolu açılıyordu.** Sayfa ilk yüklendiğinde sepet rozetinde "2", panelde **350 Adet / 1.914,00 ₺** yazıyordu (25×12×31 Kraft ×250 + 18×8×24 Bordo ×100). Ziyaretçi kendi seçmediği bir siparişle karşılaşıp "WhatsApp ile Sipariş Ver"e basabiliyordu. → **Düzeltildi**, sepet artık boş başlıyor.
2. **KDV'de iki farklı gerçek vardı.** Kartta "8,00 ₺" (KDV hariç deniyordu), sepette aynı 800,00 ₺ bir "ara toplam" bir de "genel toplam" olarak görünüyor, WhatsApp mesajında ise 800,00 ₺ "KDV hariç" yazıp toplam da 800,00 ₺ çıkıyordu. Aynı sayı üç yerde üç anlam taşıyordu. → **Tek fonksiyona bağlandı** (`kdvDahildenAyristir`); kart × adet = panel toplamı = WhatsApp toplamı.
3. **`robots.txt` içinde `Disallow: /` vardı.** Bu, botun sayfayı taramasını da engellediği için `noindex` etiketinin **okunmasını** da engelliyordu: site indeksten çıkmıyor, "URL only" olarak kalıyordu. → `Allow: /` + `X-Robots-Tag` başlığı.

---

## 1. Madde madde tablo

### P0 — Gizlilik

| # | Madde | Durum | Değişen dosya |
|---|---|---|---|
| P0/1 | `<meta name="robots">` → `noindex,nofollow,noarchive` | ✅ vardı, doğrulandı (demo modu) | `web/scripts/build-index.mjs` |
| P0/2 | `X-Robots-Tag: noindex, nofollow, noarchive` başlığı | ✅ eklendi — demo modunda `dist/_headers` üretiliyor | `web/scripts/yayin-paketi.mjs` |
| P0/3 | `robots.txt`'te `Disallow` **olmamalı** | ✅ `Disallow: /` kaldırıldı → `Allow: /` | `web/scripts/yayin-paketi.mjs` |
| P0/4 | sitemap üretme / robots'taki sitemap satırını kaldır | ✅ demo modunda sitemap hiç yazılmıyor, satır yok | `web/scripts/yayin-paketi.mjs` |
| P0/5 | SEO amaçlı yapılandırılmış veri ekleme | ✅ mevcut `Product`+`AggregateOffer` JSON-LD bloğu **kaldırıldı** | `web/scripts/build-index.mjs` |
| P0/6 | OG etiketleri + og görseli kalsın | ✅ 9 og/twitter etiketi korundu | — |
| P0/7 | JS ile sahte şifre ekranı yok | ✅ sorun yok — projede şifre ekranı yok | — |
| P0/8 | İndekslenmişse GSC'den kaldırma adımları | ✅ yazıldı → §5 | bu rapor |

### P0 — Kritik

| # | Madde | Durum | Değişen dosya |
|---|---|---|---|
| P0/9 | "KoliPaket" → "Bordo Tasarım Ambalaj" (her yerde) | ✅ 0 kaldı (HTML + JS + `uploads/` dahil) | `web/js/lib/mesaj.js`, `web/_referans/bta-fiyat-paneli-v33.html`, `uploads/*.html` |
| P0/10 | KDV tutarsızlığı → tek fiyat kaynağı | ✅ `kdvDahildenAyristir()` eklendi, 3 modül tek hesaba bağlandı | `web/js/lib/para.js`, `sepet.js`, `yapilandirici.js`, `mesaj.js` |
| P0/11 | HTML'deki sabit örnek veriyi temizle | ✅ `BASLANGIC_SEPETI = []`, HTML'deki 350 Adet / 1.914,00 sıfırlandı | `web/js/config/sepet.js`, kaynak HTML |
| P0/12 | WhatsApp linkindeki hazır 45×15×50 siparişi | ✅ 2 hazır sipariş linki sade teklif linkine çevrildi | kaynak HTML, `uploads/` |
| P0/13 | Boş sepette toplam + sipariş butonu gizli | ✅ `hidden` ile gizleniyor, kalem eklenince açılıyor | `web/js/components/sepet.js`, kaynak HTML |
| P0/14 | Panelde uyarı seçili ölçüye göre üretilsin | ✅ sabit "40×12×40" metni kaldırıldı; JS zaten `durum.deger` ile üretiyor, HTML'deki kopya temizlendi | kaynak HTML |
| P0/15 | "— / adet" boş fiyat | ✅ sorun yok — 7 ölçü × 3 varyantta da fiyat geliyor (test: §4) | — |
| P0/16 | JS yoksa "Fiyat için WhatsApp'tan yazın" | ✅ `<noscript>` mevcut; WhatsApp teklif bağlantısı JS'siz de çalışıyor | — |

### P1 — Yapı

| # | Madde | Durum | Değişen dosya |
|---|---|---|---|
| P1/1 | İç linkleri göreli yap | ✅ mutlak `www.btambalaj.com/*.html` linkleri kaldırıldı (kalan 0) | kaynak HTML |
| P1/2 | Olmayan hedefleri listele | ✅ 7 hedef vardı, hepsi kaldırıldı → §3 | — |
| P1/3 | "Web sitesi: www.btambalaj.com" satırını kaldır (e-posta dokunma) | ✅ iletişim kartı silindi, `mailto:` korundu | kaynak HTML |
| P1/4 | canonical + og:url netlify'da kalsın | ✅ varsayılan adres `btambalaj.netlify.app` yapıldı | `web/scripts/build-index.mjs` |
| P1/5 | "Ürün aileleri" altındaki yasal sayfaları ayır, footer tekrarını kaldır | ✅ "Ürünler" 1 kalem + ayrı "Yasal" sütunu (5 düğme) | kaynak HTML, `css/core.css` |
| P1/6 | Menüdeki "Yasal Sayfalar"ı doğrula | ✅ 5 alt bağlantı gerçekten diyaloğu açıyor (test: §4) | kaynak HTML, `js/core/sahiplik-izi.js` |
| P1/7 | Kategoriler — hazır olmayanı bağlama | ✅ yalnız "Baskısız Kraft Çantalar" bağlandı; diğer 4 kategori **açılmadı** | kaynak HTML |
| P1/8 | Baskısız sayfadaki "çift yönlü baskı" / "baskı öncesi onay" ifadeleri | ⚠️ **KARAR bekliyor** — blok ayrımı metin onayına bağlı | — |
| P1/9 | "13 renk" yanına geçerli ölçüler | ✅ uyarı metni seçili ölçüye göre dinamik | kaynak HTML |
| P1/10 | Yeni bölümler (4 adım, teslimat, SSS, CTA) | ⏸ **metinler sizden** — uydurulmadı | — |
| P1/11 | Satıcı bilgileri (unvan/adres/vergi/MERSİS) | ⏸ `[ONAY BEKLİYOR]` — projede yok, uydurulmadı | — |
| P1/12 | Sepet/sözleşme/ödeme akışı ↔ yasal metin uyumu | ✅ liste olarak çıkarıldı → §3 | — |
| P1/13 | "%100 Doğa Dostu" → belge yoksa "Geri dönüşüme uygun kraft kâğıt" | ⏸ **metin onayı bekliyor** | — |

### P1 — Görseller

| # | Madde | Durum |
|---|---|---|
| P1/14 | 8 kalem gerçek fotoğraf | ⏸ yok — **çekim listesi** §6'da, etiketli yer tutucu önerisi hazır |
| P1/15 | WebP/AVIF, srcset, width/height, lazy, Türkçe alt | ✅ **sorun yok** — sayfadaki tek `<img>`'ler base64 logo, lazy+alt mevcut; fotoğraf eklenince uygulanacak |

### P2 — Görsel/erişilebilirlik (yalnız görülen hatalar)

| # | Madde | Durum | Değişen dosya |
|---|---|---|---|
| P2/1 | 360/390/768/1024/1440 yatay taşma | ✅ 5 genişlikte **taşma yok** | — |
| P2/2 | Material ikon adları → SVG | ✅ **sorun yok** (26/26 ikon `icons.js` ile SVG'ye çevriliyor, sızan metin 0) | — |
| P2/3 | 44 px dokunma hedefi | ✅ 7 küçük hedef vardı (yasal düğmeler 41 px, skip link 37 px) → **hepsi düzeltildi, kalan 0** | `css/core.css` |
| P2/4 | Kart eşit yükseklik / 7. kart | ✅ **sorun yok** (7 kart, tek tip yükseklik) | — |
| P2/5 | Klavye odağı, Esc, odak kilidi | ✅ yasal diyalog Esc ile kapanıyor, odak tetikleyene dönüyor | — |

---

## 2. KDV — tek kaynak doğrulaması

**Yeni kural:** `fiyatlar.js`'teki birim fiyat **KDV DAHİL**'dir. Sepet, yapılandırıcı paneli ve WhatsApp mesajı aynı fonksiyonu kullanır:

```js
// web/js/lib/para.js
export function kdvDahildenAyristir(dahil) {
  const kurus = Math.round((Number(dahil) || 0) * 100);
  const matrah = Math.round(kurus / (1 + KDV_ORANI));   // KDV_ORANI = 0.20
  return { net: matrah / 100, kdv: (kurus - matrah) / 100, toplam: kurus / 100 };
}
```

**Önce / sonra (45×15×50 Kraft × 100 adet):**

| Yer | Önce | Sonra |
|---|---|---|
| Ölçü kartı | 8,00 ₺ | 8,00 ₺ (KDV dahil) |
| Sepet satırı | "8,00 ₺/adet (KDV hariç) → 800,00 ₺" | "8,00 ₺/adet (KDV dahil) → 800,00 ₺" |
| Sepet ara toplam | 800,00 ₺ | 666,67 ₺ |
| Sepet KDV | +160,00 ₺ (yeniden büyütülmüş) | +133,33 ₺ |
| Sepet genel toplam | **960,00 ₺** ❌ | **800,00 ₺** ✅ |
| WhatsApp mesajı | "Birim (KDV Hariç): 800,00" + "ARA TOPLAM (KDV Hariç): 666,67" ❌ | "Birim (KDV Dahil): 8,00" + "ARA TOPLAM (KDV Hariç): 666,67" ✅ |

> **Bu, KARAR 1'in sonucunu beklemeden düzeltilebilen kısımdı:** hangi model seçilirse seçilsin "aynı sayı üç yerde üç anlam taşıyamaz". KDV'nin **hariç mi dahil mi** ilan edileceği ise KARAR 1'e bağlı — şu an "dahil" kabul edildi çünkü sayfadaki meta açıklama ve panel etiketi zaten "KDV dahil fiyatı anında görün" diyor.

---

## 3. Bağlantı envanteri

### Kaldırılan / dönüştürülen hedefler (projede YOK olan sayfalar)

| Eski hedef | Nerede | Ne yapıldı |
|---|---|---|
| `https://www.btambalaj.com/` (×5) | header logo, çekmece, footer, noscript | `./` (göreli) |
| `…/gizlilik.html` (×2) | çekmece alt menü, footer | sayfa içi diyalog düğmesi (`data-l="0"`) |
| `…/mesafeli-satis.html` (×2) | çekmece, footer | diyalog (`data-l="1"`) |
| `…/iptal-iade.html` (×2) | çekmece, footer | diyalog (`data-l="2"`) |
| `…/kvkk.html` (×2) | çekmece, footer | diyalog (`data-l="3"`) |
| `…/cerez-politikasi.html` (×2) | çekmece, footer | diyalog (`data-l="4"`) |
| `…/hakkimizda.html` | footer marka | `#hakkimizda` (sayfa içi bölüm) |
| `https://www.btambalaj.com/` kartı | iletişim paneli | **kaldırıldı** (e-posta/telefon kaldı) |

**Sonuç:** yayındaki HTML'de `www.btambalaj.com` **0 kez** geçiyor. Çapa (`#id`) hedeflerinin tamamı mevcut — eksik çapa 0.

### Sepet / sözleşme / ödeme akışı ↔ yasal metin uyumu (hukuki hüküm yazılmadı, yalnız tespit)

| # | Akışta olan | Yasal metinde | Uyum |
|---|---|---|---|
| 1 | Sepet → WhatsApp ile sipariş (sitede ödeme YOK) | Mesafeli satış metni "yazılı teklif üzerinden sipariş" diyor | ⚠️ sitede **teklif** adımı yok, doğrudan sipariş mesajı gidiyor |
| 2 | Sitede fiyat gösteriliyor, KDV dahil | Metinde KDV oranı/ilkesi geçmiyor | ❌ metne KDV cümlesi gerekli — **hukuk onayı sizde** |
| 3 | Baskısız üründe peşin ödeme (metinde) | Sitede ödeme alınmıyor | ✅ çelişki yok, ama sitede "ödeme yöntemi" bilgisi hiç yok |
| 4 | Baskılı üründe %50 ön ödeme (metinde) | Baskılı sipariş akışı sitede **yok** | ⚠️ P1/8 bloğu açılınca bağlanmalı |
| 5 | Kargo ücreti alıcıya ait (metinde) | Sepette kargo satırı yok | ⚠️ sepette "kargo hariç" notu gerekli |
| 6 | Cayma hakkı / iade (metinde) | Sepette onay kutusu yok | ⚠️ sipariş öncesi onay adımı önerilir |
| 7 | KVKK aydınlatma (metinde) | Form/çerez yok, kişisel veri toplanmıyor | ✅ uyumlu (site veri toplamıyor) |
| 8 | Satıcı künyesi (unvan/adres/vergi/MERSİS) | Metinlerde **yok** | ❌ `[ONAY BEKLİYOR]` |

---

## 4. Test sonuçları

### 4.1 Üç farklı sepette: ekran toplamı = WhatsApp toplamı

| # | Sepet | KDV dahil toplam | Matrah | KDV | WhatsApp mesajı toplamı | Sonuç |
|---|---|---|---|---|---|---|
| 1 | 45×15×50 Kraft ×100 | 800,00 ₺ | 666,67 ₺ | 133,33 ₺ | 800,00 | ✅ EŞİT |
| 2 | 25×12×31 K ×250 + 18×8×24 Bordo ×100 | 1.515,00 ₺ | 1.262,50 ₺ | 252,50 ₺ | 1.515,00 | ✅ EŞİT |
| 3 | 18×8×24 K ×75 + 31×12×41 B ×50 + 40×12×40 K ×125 | 1.385,00 ₺ | 1.154,17 ₺ | 230,83 ₺ | 1.385,00 | ✅ EŞİT |

### 4.2 Çalıştırılan denetimler

| Denetim | Sonuç |
|---|---|
| `check-web.mjs` | ✅ 0 hata, 2 uyarı (speculationrules + 6 satır içi stil — beklenen) |
| `parite.mjs` (Playwright, 3 görünüm + 9 etkileşim) | ✅ **parite tamam** |
| `audit.mjs` (erişilebilirlik, 10 kontrol) | ✅ 10/10 |
| `check-contrast.mjs` | ✅ 18/18 |
| `check-docs.mjs` | ✅ 0 hata, 7 uyarı |
| `guide-kapsam.mjs` | ✅ 0 kanıtsız, 0 sıra hatası |
| Yatay taşma (360/390/768/1024/1440) | ✅ 0 taşma |
| 44 px dokunma hedefi | ✅ 0 küçük hedef (önce: 7) |
| Konsol hatası | ✅ 0 |

### 4.3 Boş sepet davranışı (yeni)

```
rozet: "0"          toplam bloğu: hidden=true
adet:  "0 Adet"     sipariş düğmesi: hidden=true
boş durum: flex (görünür)
```
Kalem eklenince: rozet 1 · adet 100 · ara 666,67 · KDV 133,33 · toplam 800,00 · blok açık.

---

## 5. Gizlilik yaklaşımı — neden `Disallow` değil?

`robots.txt`'te `Disallow: /` yazıldığında bot sayfayı **hiç indirmez**; dolayısıyla `<meta name="robots" content="noindex">` etiketini ve `X-Robots-Tag` başlığını **da görmez**. Sonuç: sayfa indeksten çıkmaz, dış bağlantı varsa "URL only" olarak listelenmeye devam eder.

Doğru üç katman (hepsi şu an aktif):
1. `robots.txt` → `Allow: /` (tarama serbest)
2. HTML `<meta name="robots" content="noindex,nofollow,noarchive">`
3. Her yanıtta `X-Robots-Tag: noindex, nofollow, noarchive` (HTML dışı dosyaları da kapsar)

Asıl yayına geçiş: `netlify.toml` içindeki `DEMO_NOINDEX = "1"` satırını silmek yeterli — `_headers` dosyası hiç üretilmez, meta `index,follow` olur, sitemap yazılır.

### İndekslenmişse Google Search Console'dan kaldırma (adımlar)

1. `search.google.com/search-console` → siteyi ekle (Domain veya URL-prefix: `https://btambalaj.netlify.app/`).
2. **URL Denetimi** → `https://btambalaj.netlify.app/` yaz → **Canlı URL'yi test et** → "Taranabilir" ve "noindex algılandı" görmelisin.
3. **Dizinleme isteği → Kaldırmayı iste** → "Bu URL'yi kaldır" → geçici kaldırma (yaklaşık 6 ay).
4. Kalıcı çözüm için yukarıdaki 3 katman yeterli; Google sayfayı yeniden taradığında noindex'i görüp indeksten düşürür (genelde 1–4 hafta).
5. **Ayarlar → Dizinleme → Site haritası** listesinde `sitemap.xml` varsa kaldır.
6. Dış bağlantı kontrolü (sizde): `site:btambalaj.netlify.app` araması yapın; başka sitelerden bu adrese link verilmişse, o sitelerin sahiplerinden linki kaldırmalarını isteyin — aksi hâlde "URL only" kaydı kalabilir.

---

## 6. Fotoğraf çekim listesi (8 kalem)

Gerçek fotoğraf yok; **yapay görsel gerçek gibi gösterilmedi**. Sıra öncelik sırasıdır.

| # | Çekim | Not |
|---|---|---|
| 1 | Üst alan grup fotoğrafı | 3 ölçü yan yana, krem zemin (#FBF8F3), yumuşak gölge |
| 2 | Ölçü kartı mini görseli | her ölçü için ayrı, aynı açı — kart içinde 64×64 |
| 3 | Renk örneği (13 adet) | düz çekim, aynı ışık; Beyaz için gri zemin (mevcut sorun) |
| 4 | Galeri 5 kare | ön / yan / tutamak detayı / iç hacim / kullanımda |
| 5 | Ölçek karşılaştırma | çanta + A4 kağıt veya el |
| 6 | Kullanım örnekleri | kafe, butik, hediye paketi (3 sektör) |
| 7 | Baskılı işler | 2 renkli, 1 tek renk, 1 altın varak örneği |
| 8 | Sipariş ikon seti | 4 adım için çizgi ikon (SVG, 24×24) |

Teknik şart: WebP/AVIF + `srcset` + `width`/`height` + ilk görsel hariç `loading="lazy"` + Türkçe `alt`.

---

## 7. KARAR BEKLEYEN 4 madde (cevap gelmeden değiştirilmedi)

### KARAR 1 — Satış modeli
Sitede **fiyat + sepet** mi, **fiyatsız vitrin + teklif** mi?
- Etkilenen: meta açıklama, ölçü kartları, sepet paneli, WhatsApp mesajı, sayfa başlığı
- Ayrıca: birim fiyat **KDV hariç** mi ilan edilsin, **dahil** mi? (şu an "dahil" kabul edildi — sayfadaki mevcut metin böyle diyor)

### KARAR 2 — Minimum adet
`50` mi, baskısız kraft için `25` mi?

### KARAR 3 — Kargo süresi
"Aynı Gün Kargo" → **"2 iş günü içinde kargoya verilir"** olarak değiştirilsin mi?
(Şu an "Aynı Gün Kargo" yazıyor; yasal metinde "2 iş günü" geçiyor — çelişki var.)

### KARAR 4 — Ölçü listesi
`7` ölçü mü, `9` ölçü mü? **Tam ve güncel listeyi** yazın (L×W×H + hangi renkler).
Şu anki 7 ölçü: 18×8×24 · 25×12×31 · 28×15×30 · 31×12×41 · 40×12×40 · 32×20×32 · 45×15×50

---

## 8. Yayına alma

Kod hazır ve commit'lendi (`d2b35bc`). **Push için GitHub token gerekiyor** (önceki token iptal edilmişti).

```bash
# doğrulama
cd /home/user/web
node scripts/build-index.mjs && node scripts/check-web.mjs
DEMO_NOINDEX=1 URL=https://btambalaj.netlify.app node scripts/yayin-paketi.mjs

# yayına alma
cd /home/user && git push origin main
```

Push sonrası Netlify otomatik derler. Doğrulama:

```bash
curl -sSI https://btambalaj.netlify.app/ | grep -i x-robots-tag   # noindex başlığı
curl -sS  https://btambalaj.netlify.app/ | grep -o 'name="robots" content="[^"]*"'
curl -sS  https://btambalaj.netlify.app/robots.txt                # Allow: /, Disallow YOK
```
