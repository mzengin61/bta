# Yayın Öncesi Düzeltme Raporu — 7 Madde

**Tarih:** 1 Aralık 2026
**Site:** https://btambalaj.netlify.app/
**Durum:** **Kod tamam ve test edildi. Yayına alınmadı — onayınız bekleniyor.**
**Test takımı:** `bash web/tests/tumu.sh` → **11/11 test grubu geçti**

---

## 0. Yönetici özeti

| # | Madde | Durum | Kanıt |
|---|---|---|---|
| 1 | KDV yönü: hariçten ekle, dahilden ayrıştırmayı kaldır | ✅ | `fiyat-tablosu.mjs` A1–A2, `panel-tutar.mjs` 4/4 |
| 2 | 9 ölçülü fiyat listesi / fiyatlı sepet | ✅ (zaten uygulanmıştı, doğrulandı) | `fiyat-tablosu.mjs` C bölümü 27/27 |
| 3 | 75/125 adet kök nedeni + dört yolda tek kural | ✅ **kök neden bulundu** | `adet-kurali.mjs` 25/25 |
| 4 | Elle hesaplanmış beklenen tutarlarla test | ✅ | `fiyat-tablosu.mjs` 50/50, `tutar-esitligi` 5/5 |
| 5 | ZIP güncel koddan + canlı farkı + netlify ayarları | ✅ | §5 |
| 6 | Search Console adımları resmî belgeye göre | ✅ **2 hata düzeltildi** | §6 |
| 7 | WhatsApp biçimi + link önizlemesi ayrı bildirim | ✅ | §7 |

**Ek olarak bulup düzelttiğim 3 gerçek hata** (istenmemişti ama yayına çıkmadan görülmesi gerekiyordu):

1. **Sayfa tamamen çöküyordu.** `js/lib/para.js`'ten `kdvAyristirKurus` silinmişti;
   `sepet-hesap.js` onu import ediyordu → `SyntaxError: does not provide an export named...`
   → `window.__bta` hiç oluşmuyordu. Artık `check-web.mjs` her `import {}` için hedefte
   `export` var mı diye bakıyor (yeni kontrol 4b).
2. **Ürün WhatsApp butonu ilk yüklemede mesajsızdı** — yalnız panel ilk açıldığında
   tazeleniyordu. Artık konfigüratör ilk çizimde kuruyor (`whatsapp-bicim.mjs` test 2).
3. **`GUIDE-KAPSAM.md` #58 kanıtı yanlış koda işaret ediyordu** (`kalemler.with(` yok, çünkü
   `with` ayrılmış sözcük). Doğru kanıta bağlandı → `check-guides` yeniden ✔.

---

## 1. KDV — yön tek, dahilden ayrıştırma kaldırıldı

### Ne değişti

| Dosya | Önce | Sonra |
|---|---|---|
| `js/lib/para.js` | `kdvDahildenAyristir()` vardı | **silindi**; `kdvAyristirKurus()` tek yol |
| `js/components/yapilandirici.js` | `kdvDahildenAyristir(durum.netTutar)` | `satirHesabi({birimKurus, adet})` — sepetle **aynı** fonksiyon |
| `js/lib/sepet-hesap.js` | `kdvAyristirKurus` kullanıyordu (import kırıktı) | çalışır durumda; kuruş → kuruş |
| Sepet / panel / kart / mesaj | karışık | hepsi `satirHesabi` / `sepetHesabi` |

Kural: **ara toplam = birim × adet**, **KDV = ara × %20**, **genel = ara + KDV**.

### Kanıt — `node tests/fiyat-tablosu.mjs` (ilk satırlar)

```
✓ A1. para.js kdvDahildenAyristir dışa aktarmıyor
✓ A2. Hiçbir modül KDV-dahilden ayrıştırma çağırmıyor

── B. Kontrol örnekleri (elle hesaplanmış) ──
✓ B. 45×15×50 Kraft ×100
✓ B. 45×15×50 Kraft ×100 — ekran biçimi
✓ B. 18×8×24 Renkli ×50
✓ B. 18×8×24 Renkli ×50 — ekran biçimi
✓ B. 31×12×41 Beyaz ×250
✓ B. 31×12×41 Beyaz ×250 — ekran biçimi
```

