# EK GÖREV 2 + 3 — Teslim Raporu

**Tarih:** 30 Kasım 2026
**Site:** https://btambalaj.netlify.app/
**Kapsam:** WhatsApp mesaj şablonu · link önizlemesi (OG) · 9 ölçülü fiyat listesi (KDV hariç, kuruş)
**Durum:** Kod tarafı tamam ve test edildi. **Yayın için elle deploy gerekiyor** (aşağıda).

---

## 0. Özet: ne değişti

| # | İş | Durum | Kanıt |
|---|---|---|---|
| 1 | 9 ölçülü fiyat listesi, kuruş cinsinden tek dosyada, KDV hariç | ✅ | `tests/tutar-esitligi.mjs` 3/3 |
| 2 | 45×15×35 ve 45×15×40 kartları eklendi, tablo sırası düzeltildi | ✅ | tarayıcı dökümü: 9 kart, doğru sıra |
| 3 | Renkli yalnız ilk üç ölçüde (13 renk / 2 renk grubu doğru) | ✅ | panel: 13 renk → 2 renk |
| 4 | HTML'deki eski sabit fiyat ve örnek toplamlar silindi | ✅ | `check-web` 0 hata |
| 5 | "7 standart ölçü / 13 renk" → 9 ölçü / 3 renk grubu (meta + OG) | ✅ | `dist/index.html` grep: 0 kalıntı |
| 6 | WhatsApp mesajı EK GÖREV 2 şablonuna geçti | ✅ | örnek metinler §3 |
| 7 | Üç ayrı mesaj (genel / ürün / sepet), tek numara, tek üretici | ✅ | 6 genel link + ürün + sepet |
| 8 | "Sipariş özetini kopyala" düğmesi | ✅ | panoya 405 karakter yazdı |
| 9 | OG etiket seti tamam, çiftleme yok | ✅ | her etiket tam 1 kez |
| 10 | Yeni paylaşım görseli (yeni ad, 1200×630, 59 KB) | ✅ | HTTP 200, 1200×630 |
| 11 | favicon + apple-touch-icon (dosya olarak) | ✅ | `dist/favicon-32.png`, `dist/apple-touch-icon-180.png` |

---

## 1. Sitedeki 9 ölçünün fiyat tablosu

Birim fiyatlar **KDV HARİÇ**, TL/adet. KDV %20. Sıra: en × körük × boy.

| # | Ölçü (cm) | Kraft | Beyaz | Renkli |
|---|---|---|---|---|
| 1 | 18 × 8 × 24 | 3,90 ₺ | 4,20 ₺ | 4,70 ₺ |
| 2 | 25 × 12 × 31 | 4,50 ₺ | 5,10 ₺ | 5,80 ₺ |
| 3 | 28 × 15 × 30 | 4,90 ₺ | 5,50 ₺ | — |
| 4 | 31 × 12 × 41 | 5,00 ₺ | 6,10 ₺ | 7,10 ₺ |
| 5 | 32 × 20 × 32 | 5,60 ₺ | 6,60 ₺ | — |
| 6 | 40 × 12 × 40 | 6,30 ₺ | 7,00 ₺ | — |
| 7 | 45 × 15 × 35 | 7,60 ₺ | 8,00 ₺ | — |
| 8 | 45 × 15 × 40 | 7,00 ₺ | 8,00 ₺ | — |
| 9 | 45 × 15 × 50 | 8,00 ₺ | 9,00 ₺ | — |

### 1.1 Tabloyla tek tek karşılaştırma (sitede render edilen kartlar)

Tarayıcıdan okunan gerçek kart içeriği (1440×900, `dist/`):

