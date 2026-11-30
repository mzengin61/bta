# docs/content-guide.md — İçerik ve Metin Rehberi

> Ajanın yazdığı her metin bu kurallara uyar. Amaç: net, kısa, satış diliyle boğulmamış, erişilebilir Türkçe.

---

## 1. Ton

- **Sen dili**, sade, aktif cümle. "Yapılabilmektedir" değil "yapabilirsin".
- Jargonu ilk geçtiği yerde tek cümleyle açıkla.
- Abartılı sıfat yok ("devrim niteliğinde", "dünyanın en iyi"). Somut fayda yaz.
- Sayıyla konuş: "3 adımda", "2 dakikada", "12 şablon".

## 2. Yapı

| Öğe | Kural |
|---|---|
| `title` | ≤ 60 karakter, sayfaya özgü, marka adı sonda (`— Marka`) |
| `description` | 150–160 karakter, fayda + eylem |
| H1 | Tek, sayfanın vaadini içerir, ≤ 12 kelime |
| H2/H3 | Taranabilir; soru formu iyi çalışır |
| Paragraf | ≤ 4 satır, tek fikir |
| Liste | 3–7 madde; paralel dilbilgisi |
| CTA | Eylem fiili + sonuç ("Teklif al", "Ücretsiz dene") |

## 3. Mikro kopya

| Yer | Kötü | İyi |
|---|---|---|
| Buton | Tamam | Kaydet |
| Hata | Hata oluştu | E-posta adresinde "@" eksik. Düzeltip tekrar dene. |
| Boş durum | Veri yok | Henüz proje eklemedin. İlk projeni oluştur. |
| Yükleme | Yükleniyor… | Projeler getiriliyor… |
| Onay | Emin misiniz? | "Rapor" kalıcı olarak silinecek. Sil / Vazgeç |
| Form alanı | Adınız* | Ad Soyad |

Kurallar:
- Hata mesajı: **ne oldu + nasıl düzeltilir**, suçlayıcı dil yok.
- Yıkıcı işlemde buton metni eylemi tekrar eder ("Sil"), "Evet" değil.
- Zamir ve büyük harf: cümle düzeni kullan, her kelimeyi büyütme (İngilizce Title Case taklidi yok).
- Ünlem işareti en fazla sayfada 1.

## 4. Erişilebilir metin

- Bağlantı metni kendi başına anlamlı: "Fiyatlandırma sayfasına git" (❌ "buraya tıkla").
- Görsel `alt`: ne görünüyor + neden önemli; "resim", "görsel" ile başlama.
- İkon-only butonun `aria-label`'ı eylem odaklı ("Menüyü aç").
- Kısaltmalar ilk geçişte açılır (`KVD` → "Kişisel Verilerin Korunması").
- Tarih/sayı: `Intl.DateTimeFormat('tr-TR')` → "30 Kasım 2026"; ISO sadece makine okunur yerde.

## 5. SEO ile kesişim

- Anahtar kelime H1, ilk paragraf ve bir H2'de doğal geçer; tekrar doldurma yok.
- İç bağlantı: her yeni sayfa en az 1 mevcut sayfadan bağlantı alır (orphan yok).
- Liste/karşılaştırma içerikleri tablo ile desteklenir (featured snippet şansı).

## 6. Yasal ve gizlilik metinleri

- KVKK aydınlatma, gizlilik politikası, çerez politikası ayrı sayfalar; footer'da bağlantı.
- Form yanında kısa aydınlatma + politika linki ("Gönder" butonu onay sayılmaz, kutucuk gerekir).
- Fiyat/taahhüt içeren metinlerde çıkış koşulları belirtilir.

## 7. Yerelleştirme notları

- Metinler koddan ayrı (`data/` veya i18n dosyaları); string birleştirme ile cümle kurma (İngilizce "1 item / 2 items" kalıbı Türkçe'de çalışmaz → `Intl.PluralRules` veya tam cümle anahtarı).
- Metin uzunluğu değişebilir: buton/kart tasarımında %30 uzama payı bırak.

## 8. Kontrol listesi

- [ ] Başlık ≤ 60, description 150–160.
- [ ] Tek H1, hiyerarşi doğru.
- [ ] Her butonda eylem fiili; "Tamam" yok.
- [ ] Hata mesajları çözüm içeriyor.
- [ ] Alt metinleri ve link metinleri bağlamsız anlaşılır.
- [ ] Yasal bağlantılar mevcut.