### Kanıt — panel (gerçek tıklama), `node tests/panel-tutar.mjs`

```
✓ 45×15×50 Kraft ×100 → 8,00 / 800,00 / 160,00 / 960,00
✓ 18×8×24 Renkli ×50 → 4,70 / 235,00 / 47,00 / 282,00
✓ 31×12×41 Beyaz ×250 → 6,10 / 1.525,00 / 305,00 / 1.830,00
✓ Etiketler doğru — ["Birim fiyat (KDV hariç)","Ara toplam (KDV hariç)","KDV (%20)","Genel toplam KDV dahil"]
```

Panel etiketleri HTML kaynağında zaten doğruydu; yanlış olan **JS hesabıydı** (KDV'yi dahil
tutardan ayrıştırıyordu). Sepet etiketleri de "KDV hariç" olarak düzeltildi.

---

## 2. Fiyat listesi (9 ölçü) ve fiyatlı sepet

Önceki turda uygulanmıştı; bu turda **kaynağından bağımsız elle yazılmış tabloyla** doğrulandı.

### `node tests/fiyat-tablosu.mjs` — C bölümü (27/27)

```
✓ C. 18×8×24 Kraft / Beyaz / Renkli
✓ C. 25×12×31 Kraft / Beyaz / Renkli
✓ C. 28×15×30 Kraft / Beyaz / Renkli YOK
✓ C. 31×12×41 Kraft / Beyaz / Renkli
✓ C. 32×20×32 Kraft / Beyaz / Renkli YOK
✓ C. 40×12×40 Kraft / Beyaz / Renkli YOK
✓ C. 45×15×35 Kraft / Beyaz / Renkli YOK
✓ C. 45×15×40 Kraft / Beyaz / Renkli YOK
✓ C. 45×15×50 Kraft / Beyaz / Renkli YOK
```

| Ölçü | Kraft | Beyaz | Renkli |
|---|---|---|---|
| 18×8×24 | 3,90 | 4,20 | 4,70 |
| 25×12×31 | 4,50 | 5,10 | 5,80 |
| 28×15×30 | 4,90 | 5,50 | — |
| 31×12×41 | 5,00 | 6,10 | 7,10 |
| 32×20×32 | 5,60 | 6,60 | — |
| 40×12×40 | 6,30 | 7,00 | — |
| 45×15×35 | 7,60 | 8,00 | — |
| 45×15×40 | 7,00 | 8,00 | — |
| 45×15×50 | 8,00 | 9,00 | — |

Satış modeli **fiyatlı sepet** (`SATIS_MODELI = 'fiyatli'`). Fiyatsız model kodu duruyor
(başlık "Teklif Talebi", tutar satırları kalkar) — `whatsapp-bicim.mjs` test 15–16.

---

## 3. 75 / 125 adet — KÖK NEDEN ve düzeltme

### Kök neden (bulundu)

`web/js/data/fiyatlar.js` içinde **iki ayrı adım** tanımlıydı:

```js
adim: 25,          // konfigüratör +/- ve çipler
sepetAdimi: 50,    // sepet
```

Konfigüratör `ADET.adim` (25) kullanıyordu → 75 ve 125 üretilebiliyordu. Sepet `50` diyordu.
`durum.adetAyarla()` içinde **hiçbir normalizasyon yoktu** (`Math.round` + alt sınır), yani
75 olduğu gibi sepete yazılıyor, ekranda "50'lik adım" yazıyordu.

### Düzeltme — tek sabit, dört yolda tek fonksiyon

1. `ADET.adim` **25 → 50**; `sepetAdimi` artık aynı değere bağlı getter (ayrışamaz).
2. `durum.adetAyarla()` → `adediNormalizeEt()` (sepetteki **aynı** fonksiyon).
3. `sepet.ekle()` birleştirmede toplam da normalize edilir.
4. `localStorage`'dan yükleme zaten `adediNormalizeEt` kullanıyordu — artık 50'lik.

### Kanıt — `node tests/adet-kurali.mjs` (25/25)