| # | Kartta yazan ölçü | Kartta yazan fiyatlar | Tabloyla |
|---|---|---|---|
| 1 | 18 × 8 × 24 cm | Kraft 3,90 ₺ · Beyaz 4,20 ₺ · Renkli 4,70 ₺ | ✓ |
| 2 | 25 × 12 × 31 cm | Kraft 4,50 ₺ · Beyaz 5,10 ₺ · Renkli 5,80 ₺ | ✓ |
| 3 | 28 × 15 × 30 cm | Kraft 4,90 ₺ · Beyaz 5,50 ₺ · Renkli yok | ✓ |
| 4 | 31 × 12 × 41 cm | Kraft 5,00 ₺ · Beyaz 6,10 ₺ · Renkli 7,10 ₺ | ✓ |
| 5 | 32 × 20 × 32 cm | Kraft 5,60 ₺ · Beyaz 6,60 ₺ · Renkli yok | ✓ |
| 6 | 40 × 12 × 40 cm | Kraft 6,30 ₺ · Beyaz 7,00 ₺ · Renkli yok | ✓ |
| 7 | 45 × 15 × 35 cm | Kraft 7,60 ₺ · Beyaz 8,00 ₺ · Renkli yok | ✓ |
| 8 | 45 × 15 × 40 cm | Kraft 7,00 ₺ · Beyaz 8,00 ₺ · Renkli yok | ✓ |
| 9 | 45 × 15 × 50 cm | Kraft 8,00 ₺ · Beyaz 9,00 ₺ · Renkli yok | ✓ |

Sıra düzeltildi: `32×20×32` artık `40×12×40`'tan **önce**.
Fiyatlar tek kaynaktan geliyor: `web/js/data/fiyatlar.js` (kuruş, tam sayı). Kartlardaki `data-kraft/beyaz/renkli` nitelikleri yalnız **gösterim** içindir; hesap her zaman `fiyatlar.js`'ten okur (`js/config/katalog-fiyat.js`).

### 1.2 Üç kontrol örneği (ekran = mesaj = elle hesap)

| Örnek | Ara toplam (KDV hariç) | KDV %20 | Genel toplam | Sonuç |
|---|---|---|---|---|
| 45×15×50 Kraft ×100 | 800,00 ₺ | 160,00 ₺ | **960,00 ₺** | ✓ |
| 18×8×24 Renkli ×50 | 235,00 ₺ | 47,00 ₺ | **282,00 ₺** | ✓ |
| 31×12×41 Beyaz ×250 | 1.525,00 ₺ | 305,00 ₺ | **1.830,00 ₺** | ✓ |

`tests/tutar-esitligi.mjs` üçünü de **gerçek arayüzden** sepete ekleyip ekran toplamı, WhatsApp linkindeki toplam ve elle verilen sayıları karşılaştırır → **3/3 EŞİT**.

---

## 2. WhatsApp mesajı — kural uyumu

| Kural | Durum |
|---|---|
| Yalnız kalın/italik (`**`, `_`) | ✅ tek biçim karakteri bunlar; `~`, `` ` ``, ``` yok |
| Çizgi dizisi, tablo, boşluk hizalama, kod bloğu, emoji yok | ✅ hiçbiri üretilmiyor |
| Her bilgi kısa satırda; kalemler arası tek boş satır | ✅ |
| Satır sonu `\n` | ✅ |
| Tek `encodeURIComponent`, elle `%20` yok | ✅ HTML'deki 6 `wa.me` bağlantısı artık yalnız numara taşıyor; metni JS ekliyor |
| Kullanıcı verisi biçimi bozmasın | ✅ `* _ ~ \`` → `\` ile kaçırılır (`bicimKacir`) |
| Tek numara, tek üretici dosya | ✅ `js/data/iletisim.js` (numara) + `js/lib/mesaj.js` (metin) |
| Üç ayrı mesaj | ✅ genel · ürün (ölçü+renk+adet) · sepet |
| Fiyatsız model | ✅ `SATIS_MODELI='teklif'` → başlık "Teklif Talebi", tutar/KDV satırları hiç yazılmaz |

### 2.1 Bir kalemli örnek (düz metin)

```
**BORDO TASARIM AMBALAJ**

_Sipariş Talebi_

1. **45 × 15 × 50 cm · Kraft**
100 adet × 8,00 ₺ = 800,00 ₺

Toplam: 1 kalem, 100 adet
Ara toplam (KDV hariç): 800,00 ₺
KDV (%20): 160,00 ₺
**Genel toplam: 960,00 ₺**
Kargo ücreti alıcıya aittir.

