# SEO.md — Teknik SEO, Meta, Yapısal Veri, i18n

> Kural: arama motoru ve sosyal önizleme için gereken her şey **sunucuda/HTML'de** olsun; JS'e bırakılmasın.

---

## 1. Sayfa iskeleti

```html
<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sayfa başlığı — Marka (≤ 60 karakter)</title>
  <meta name="description" content="150–160 karakter, sayfaya özgü, CTA içeren.">
  <link rel="canonical" href="https://example.com/yol/">
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#121212" media="(prefers-color-scheme: dark)">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <!-- OG / Twitter -->
  <meta property="og:type" content="website">
  <meta property="og:title" content="…">
  <meta property="og:description" content="…">
  <meta property="og:url" content="https://example.com/yol/">
  <meta property="og:image" content="https://example.com/og/yol.png"><!-- 1200×630 -->
  <meta property="og:locale" content="tr_TR">
  <meta name="twitter:card" content="summary_large_image">
</head>
```

Kurallar: `title` ve `description` **her route'ta benzersiz**; `canonical` mutlak URL ve tek; `og:image` metin okunur şekilde (güvenli alan: kenardan 60 px).

## 2. Başlık hiyerarşisi ve içerik

- Tek `h1`, sayfa konusunu içerir; `h2/h3` atlamadan.
- Anahtar kelimeyi doğal kullan; keyword stuffing yok.
- İç bağlantılar açıklayıcı anchor metniyle ("tıklayın" değil).
- Her sayfada amaç, kitle, ana eylem net (search intent).

## 3. URL, yönlendirme, durum kodları

- Küçük harf, tire ayraç, Türkçe karakter yok (`/fiyatlandirma/`), trailing slash politikası tutarlı.
- Kaldırılan URL → **301** (kalıcı) tek adımda; zincir yok.
- 404 gerçekten 404 döner; SPA'da soft-404 yasak (server-side status).
- `?utm` gibi parametreler `canonical` ile temizlenir.

## 4. robots.txt ve sitemap

```
# public/robots.txt
User-agent: *
Allow: /
Disallow: /arama/
Disallow: /hesap/
Sitemap: https://example.com/sitemap.xml
```
- `sitemap.xml` build'de otomatik üretilir (son `lastmod`, gerçek URL'ler, ≤ 50k URL).
- Staging/preview ortamları `X-Robots-Tag: noindex` + `robots.txt Disallow: /`.
- `noindex` sayfalar sitemap'e konmaz.

## 5. Yapısal veri (JSON-LD)

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Marka",
  "url": "https://example.com/",
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://example.com/arama?q={search_term_string}",
    "query-input": "required name=search_term_string"
  }
}
</script>
```
Yaygın tipler: `Organization`, `WebSite`, `BreadcrumbList`, `Article`/`BlogPosting`, `Product`+`Offer`, `FAQPage`, `LocalBusiness`, `Event`. Kural: **görünen içerikle tutarlı** olmalı (işaretleme, sayfada olmayan bilgiyi iddia etmez). Test: Rich Results Test.

## 6. Görsel ve video SEO

- Dosya adı anlamlı (`kirmizi-kadin-elbise.avif`), `alt` metni açıklayıcı.
- `og:image` 1200×630, ≤ 300 KB, mutlak URL.
- Video: `VideoObject` + transkript + poster.

## 7. i18n / çok dillilik

- Her dil ayrı URL: `/tr/…`, `/en/…` (subdirectory varsayılan; subdomain de olur).
- Karşılıklı `hreflang` seti + `x-default`:
```html
<link rel="alternate" hreflang="tr" href="https://example.com/tr/sayfa/">
<link rel="alternate" hreflang="en" href="https://example.com/en/page/">
<link rel="alternate" hreflang="x-default" href="https://example.com/en/page/">
```
- Dil değiştirici kullanıcıyı aynı içeriğe götürür; otomatik dil yönlendirmesi yapılmaz (öneri banner'ı).
- Tarih/sayı/para birimi `Intl` ile locale'e göre.

## 8. Performans × SEO

Core Web Vitals sıralamayı etkiler → `PERFORMANCE.md` bütçeleri SEO kuralıdır. Özellikle: LCP elemanı HTML'de, CLS ≤ 0.05, mobilde tam içerik (hidden-by-default içerik indekslenmez).

## 9. Analytics ve gizlilik

- Çerezsiz, KVKK/GDPR uyumlu analitik varsayılan; çerez gerekiyorsa onay öncesi yüklenmez.
- Arama konsolu: Google Search Console + Bing Webmaster Tools doğrulanır; sitemap gönderilir.

## 10. Kontrol listesi (yeni sayfa)

- [ ] Benzersiz `title` + `description` + `canonical`.
- [ ] Tek `h1`, düzgün hiyerarşi.
- [ ] OG/Twitter etiketleri + 1200×630 görsel.
- [ ] JSON-LD (uygunsa) ve doğrulandı.
- [ ] Sitemap'e eklendi, robots engellemiyor.
- [ ] İç bağlantı en az 1 (orphan sayfa yok).
- [ ] Mobilde tam içerik, LCP/CLS bütçede.