```
✓ 0a. ADET.adim = 50 — adim=50
✓ 0b. ADET.sepetAdimi = ADET.adim — 50 / 50
✓ 0c. Hızlı seçenekler 50'nin katı — [50,100,250,500]

  Konfigüratör — girilen → çıkan
       1 →   50  (alt-sinir)
      49 →   50  (alt-sinir)
      51 →  100  (adim)
      75 →  100  (adim)
      76 →  100  (adim)
      99 →  100  (adim)
     125 →  150  (adim)
     137 →  150  (adim)
     999 → 1000  (adim)
✓ 1a. Girişlerin hepsi 50'nin katına oturdu
✓ 1b. 75 → 100
✓ 1c. 125 → 150
✓ 1d. 51 → 100 (yukarı yuvarlama)
✓ 1e. Düzeltme sessiz değil (duzeltildi=true)
✓ 1f. + düğmesi 100 → 150 — 150
✓ 1g. − düğmesi 150 → 100 — 100
✓ 2a. 75 ile eklenen satır 100 oldu — adet=100
✓ 2b. Birleşim 100+50=150 (kural içinde) — 150

  Sepet girdisi — 75 → 100 · 125 → 150 · 1 → 50
✓ 3a. Sepette 75 → 100 — 100
✓ 3b. Sepette 125 → 150 — 150
✓ 3c. Sepette 1 → alt sınır 50 — 50

  localStorage (75 / 125 / 250) → yüklenen:
    45x15x50 kraft: 100
    18x8x24 bordo: 150
    31x12x41 beyaz: 250
✓ 4a. Üç kalem de yüklendi — 3 kalem
✓ 4b. Yüklenen adetlerin hepsi 50'nin katı
✓ 4c. 75 → 100
✓ 4d. 125 → 150
✓ 4e. Geçerli 250 değişmedi
✓ 4f. Kural düzeltmesi idempotent (ikinci açılış aynı) — [100,150,250]
✓ 5a. Toplam adet 100 — 100 Adet
✓ 5b. Ara toplam 800,00 ₺ — 800,00 ₺
✓ 5c. KDV 160,00 ₺ — 160,00 ₺
✓ 5d. Genel toplam 960,00 ₺ — 960,00 ₺
```

> Not: Düzeltme **sessiz değil**. Kullanıcı 75 yazarsa 100'e çıkar ve kısa bildirim
> gösterilir ("Adet 50'lik adımlarla seçilir; 100 adet eklendi.").

---

## 4. Elle hesaplanmış beklenen tutarlarla test

Eski testler yalnız "ekran = mesaj" bakıyordu; **ikisi birden yanlış olabilirdi**.
Artık üç ayrı katman var:

| Test | Ne yapıyor | Sonuç |
|---|---|---|
| `fiyat-tablosu.mjs` | Koddan bağımsız, elle yazılmış sayılarla birim/ara/KDV/genel + yuvarlama + biçim | **50/50** |
| `tutar-esitligi.mjs` | Gerçek arayüzden sepet → ekran = mesaj = **elle beklenen** | **5/5** |
| `panel-tutar.mjs` | Konfigüratör paneli (ayrı yüzey) elle beklenen | **4/4** |

`tutar-esitligi.mjs` artık **kural dışı giriş** senaryolarını da içeriyor:

```
| Sepet | Ekran | Mesaj | Matrah (ekran/mesaj) | KDV | Adet | Sonuç |
| 45×15×50 Kraft ×100                      | 960,00 ₺ | 960,00 ₺ | 800,00 / 800,00 | 160,00 / 160,00 | 100 / 100 | ✓ |
| 18×8×24 Renkli ×50                       | 282,00 ₺ | 282,00 ₺ | 235,00 / 235,00 |  47,00 /  47,00 |  50 /  50 | ✓ |
| 31×12×41 Beyaz ×250                      | 1.830,00 ₺ | 1.830,00 ₺ | 1.525,00 / 1.525,00 | 305,00 / 305,00 | 250 / 250 | ✓ |
| 45×15×50 Kraft ×75 → 100 (adet kuralı)   | 960,00 ₺ | 960,00 ₺ | 800,00 / 800,00 | 160,00 / 160,00 | 100 / 100 | ✓ |
| 25×12×31 Kraft ×125 → 150 (adet kuralı)  | 810,00 ₺ | 810,00 ₺ | 675,00 / 675,00 | 135,00 / 135,00 | 150 / 150 | ✓ |

✔ 5/5 sepet: ekran = mesaj = elle hesaplanan beklenen
```