**Bilgilerim**
Ad / Firma:
İl / İlçe:
```

### 2.2 Üç kalemli örnek (düz metin)

```
**BORDO TASARIM AMBALAJ**

_Sipariş Talebi_

1. **18 × 8 × 24 cm · Bordo**
50 adet × 4,70 ₺ = 235,00 ₺

2. **31 × 12 × 41 cm · Beyaz**
250 adet × 6,10 ₺ = 1.525,00 ₺

3. **45 × 15 × 50 cm · Kraft**
100 adet × 8,00 ₺ = 800,00 ₺

Toplam: 3 kalem, 400 adet
Ara toplam (KDV hariç): 2.560,00 ₺
KDV (%20): 512,00 ₺
**Genel toplam: 3.072,00 ₺**
Kargo ücreti alıcıya aittir.

**Bilgilerim**
Ad / Firma:
İl / İlçe:
```

### 2.3 Ürün butonu (seçili ölçü + renk + adet)

```
**BORDO TASARIM AMBALAJ**

_Ürün Talebi_

**31 × 12 × 41 cm · Bordo**
250 adet

Bu ölçü için fiyat ve termin bilgisi almak istiyorum.
```

> Ürün butonu **fiyat yazmaz**: sepete eklemeden önceki tek kalemlik soru bağlantısıdır; fiyat WhatsApp'ta teyit edilir. Sepet butonu fiyatları yazar.

### 2.4 Genel buton

```
**BORDO TASARIM AMBALAJ**

Ürünleriniz hakkında bilgi ve fiyat almak istiyorum.
```

### 2.5 Fiyatsız (teklif) modelde aynı 3 kalem

```
**BORDO TASARIM AMBALAJ**

_Teklif Talebi_

1. **18 × 8 × 24 cm · Bordo**
50 adet

2. **31 × 12 × 41 cm · Beyaz**
250 adet

3. **45 × 15 × 50 cm · Kraft**
100 adet

Toplam: 3 kalem, 400 adet

