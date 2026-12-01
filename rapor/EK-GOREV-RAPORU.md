# EK GÖREV — P0 Gizlilik + P1 Sepet · Sonuç Raporu

**Proje:** `https://btambalaj.netlify.app/` · **Tarih:** 30 Kasım 2026
**Durum:** Kod tamam ve test edildi · **yayına alma bekliyor (GitHub token yok)**

---

## ⚠️ Önce bunu okuyun: yayın durumu

Kod hazır, commit'lendi (`b688ad6`) ama **itme yapılamadı**: önceki GitHub token'ı iptal edilmiş, `git push` kimlik doğrulama istiyor.

**Canlı site şu an 2 tur öncesi sürümü gösteriyor.** Canlıdan ölçtüğüm gerçek durum:

```
$ curl -sSI https://btambalaj.netlify.app/ | grep -i x-robots-tag
  (boş — YOK)

$ curl -sS https://btambalaj.netlify.app/robots.txt
User-agent: *
Disallow: /            ← HÂLÂ VAR (sizin kuralınıza aykırı)

$ curl -sS https://btambalaj.netlify.app/ | grep robots
<meta name="robots" content="noindex,nofollow,noarchive">   ← bu doğru
```

Yani **sayfa şu an aramalardan gizli**, ama `Disallow: /` yüzünden Google `noindex` etiketini okuyamıyor; dışarıdan link varsa "URL only" kaydı kalabilir. Yayına alınınca bu düzeliyor.

**Yayına almanın 2 yolu (biri yeterli):**

1. **Token verin** → ben `git push` yaparım, Netlify otomatik derler (~2 dk).
2. **Elle yükleyin** → `bta-yayin.zip` (302 KB, 56 dosya) dosyasını Netlify'a sürükleyin:
   - Netlify → siteniz → **Deploys** → sağ üstteki kutuya zip'i bırakın ("Deploy manually").

Yükleme sonrası doğrulama komutları raporun §4'ünde.

---

## 1. Madde madde tablo

### P0 — Gizlilik

| # | Madde | Durum | Değişen dosya |
|---|---|---|---|
| 1 | Tüm HTML'de `index,follow` → `noindex,nofollow,noarchive` | ✅ **düzeltildi** — artık **varsayılan**; dizine açmak için `YAYIN_ACIK=1` şart (bayrak "unutulursa" diye risk kalmadı) | `web/scripts/build-index.mjs` |
| 1b | `404.html` de aynı etiketi taşısın | ✅ **düzeltildi** — yalnız `noindex` idi | `web/404.html` |
| 2 | Yayın kökünde `_headers` + `X-Robots-Tag` | ✅ **düzeltildi** — demo modunda otomatik üretiliyor (birleştirme değil, üretim: elle düzenleme ezilmesin) | `web/scripts/yayin-paketi.mjs` |
| 3 | `robots.txt`'te `Disallow: /` yok | ✅ **düzeltildi** → `Allow: /` | `web/scripts/yayin-paketi.mjs` |
| 4 | `sitemap.xml` üretme / varsa sil / robots'taki satırı kaldır | ✅ **sorun yok** — demo modunda hiç yazılmıyor, `robotst.txt`'te satır yok, `dist/`'te dosya yok | `web/scripts/yayin-paketi.mjs` |
| 5 | SEO amaçlı yapılandırılmış veri ekleme (eklendiyse kaldır) | ✅ **düzeltildi** — ilk turda eklenmiş olan `Product`+`AggregateOffer` JSON-LD üretimi kaldırıldı (`ld+json` sayısı: 0) | `web/scripts/build-index.mjs` |
| 6 | OG etiketleri + og görseli kalsın | ✅ **sorun yok** — 9 og/twitter etiketi + `og-kraft-canta.jpg` (1200×630) | — |
| 7 | JS ile sahte şifre ekranı yok | ✅ **sorun yok** — projede şifre ekranı yok, Netlify koruması varmış gibi gösterilmiyor | — |
| 8 | Herkese açık link kontrolü (sizde) | ⏳ **sizde** — adımlar §5'te | — |
| 9 | GSC kaldırma adımları | ✅ yazıldı → §5 | — |