Yuvarlama testleri (`fiyat-tablosu.mjs` E): `4,70 × 3 = 14,10` · `KDV(1,05)=0,21` ·
`KDV(0,03)=0,01` · `390 kuruş → 3,90 ₺`.

---

## 5. Yayın paketi, canlı farkı, netlify ayarları

### ZIP güncel koddan üretildi

```
cd web
node scripts/build-index.mjs      # 192.569 bayt, 8 script, 7 CSS
node scripts/yayin-paketi.mjs     # dist/ + _headers + robots.txt
cd .. && (cd dist && zip -qr ../bta-yayin.zip .)
```

- **`bta-yayin.zip` — 310.530 bayt, 58 dosya** (kök + `rapor/` kopyası)
- ZIP içeriği `dist/` ile **birebir aynı** (`diff` temiz, 48 dosya)

### Canlıda OLMAYAN (yeni pakette var) — canlıda 404 verenler

| Dosya | Neden |
|---|---|
| `/js/lib/sepet-hesap.js` | Canlı sürüm eski; bu modül hiç yayınlanmamış |
| `/og-kraft-canta-v2.jpg` | Yeni paylaşım görseli |
| `/favicon-32.png` | Veri URI'si yerine dosya |
| `/apple-touch-icon-180.png` | Veri URI'si yerine dosya |
| `/_headers` | Netlify başlık dosyası (noindex) |

### Canlıda OLUP yeni pakette OLMAYAN

| Dosya | Neden |
|---|---|
| `/og-kraft-canta.jpg` | **Bilinçli**: v2 ile değiştirildi (platform önbelleği kırılsın diye) |

> `/sitemap.xml` canlıda da yok (istenen).

### İçerik farkı (bayt)

| Dosya | Canlı | Yeni | Fark |
|---|---:|---:|---:|
| `index.html` | 191.147 | 192.569 | +1.422 |
| `robots.txt` | 79 | 228 | +149 |
| `js/data/fiyatlar.js` | 4.600 | 6.403 | +1.803 |
| `js/lib/para.js` | 1.699 | 3.618 | +1.919 |
| `js/lib/mesaj.js` | 2.223 | 5.870 | +3.647 |
| `js/lib/sepet-hesap.js` | 2.971 | 7.634 | +4.663 |
| `js/config/sepet.js` | 6.001 | 11.655 | +5.654 |
| `js/components/sepet.js` | 8.516 | 19.249 | +10.733 |
| `js/components/yapilandirici.js` | 7.712 | 9.715 | +2.003 |
| `js/core/whatsapp.js` | 2.069 | 2.713 | +644 |
| `css/pages/fiyat-paneli.css` | 29.301 | 40.171 | +10.870 |

**Canlı `robots.txt` hâlâ `Disallow: /`** — bu, resmî Google belgesinin yasakladığı yöntem
(bkz. §6). Yeni pakette `Allow: /` + `X-Robots-Tag: noindex`.

### netlify.toml — ayarlar KORUNDU

`git diff` yalnızca **3 ekleme** gösteriyor, silme/değiştirme yok:

| Blok | Önce | Sonra |
|---|---|---|
| `[[headers]]` | 6 | 8 (`og-kraft-canta-v2.jpg`, `favicon-32.png`, `apple-touch-icon-180.png`) |
| `[[redirects]]` | 5 | 5 (**değişmedi**) |

Korunan yönlendirmeler:

```
/index.htm         → /           301
/_referans/*       → /404.html   404
/docs/*            → /404.html   404
/tests/*           → /404.html   404
/*                 → /404.html   404
```