**Bilgilerim**
Ad / Firma:
İl / İlçe:
```

### 2.6 "Sipariş özetini kopyala"

- Sepet panelinde, WhatsApp düğmesinin hemen üstünde.
- Panoya **sepet mesajının birebir aynısını** yazar (aynı `siparisMesaji` fonksiyonu) — 3 kalemde 405 karakter doğrulandı.
- Basınca düğme "Kopyalandı" olur, altında 4 saniyelik "WhatsApp'ta mesaj kutusuna yapıştırın" notu çıkar.
- Pano API'si yoksa `execCommand('copy')` yedeğine düşer.
- Sepet boşken gizli.

### 2.7 ≥20 kalemli sepet — elle test listesi

Metin kesilirse kopyala düğmesi devreye girer. Test için: 9 ölçünün her birinden farklı adetlerle 20+ satır ekleyip (ölçü × renk kombinasyonları 9 × 3 = 27'ye kadar çıkar) aşağıdakileri tek tek işaretleyin.

| # | Ortam | Yapılacak | Beklenen | ☐ |
|---|---|---|---|---|
| 1 | Android · WhatsApp 2.24+ | Sepet → WhatsApp düğmesi | Mesaj kutusunda 20+ kalemin **tamamı** görünür | ☐ |
| 2 | Android · WhatsApp | Gönder → kendi numaranıza | Gelen mesajda satır sayısı = sepet satırı sayısı | ☐ |
| 3 | Android · WhatsApp | "Sipariş özetini kopyala" → WhatsApp'a yapıştır | Metin kesilmemiş, kalın/italik bozulmamış | ☐ |
| 4 | iPhone · WhatsApp | Sepet → WhatsApp düğmesi | Tüm kalemler görünür | ☐ |
| 5 | iPhone · WhatsApp | Kopyala → yapıştır | Aynı sonuç | ☐ |
| 6 | iPhone · Safari | Kopyala düğmesi (pano izni) | "Kopyalandı" yazar, yapıştırınca metin gelir | ☐ |
| 7 | Masaüstü · WhatsApp Web | Sepet → WhatsApp düğmesi | Yeni sekmede web.whatsapp.com açılır, mesaj hazır | ☐ |
| 8 | Masaüstü · WhatsApp Web | Kopyala → yapıştır | Metin tam | ☐ |
| 9 | Masaüstü · WhatsApp Desktop | Sepet → düğme | Uygulama açılır, mesaj hazır | ☐ |
| 10 | Her ortam | Kalın/italik görünümü | Marka ve başlık kalın/italik; ölçü satırı kalın | ☐ |
| 11 | Her ortam | Toplamlar | Ara + KDV + Genel toplam üçü de görünür, toplam satırı kalın | ☐ |
| 12 | Her ortam | Emoji/çizgi kontrolü | Hiç emoji, hiç çizgi dizisi yok | ☐ |
| 13 | Her ortam | `Bilgilerim` bloğu | En altta, iki satır (Ad/Firma, İl/İlçe) | ☐ |
| 14 | Android · dar ekran | Mesaj önizlemesi | Satırlar kırılmıyor, okunur | ☐ |
| 15 | Her ortam | Boş sepet | Sepet düğmesi aktif kalem tek satırlık mesaj verir | ☐ |
| 16 | Her ortam | Tek kalem | 1. maddeden sonra tek boş satır, sonra Toplam | ☐ |
| 17 | Her ortam | Ad alanına `A_b*c` yazılmış senaryo | WhatsApp'ta italik/kalın bozulmaz (kaçış çalıştı) | ☐ |
| 18 | Her ortam | Ürün butonu | Ölçü+renk+adet yazar, fiyat yazmaz | ☐ |
| 19 | Her ortam | Genel buton | Yalnız marka + tek cümle | ☐ |
| 20 | Her ortam | Sepet temizle → tekrar düğme | Boş sepet davranışına döner | ☐ |
| 21 | Android · WhatsApp | 27 kalemlik tam sepet | Kesilme varsa kopyala düğmesi çözer | ☐ |
| 22 | iPhone · WhatsApp | 27 kalemlik tam sepet | Aynı | ☐ |

---

## 3. Link önizlemesi — OG etiketlerinin son hâli

`dist/index.html` içinde **her etiket tam bir kez** (çiftleme yok; kaynakta kalmış eski og/twitter etiketleri build sırasında ayıklanıyor):

```html
<meta property="og:type" content="website"/>
<meta property="og:locale" content="tr_TR"/>
<meta property="og:site_name" content="Bordo Tasarım Ambalaj"/>
<meta property="og:title" content="Baskısız Kraft Çanta Ölçüleri"/>
<meta property="og:description" content="9 standart ölçü, 3 renk grubu. Birim fiyatlar KDV hariç; sepette KDV dahil toplam görünür."/>
<meta property="og:url" content="https://btambalaj.netlify.app/"/>
<meta property="og:image" content="https://btambalaj.netlify.app/og-kraft-canta-v2.jpg"/>
<meta property="og:image:secure_url" content="https://btambalaj.netlify.app/og-kraft-canta-v2.jpg"/>
<meta property="og:image:type" content="image/jpeg"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta property="og:image:alt" content="Kraft çanta fiyat listesi — Bordo Tasarım Ambalaj"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" content="Baskısız Kraft Çanta Ölçüleri"/>
<meta name="twitter:description" content="9 standart ölçü, 3 renk grubu. Birim fiyatlar KDV hariç; sepette KDV dahil toplam görünür."/>
<meta name="twitter:image" content="https://btambalaj.netlify.app/og-kraft-canta-v2.jpg"/>
<meta name="twitter:image:alt" content="Kraft çanta fiyat listesi — Bordo Tasarım Ambalaj"/>
<link rel="canonical" href="https://btambalaj.netlify.app/"/>
```

**Görsel:** `og-kraft-canta-v2.jpg` — **1200 × 630 px, 59 KB** (JPEG, progressive).
Ad **değişti** (v1 → v2): platformlar eski önizlemeyi önbellekte tuttuğu için zorunlu.
İçerik: gerçek kraft/beyaz çanta fotoğrafı, ortada; başlık "Kraft Çanta / Fiyat Listesi" iki satır; altında "9 ölçü · 3 renk · 50'lik adım"; altta marka.
Kare kırpım (630×630, ortadan) test edildi: başlık ve marka tam okunuyor.
Doğrulandı: görsel ve sayfa **giriş istemeden HTTP 200**; `robots.txt` `Allow: /` (botlar engellenmiyor); `X-Robots-Tag: noindex` var (istenen davranış).

**Simgeler:** `favicon-32.png` (32×32) ve `apple-touch-icon-180.png` (180×180) — veri URI'si yerine gerçek dosya (Safari ve bazı önizleyiciler dosya ister).

**`?olcu=` parametresi:** sayfada ölçü parametresine göre meta üreten bir mekanizma yok; önizleme değişmez. Ayrı ürün sayfası da yok (tek sayfa).

**"Bu sayfayı paylaş" düğmesi:** eklenmedi (talimat).

### 3.1 Elle paylaşım testi

| # | Adım | Beklenen | ☐ |
|---|---|---|---|
| 1 | WhatsApp'tan kendinize `https://btambalaj.netlify.app/` gönderin | Görsel + "Baskısız Kraft Çanta Ölçüleri" + açıklama görünür | ☐ |
| 2 | Facebook Sharing Debugger → URL → "Scrape Again" | Başlık/görsel/açıklama dolu, uyarı yok | ☐ |
| 3 | LinkedIn Post Inspector → URL | 1200×630 görsel, başlık kısa | ☐ |
| 4 | X (Twitter) Card Validator | `summary_large_image` kartı görünür | ☐ |
| 5 | Telefon (Android/iPhone) önizleme | Kare kırpımda başlık okunur | ☐ |