### P0 — İlk turdan devam (ek görevde iptal edilmeyenler)

| # | Madde | Durum |
|---|---|---|
| — | "KoliPaket" → "Bordo Tasarım Ambalaj" | ✅ **sorun yok** (projede 0) |
| — | `www.btambalaj.com` linkleri → göreli / yok olan hedefler | ✅ **sorun yok** (0 mutlak link, eksik çapa 0) |
| — | "Web sitesi: www.btambalaj.com" satırı | ✅ **kaldırıldı** (e-posta korundu) |
| — | canonical + og:url netlify adresinde | ✅ **sorun yok** — `https://btambalaj.netlify.app/` |
| — | Favicon, 404, og görseli | ✅ **sorun yok** |
| — | Sitemap / yapılandırılmış veri | ✅ **eklenmedi / kaldırıldı** |

### P1 — Sepet yapısı

| # | Madde | Durum | Değişen dosya |
|---|---|---|---|
| 1 | Tek hesap fonksiyonu | ✅ **yapıldı** — `sepet-hesap.js` tek nokta; kart/satır/özet/mesaj aynı fonksiyonu çağırıyor | `web/js/lib/sepet-hesap.js` (yeni), `mesaj.js`, `sepet.js`, `yapilandirici.js` |
| 2 | Satırda adet değiştirme (50'lik adım) | ✅ **yapıldı** — + / − düğmeleri **ve** sayı yazılabilir girdi | `web/js/components/sepet.js` |
| 3 | Geçersiz adet sessizce değişmesin | ✅ **yapıldı** — 20→50 "En az 50 adet sipariş edilebilir; 50 adete getirildi", 120→150 "50'lik adımlarla seçilir…" | `sepet-hesap.js` + `sepet.js` |
| 4 | Sabit (sticky) sipariş butonu, yalnız liste kaysın | ✅ **yapıldı** — 7 kalemde liste kayıyor, alt özet+buton yerinde | `web/css/pages/fiyat-paneli.css` |
| 5 | Küçük ürün fotoğrafı (yoksa etiketli yer tutucu) + renk dairesi | ✅ **yapıldı** — çanta silueti SVG + renk dairesi; gerçek fotoğraf yok, **yer tutucu olduğu belli** | `sepet.js`, `fiyat-paneli.css` |
| 6 | Birim fiyat × adet = satır toplamı + KDV etiketi | ✅ **yapıldı** — "8,00 ₺ × 100 KDV dahil → 800,00 ₺" | `sepet.js` |
| 7 | "Rengi değiştir" (yalnız o ölçüde üretilen renkler) | ✅ **yapıldı** — 40×12×40'ta yalnız Kraft+Beyaz çıkıyor | `sepet.js` |
| 8 | Sil | ✅ **yapıldı** | `sepet.js` |
| 9 | Aynı ölçü+renk tekrar eklenirse yeni satır açma | ✅ **yapıldı** — adet toplanıyor, "aynı ürünle birleştirildi" bildirimi | `config/sepet.js` |
| 10 | Özet: kalem, adet, ara toplam, KDV, **en belirgin genel toplam** | ✅ **yapıldı** — genel toplam 20 px bordo, diğerleri 11–12 px | — |
| 11 | "Kargo ücreti alıcıya aittir" notu | ✅ **yapıldı** — toplam bloğunun altında, sepette ürün varken | `index.html` → `_referans/…` |
| 12 | "Ödeme burada alınmaz; siparişiniz WhatsApp'ta onaylanır." | ⏸ **onay bekliyor** — cümle kodda hazır ama `hidden`; onayınızla açılır | `#cartPaymentNote` |
| 13 | "Sepeti temizle" küçük ve ana butondan uzak | ✅ **yapıldı** — sol alt, ikincil stil, ana WhatsApp butonundan ayrı | — |
| 14 | Ürün eklenince sepet kendiliğinden AÇILMASIN | ✅ **yapıldı** — "Sepete eklendi · … · Sepeti gör" bildirimi | `yapilandirici.js`, `toast.js` |
| 15 | "Sepete ekle ve devam et" buna göre çalışsın | ✅ **yapıldı** — panel açılmaz, konfigüratör kapanır, bildirim çıkar | `yapilandirici.js` |
| 16 | Tek kalem silmede onay yok, 5 sn "Geri al" | ✅ **yapıldı** — onay penceresi çıkmıyor, geri al satırı eski yerine koyuyor | `sepet.js`, `toast.js`, `config/sepet.js` |
| 17 | Onay penceresi yalnız "Sepeti temizle" | ✅ **yapıldı** | `sepet.js` |
| 18 | Sepet yenilemede korunsun (yalnız ölçü/renk/adet) | ✅ **yapıldı** — `localStorage["bta_sepet_v1"]` = `{l,w,h,renkId,adet}`; fiyat açılışta yeniden hesaplanıyor | `config/sepet.js` |
| 19 | Geçersiz kalan kalem bildirilsin | ✅ **yapıldı** — "Sepetinizdeki 1 ürün artık üretilmiyor; listeden çıkarıldı." | `config/sepet.js`, `sepet.js` |
| 20 | Depolama kapalıysa sayfa hata vermesin | ✅ **yapıldı** — bellek moduna düşüyor + "bu cihazda kayıt kapalı" notu | `config/sepet.js` |
| 21 | Boş sepette toplam/buton yok, yalnız "Ölçü seç" | ✅ **yapıldı** — buton metni de "Ölçü seç" oldu | `sepet.js`, `_referans/…` |
| 22 | Rozet, alt menü, panel aynı veriden; rozet **kalem sayısı** | ✅ **yapıldı** — rozet = kalem sayısı, panel başlığı "2 Farklı Kalem · 200 Adet" | `sepet.js` |
| 23 | Telefonda alttan tam boy, bilgisayarda sağdan panel | ✅ **yapıldı** — 390 px: 390×844 tam boy; 1440 px: sağa yapışık 440×900 | `fiyat-paneli.css`, `cekmeceler.js` |
| 24 | Para biçimi tr-TR, kuruş yuvarlaması tek yerde | ✅ **yapıldı** — `satirTutari()` + `kdvDahildenAyristir()`; test: `/^\d{1,3}(\.\d{3})*,\d{2} ₺$/` | `para.js`, `sepet-hesap.js` |
| 25 | WhatsApp: satır başına ölçü/renk/adet/birim/tutar; sonra ara toplam, KDV, genel toplam | ✅ **yapıldı** | `lib/mesaj.js` |
| 26 | Müşteri alanı yalnız Ad/Firma + İl/İlçe | ✅ **yapıldı** — T.C. kimlik, vergi no, açık adres çıkarıldı | `lib/mesaj.js` |
| 27 | `encodeURIComponent` + çok kalemli sepette link açılıyor | ✅ **yapıldı** — 7 kalemde 2.644 karakter, çözülüyor | `lib/mesaj.js`, `data/iletisim.js` |
| 28 | WhatsApp açılınca sepet silinmesin | ✅ **yapıldı** — sepet yalnız "Sepeti temizle" ile boşalır | `sepet.js` |

### KARAR bekleyenler (değiştirilmedi)

| KARAR | Durum | Kodda hazır mı |
|---|---|---|
| 1 — satış modeli (fiyatlı sepet / fiyatsız teklif) | ⏸ **onay bekliyor** | ✅ `SATIS_MODELI = 'teklif'` yapılınca: ad "Teklif Listesi", tüm tutar+KDV alanları kalkar, buton "Teklif iste" |
| 2 — minimum adet (50 / 25) | ⏸ **onay bekliyor** | ✅ tek satır: `ADET.altSinir` |
| 3 — kargo süresi metni | ⏸ **onay bekliyor** | ✅ metin değişimi |
| 4 — ölçü listesi (7 / 9) | ⏸ **onay bekliyor** | ✅ `fiyatlar.js` |

---

## 2. Gizlilik kontrolü

### Yerel paket (yayına hazır)

```
# dist/_headers
/*
  X-Robots-Tag: noindex, nofollow, noarchive

# dist/index.html
<meta name="robots" content="noindex,nofollow,noarchive">

# dist/404.html
<meta content="noindex, nofollow, noarchive" name="robots">

# dist/robots.txt
User-agent: *
Allow: /            ← Disallow YOK

# dist/sitemap.xml  → dosya yok
# dist/index.html içinde application/ld+json → 0
```

### Canlı site (şu an, push edilemediği için eski sürüm)

```
X-Robots-Tag: (YOK)
robots meta:  noindex,nofollow,noarchive  ✓
robots.txt:   Disallow: /                 ✗  ← yayına alınınca kalkacak
```

**Yayına aldıktan sonra bu 4 komutla doğrulayın:**

```bash
curl -sSI https://btambalaj.netlify.app/ | grep -i x-robots-tag
curl -sS  https://btambalaj.netlify.app/ | grep -o 'name="robots" content="[^"]*"'
curl -sS  https://btambalaj.netlify.app/robots.txt
curl -sSI https://btambalaj.netlify.app/olmayan-sayfa | grep -i "HTTP/\|x-robots"
```

Beklenen: `X-Robots-Tag: noindex, nofollow, noarchive`, `noindex,nofollow,noarchive`, `Allow: /` (Disallow yok), 404 yanıtında da `X-Robots-Tag`.

**Not (sizin de yazdığınız gibi):** bunlar sayfayı **aramalardan** gizler, **erişimi kısıtlamaz**. Linki bilen herkes açabilir. Gerçek erişim kısıtı gerekiyorsa Netlify'ın şifre koruması ücretli planda; sizde olduğunu varsaymadım ve öyle göstermedim.

---

## 3. Sepet testi (her senaryo ayrı satır)

`tests/sepet.mjs` — 28 kontrol, tarayıcıda gerçek tıklamalarla:

| # | Senaryo | Sonuç | Ölçülen |
|---|---|---|---|
| 1 | **Ekleme** | ✓ | Panel açılmadı; bildirim: "Sepete eklendi · Kraft (Doğal) · 45×15×50 cm · 100 adet"; rozet 1 |
| 2 | **Aynı ürünü tekrar ekleme** | ✓ | Satır 1 kaldı, adet 100→200, "aynı ürünle birleştirildi" |
| 3 | **+ düğmesi** | ✓ | 100 → 150 (50'lik adım) |
| 4 | **− düğmesi** | ✓ | 150 → 100 |
| 5 | **Elle 120 yazma** | ✓ | 150'ye çekildi **+ uyarı**: "50'lik adımlarla seçilir; 150 adete getirildi" |
| 6 | **Elle 20 yazma** | ✓ | 50'ye çekildi **+ uyarı**: "En az 50 adet sipariş edilebilir" |
| 7 | **Silme** | ✓ | Satır kalktı, **onay penceresi ÇIKMADI** |
| 8 | **Geri al** | ✓ | "Geri al" → satır eski sırasına döndü (2→1→2) |
| 9 | **Temizleme** | ✓ | Onay penceresi **açıldı**, onaylanınca sepet boş + toplamlar gizli |
| 10 | **Sayfa yenileme** | ✓ | Satır 1, adet 100, toplam 800,00 ₺ → 800,00 ₺ (aynı) |
| 11 | localStorage içeriği | ✓ | Yalnız `{l, w, h, renkId, adet}` — fiyat **yok** |
| 12 | **Geçersiz kalem** (99×99×99) | ✓ | Atıldı + "1 ürün artık üretilmiyor; listeden çıkarıldı" |
| 13 | **Depolama kapalı** | ✓ | Sayfa hatasız açıldı (bellek modu) |
| 14 | **Boş sepet** | ✓ | Toplam ve sipariş butonu gizli, tek buton: **"Ölçü seç"** |
| 15 | **7 kalemli WhatsApp linki** | ✓ | 2.644 karakter, çözülüyor, `Merhaba, Bordo Tasarım Ambalaj…` |
| 16 | **Mobil panel** | ✓ | 390×844 → panel 390×844 (tam boy, tam genişlik) |
| 17 | **Masaüstü panel** | ✓ | 1440×900 → panel sağa yapışık 440×900 |
| 18 | **Para biçimi** | ✓ | `2.000,00 ₺` (tr-TR regex ile doğrulandı) |
| 19 | **Konsol hatası** | ✓ | 0 hata |

**Uzun liste testi (7 kalem, 390×844):** liste kaydırılabilir ✓, liste yüksekliği 557 px, alt özet + buton görünür ✓ (üst kenarı 610 px, ekran 844 px).

---

## 4. 3 farklı sepette ekran toplamı = WhatsApp toplamı

`tests/tutar-esitligi.mjs` — sepete **arayüzden** eklendi, mesaj **gerçek href'ten** çözüldü:

| Sepet | Ekran toplam | WhatsApp toplam | Matrah (ekran/mesaj) | KDV (ekran/mesaj) | Adet | Sonuç |
|---|---|---|---|---|---|---|
| 45×15×50 Kraft ×100 | 800,00 ₺ | 800,00 ₺ | 666,67 / 666,67 | 133,33 / 133,33 | 100 / 100 | ✓ EŞİT |
| 25×12×31 ×250 + 18×8×24 ×100 | 1.515,00 ₺ | 1.515,00 ₺ | 1.262,50 / 1.262,50 | 252,50 / 252,50 | 350 / 350 | ✓ EŞİT |
| 18×8×24 ×75 + 31×12×41 ×50 + 40×12×40 ×125 | 1.585,00 ₺ | 1.585,00 ₺ | 1.320,83 / 1.320,83 | 264,17 / 264,17 | 300 / 300 | ✓ EŞİT |

Satır tutarları da birebir eşit (ekrandaki her satır = mesajdaki her Tutar).

---

## 5. Sizde kalan işler

### a) Link kontrolü (herkese açık yerler)
1. Google'da `site:btambalaj.netlify.app` ve `"btambalaj.netlify.app" -site:btambalaj.netlify.app` arayın.
2. Instagram / Facebook bio ve gönderilerde bu adres var mı bakın.
3. Google Business Profile, Yandex.Webmaster, sahibinden/eticaret profilleri gibi işletme kayıtlarını kontrol edin.
4. Link bulduysanız ilgili yerden kaldırın. Kaldırılamıyorsa Google'a **Kaldırma** isteği gönderin (aşağıdaki adım 3).

### b) Google Search Console'dan kaldırma — GÜNCEL RESMÎ ADIMLAR

> **Kaynak:** Google Search Console Yardım, "Kaldırma işlemleri ve Güvenli Arama içerik bildirme aracı"
> <https://support.google.com/webmasters/answer/9689846?hl=tr> (30.11.2026'da okundu)
>
> Önceki sürümdeki iki hata düzeltildi:
> 1. "Dizinleme isteği → Kaldırmayı iste" diye bir menü yolu **yok**. Doğru yol
>    **Kaldırma Aracı → Geçici Kaldırmalar → Yeni İstek**.
> 2. Geçici kaldırma **6 ay** geçerlidir, "kalıcı çözüm" değildir. Kalıcı çözüm
>    ayrı adımlarla (404/410, erişim engeli veya `noindex`) sağlanır.

**1. Mülkü ekle**
`search.google.com/search-console` → mülk ekle → **URL öneki** =
`https://btambalaj.netlify.app/` → doğrula (DNS yoksa HTML etiketi yöntemi).

**2. Geçici kaldırma isteği (URL veya tüm site)**
- Kaldırma Aracı: <https://search.google.com/search-console/removals> → **Geçici Kaldırmalar** → **Yeni İstek**.
- **"URL'yi geçici olarak kaldır"** sekmesini seçin.
- Tüm site için: **"Bu ön ekle başlayan tüm URL'leri kaldır"** → `https://btambalaj.netlify.app/` yazın.
  (Ön ek kuralı, www/www olmayan ve http/https varyasyonlarının tümünü kapsar; alt alan adlarını kapsamaz.)
- "Sonraki" → isteğin işlenmesi **bir güne kadar** sürebilir ve **kabul garantisi yoktur**.
- Süre: **yaklaşık 180 gün (6 ay)**. Bu süre bitince sayfa yeniden görünebilir.

**3. Kalıcı hâle getirme (asıl çözüm — bizim durumumuzda zaten uygulanıyor)**
Resmî belgeye göre kalıcı kaldırma için şunlardan biri gerekir:
- içeriği kaldırıp **404 / 410** döndürmek,
- erişimi engellemek (şifre),
- **`noindex` meta etiketi** (belge: "diğer yöntemlere göre daha az güvenlidir ama geçerlidir").
- ⚠️ **"Robots.txt dosyasını engelleme mekanizması olarak kullanmayın."** — resmî belgenin
  açık uyarısı. Bu yüzden `robots.txt`'te `Disallow: /` **kullanmıyoruz**; tarama serbest,
  indeksleme `noindex` meta + `X-Robots-Tag` ile kapatılıyor. (Tarayıcı engellenirse bot
  `noindex`'i okuyamaz ve sayfa "URL-only" olarak indekste kalır.)

Bizim durumumuz: `noindex` meta + `X-Robots-Tag: noindex` + `robots.txt: Allow` → **3. maddedeki
kalıcı yöntem zaten yayında olacak**. Yeni yayından sonra Google sayfayı yeniden taradığında
(genelde 1–4 hafta) indeksten düşer.

**4. Snippet temizleme (isteğe bağlı)**
Sayfa hâlâ dizinde ama açıklaması eskiyse: Kaldırma Aracı → **"Aramadaki snippet'i temizle"**.
İçerik değiştiğinde tek başına bu adım yeterli olabilir.

**5. Site haritaları**
`Ayarlar → Site haritaları` listesinde `sitemap.xml` varsa silin — bu sürümde üretilmiyor
(`YAYIN_ACIK=1` verilmedikçe).

**6. Doğrulama**
- Kaldırma Aracı → **Geçici Kaldırmalar** → durum **"Geçici olarak kaldırıldı"** olmalı.
- 1–2 hafta sonra `site:btambalaj.netlify.app` aramasında sonuç kalmamalı.
- `URL Denetimi` → "Dizinlenebilir mi?" = **Hayır: noindex algılandı**.

---

## 6. Onayınızı bekleyen 5 metin

Bunları uydurmadım; cevabınızla tek seferde açacağım:

1. **"Ödeme burada alınmaz; siparişiniz WhatsApp'ta onaylanır."** — kodda hazır, `hidden`. Onaylıyor musunuz?
2. **KARAR 1** — satış modeli: fiyatlı sepet mi, fiyatsız teklif listesi mi?
3. **KARAR 2** — minimum adet: 50 mi, baskısız kraft için 25 mi?
4. **KARAR 3** — "Aynı Gün Kargo" → "2 iş günü içinde kargoya verilir" olacak mı?
5. **KARAR 4** — 7 mi 9 ölçü; tam güncel liste?

---

## 7. Test özeti

| Denetim | Sonuç |
|---|---|
| `tests/sepet.mjs` | **28/28 geçti** |
| `tests/tutar-esitligi.mjs` | **3/3 sepet eşit** |
| `tests/parite.mjs` | ✅ parite tamam |
| `scripts/audit.mjs` (erişilebilirlik) | ✅ 10/10 — 0 küçük hedef, 0 adsız denetim, yatay taşma yok |
| `scripts/check-web.mjs` | ✅ 0 hata, 2 uyarı (beklenen) |
| Konsol hatası | ✅ 0 |

---

## 8. Dosya değişiklikleri

**Yeni:** `web/js/lib/sepet-hesap.js` (tek hesap noktası), `web/tests/sepet.mjs`, `web/tests/tutar-esitligi.mjs`, `bta-yayin.zip`
**Yeniden yazıldı:** `web/js/config/sepet.js` (kalıcılık, geri al, renk), `web/js/components/sepet.js` (satır, adet girdisi, sticky), `web/js/lib/mesaj.js` (kısa müşteri alanı, teklif modeli)
**Güncellendi:** `web/js/app.js`, `web/js/components/yapilandirici.js`, `web/js/components/toast.js` (eylem düğmesi), `web/js/components/cekmeceler.js`, `web/js/lib/guvenli-html.js` (girdi izinleri), `web/css/pages/fiyat-paneli.css`, `web/404.html`, `web/scripts/build-index.mjs`, `web/scripts/yayin-paketi.mjs`, `web/_referans/bta-fiyat-paneli-v33.html`