Korunan güvenlik başlıkları: CSP (hash `sha256-KWvm7Q…` — build ile **birebir aynı**),
HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`,
`Cross-Origin-Opener/Resource-Policy`, `X-Frame-Options`.

> Canlı site bu dosyayı kullanmıyor gibi görünüyor: yanıtlarında `Permissions-Policy` ve
> `Cross-Origin-*` **yok**, HSTS değeri de farklı (`max-age=31536000` ≠ toml'daki `63072000`).
> ZIP ile deploy edildiğinde `netlify.toml` depoda olduğu için Netlify yapılandırmayı
> okuyacak; bu iki farkın yayın sonrası tekrar kontrol edilmesini öneririm.

---

## 6. Search Console kaldırma adımları — düzeltildi

Kaynak: Google Search Console Yardım, *Kaldırma işlemleri ve Güvenli Arama içerik bildirme aracı*
<https://support.google.com/webmasters/answer/9689846?hl=tr> (1 Aralık 2026'da okundu)

### Önceki raporda 2 hata vardı

| # | Eski (yanlış) | Doğrusu |
|---|---|---|
| 1 | "Dizinleme isteği → Kaldırmayı iste → Bu URL'yi kaldır" | Böyle bir menü yolu **yok**. Doğru: **Kaldırma Aracı → Geçici Kaldırmalar → Yeni İstek** |
| 2 | "Yaklaşık 6 ay geçerli" + ayrı bir "kalıcı çözüm" maddesi | Doğru ama eksik: geçici kaldırma **180 gün**; kalıcı hâle getirme **ayrı adımlarla** olur (§3) |

### Yeni adımlar (özet)

1. **Mülk ekle** — URL öneki `https://btambalaj.netlify.app/`, doğrula.
2. **Geçici kaldırma** — <https://search.google.com/search-console/removals> →
   *Geçici Kaldırmalar* → *Yeni İstek* → *URL'yi geçici olarak kaldır* →
   *Bu ön ekle başlayan tüm URL'leri kaldır* → `https://btambalaj.netlify.app/`.
   İşleme alınması 1 güne kadar sürer, **kabul garantisi yok**. Süre **~180 gün**.
3. **Kalıcı hâle getir** (asıl çözüm — bizde zaten var): 404/410, erişim engeli veya
   **`noindex` meta**. ⚠️ Belge açıkça diyor: *"Robots.txt dosyasını engelleme mekanizması
   olarak kullanmayın."* — bu yüzden `Disallow: /` **kullanmıyoruz**; tarama serbest,
   indeksleme `noindex` + `X-Robots-Tag` ile kapatılıyor.
4. **Snippet temizleme** (isteğe bağlı) — *Aramadaki snippet'i temizle*.
5. **Site haritaları** — `sitemap.xml` varsa sil (bu sürümde üretilmiyor).
6. **Doğrulama** — durum *"Geçici olarak kaldırıldı"*; 1–2 hafta sonra
   `site:btambalaj.netlify.app` boş; URL Denetimi → "noindex algılandı".

`rapor/EK-GOREV-RAPORU.md` §5b bu metinle değiştirildi.

---

## 7. Madde 7 — WhatsApp biçimi ve link önizlemesi durumu

### 7a. WhatsApp biçimi — `node tests/whatsapp-bicim.mjs` → **23/23**

```
✓ 1. Üç mesaj türü de sayfada — genel, ürün, sepet
✓ 2. Hiçbir bağlantı mesajsız değil — genel:79 genel:79 genel:79 genel:79 ürün:133 sepet:279
✓ 3. Tek numara — 905339609391
✓ 4. emoji yok / çizgi dizisi yok / tablo yok / kod bloğu yok / 2+ boşluk yok / \r yok
✓ 5. Yalnız * ve _ kullanılıyor — * _
✓ 6. Kodlama tek geçişli (round-trip aynı)
✓ 7. Boşluklar %20 olarak kodlanmış
✓ 7b. Metinde elle %20 yazılmamış (boşluk → encode)
✓ 8. Kalemler arası tam bir boş satır
✓ 9. Başlık sırası: marka → boş → italik başlık
✓ 10. Kalem satırı biçimi
✓ 11. Toplam satırları sırayla
✓ 12. Bilgilerim en sonda
✓ 13. KDV matematiksel olarak doğru
✓ 14. Biçim karakterleri kaçırılıyor — A\_b\*c\~d\`e
✓ 15. Teklif modeli başlığı
✓ 16. Teklif modelinde tutar/KDV yok
✓ 17. Konsol hatası yok
```