> Not: 2–4 arasındaki platformlar adresi **herkese açık** görmek zorundadır; Netlify'da şifre koruması varsa kaldırılmalı, yoksa önizleme çıkmaz.

---

## 4. Yayın (elle deploy — GitHub token yok)

```bash
cd web
node scripts/build-index.mjs      # 9 kart, OG etiketleri, kopyala düğmesi
node scripts/yayin-paketi.mjs     # dist/ + _headers (noindex) + robots.txt
cd .. && (cd dist && zip -qr ../bta-yayin.zip .)
```

Sonra: **Netlify → Deploys → "Drag and drop" → `bta-yayin.zip`**.

`dist/` kökünde olması gerekenler: `index.html`, `404.html`, `og-kraft-canta-v2.jpg`, `favicon-32.png`, `apple-touch-icon-180.png`, `robots.txt`, `_headers`, `css/`, `js/`.

---

## 5. Test sonuçları (bu tur)

| Test | Komut | Sonuç |
|---|---|---|
| Sepet senaryoları | `node tests/sepet.mjs` | **28/28** |
| Ekran = mesaj = elle hesap | `node tests/tutar-esitligi.mjs` | **3/3 EŞİT** |
| Referans parite | `node tests/parite.mjs` | ✔ parite tamam |
| Erişilebilirlik | `node scripts/audit.mjs` | 10/10 |
| Statik kontrol | `node scripts/check-web.mjs` | 0 hata, 2 uyarı (bilinen) |
| Konsol/sayfa hatası | tarayıcı | yok |

---

## 6. Hâlâ onay bekleyenler (yayından önce)

| # | Konu | Durum |
|---|---|---|
| 1 | KARAR 2 — minimum sipariş adedi | Kodda 50 varsayılan; onay bekliyor |
| 2 | KARAR 3 — kargo/termin süresi | `[ONAY BEKLİYOR]` olarak duruyor, yazılmadı |
| 3 | `cartPaymentNote` / `cartShippingNote` metinleri | Onay bekliyor (gizli) |
| 4 | "Ödeme burada alınmaz; siparişiniz WhatsApp'ta onaylanır." | Yayından önce onaylatılacak |
| 5 | Ürün fotoğrafı | **Elimizde gerçek ürün fotoğrafı yok.** Paylaşım görselindeki çantalar temsilî görseldir. Kendi fotoğrafınızı verirseniz `og-kraft-canta-v3.jpg` olarak yeniden üretilir. |