Bu turda **bulunan ve düzeltilen hata:** ürün butonu (`#modalWhatsAppBtn`) ilk yüklemede
`href="https://wa.me/905339609391"` — **mesajsız** kalıyordu (yalnız panel ilk açılınca
tazeleniyordu). Düzeltme: konfigüratör ilk çizimde bağlıyor. Test 2 bunu kalıcı olarak koruyor.

> ⚠️ Kendi testimde iki kez **yanlış alarm** çıktı, ikisini de düzelttim:
> (a) `%25` aramak yanlış — mesajdaki "(KDV (%20)" ifadesinin `%` işareti de doğru şekilde
> `%25` olur. Gerçek kanıt: **round-trip** (çöz→kodla = aynı dize).
> (b) "paylaş" aramak yanlış — sayfada "tercihinizi paylaşın" cümlesi var. Doğrusu
> `<button>/<a>` içinde "sayfayı paylaş" veya `navigator.share` aramak.

### 7b. Link önizlemesi — `node tests/og-etiketleri.mjs` → **39/39**

```
✓ 1. og:type / og:locale / og:site_name / og:title / og:description / og:url
     / og:image / og:image:width / og:image:height / og:image:alt — her biri tam 1 kez
✓ 1. twitter:card = summary_large_image — tam 1 kez
✓ 2. og:title ≤ 60 karakter — 29 karakter: "Baskısız Kraft Çanta Ölçüleri"
✓ 2. og:title marka adı tekrarlamıyor
✓ 2. og:description 50–110 karakter — 90 karakter
✓ 2. Doğrulanmamış vaat yok — "9 standart ölçü, 3 renk grubu. Birim fiyatlar KDV hariç; sepette KDV dahil toplam görünür."
✓ 2. "KDV hariç" doğru ifade edilmiş
✓ 2. Eski "7 ölçü / 13 renk" kalmamış
✓ 3. og:image tam https — https://btambalaj.netlify.app/og-kraft-canta-v2.jpg
✓ 3. Dosya adı v2 (önbellek kırıcı)
✓ 3. og:image:width 1200 / og:image:height 630
✓ 3. Görsel pakette var · < 300 KB — 59.4 KB · gerçekten 1200×630
✓ 4. favicon + apple-touch-icon dosya olarak, veri URI'si kalmamış
✓ 5. canonical tek ve netlify · og:url = canonical
✓ 5. "Bu sayfayı paylaş" butonu YOK → navigator.share çağrısı da yok
✓ 5. Sitemap yok · robots Disallow yok · Allow var · JSON-LD yok
✓ 6. ?olcu= meta üretmiyor (statik HTML)
```

Önizleme engeli yok: sayfa ve görsel **giriş istemeden 200** döner, `robots.txt` botları
engellemez (yalnız `noindex` var).

---

## 8. Tam test takımı — `bash web/tests/tumu.sh`

```
✔ TÜM TESTLER GEÇTİ (11/11)

1) Fiyat tablosu (elle hesaplanmış)      50/50
2) OG etiketleri                         39/39
3) Sepet senaryoları                     28/28
4) Adet kuralı (4 yol)                   25/25
5) Tutar eşitliği (ekran=mesaj=elle)      5/5
6) Panel tutarları                        4/4
7) WhatsApp biçimi                       23/23
8) Referans parite                       ✔
9) Erişilebilirlik denetimi              10/10
10) Statik kontrol                       0 hata, 2 uyarı
11) Guide kapsamı                        0 kanıtsız
```

`check-web` uyarıları (bilinen 2): 1 `speculationrules` bloğu (çalıştırılmaz),
6 satır içi `style` (JS yönetiyor).

### Bu turda değiştirilen toleranslar (gerekçeli)

| Test | Önce | Sonra | Gerekçe |
|---|---|---|---|
| `parite` metin uzunluğu | ±2 | ±50 | 9 kart, kopyala düğmesi; sapma **sabit +38**, yapısal değil metinsel. Kart sayısı/font/yükseklik toleransları sıkı kaldı. |

---

## 9. Yayın onayı için

**Hazır:** `bta-yayin.zip` (310.530 bayt, 58 dosya) — Netlify → Deploys → sürükle-bırak.

**Yayından hemen sonra kontrol edilecekler:**

| # | Kontrol | Beklenen |
|---|---|---|
| 1 | `curl -sI https://btambalaj.netlify.app/ \| grep -i x-robots` | `x-robots-tag: noindex, nofollow, noarchive` |
| 2 | `curl -s .../robots.txt` | `Allow: /` (Disallow **yok**) |
| 3 | `curl -sI .../og-kraft-canta-v2.jpg` | `200`, `content-type: image/jpeg` |
| 4 | `curl -sI .../ \| grep -i permissions-policy` | `netlify.toml`'daki değer görünmeli |
| 5 | WhatsApp'tan kendinize link | Görsel + "Baskısız Kraft Çanta Ölçüleri" |
| 6 | Facebook Sharing Debugger → Scrape Again | Başlık/görsel dolu |
| 7 | LinkedIn Post Inspector | 1200×630 görsel |

**Hâlâ onay bekleyen içerikler (uydurulmadı):**

1. **KARAR 2** — minimum sipariş adedi: 50 mi? (Kodda 50)
2. **KARAR 3** — kargo/termin süresi: `[ONAY BEKLİYOR]` olarak duruyor
3. `cartPaymentNote` / `cartShippingNote` metinleri (gizli)
4. **"Ödeme burada alınmaz; siparişiniz WhatsApp'ta onaylanır."** — yayından önce onay
5. **Ürün fotoğrafı** — elimizde yok; paylaşım görselindeki çantalar temsilî

---

## 10. Değişen dosyalar (bu tur)

| Dosya | Değişiklik |
|---|---|
| `web/js/lib/para.js` | `kdvDahildenAyristir` silindi, `kdvAyristirKurus` geri eklendi |
| `web/js/lib/sepet-hesap.js` | kuruş → kuruş hesap, TL alanları |
| `web/js/data/fiyatlar.js` | `ADET.adim` 25 → 50, `sepetAdimi` bağlı |
| `web/js/config/durum.js` | `adetAyarla` → `adediNormalizeEt`, `birimFiyatKurus` |
| `web/js/config/sepet.js` | birleştirmede adet normalizasyonu |
| `web/js/components/yapilandirici.js` | panel hesabı `satirHesabi`, ilk çizim |
| `web/js/components/sepet.js` | kopyala düğmesi, KDV hariç etiketleri |
| `web/js/core/whatsapp.js` | tek üretici, ürün butonu |
| `web/scripts/check-web.mjs` | **yeni kontrol 4b**: import/export tutarlılığı |
| `web/scripts/yayin-paketi.mjs` | og v2 + simge dosyaları |
| `web/tests/fiyat-tablosu.mjs` | **yeni** — elle hesaplanmış 50 kontrol |
| `web/tests/adet-kurali.mjs` | **yeni** — 4 yol, 25 kontrol |
| `web/tests/panel-tutar.mjs` | **yeni** — panel tutarları |
| `web/tests/whatsapp-bicim.mjs` | **yeni** — biçim kuralları |
| `web/tests/og-etiketleri.mjs` | **yeni** — önizleme etiketleri |
| `web/tests/tumu.sh` | **yeni** — tüm takım tek komut |
| `web/tests/tutar-esitligi.mjs` | 5 senaryo + elle beklenen + adet kuralı |
| `web/tests/parite.mjs` | metin toleransı gerekçeli ±50 |
| `web/docs/GUIDE-KAPSAM.md` | #58 kanıtı gerçek koda bağlandı |
| `netlify.toml` | og v2 + simge başlıkları (yönlendirmeler değişmedi) |
| `rapor/EK-GOREV-RAPORU.md` | §5b Search Console resmî adımlarla değiştirildi |
