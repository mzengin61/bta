# PERFORMANCE.md — Core Web Vitals ve Bütçe

> Performans bir tesadüf değil, bütçedir. Bütçe aşılırsa PR merge edilmez.

---

## 1. Hedefler (75. persentil, mobil)

| Metrik | Hedef | "İyi" sınırı |
|---|---|---|
| LCP | **≤ 2.0 s** | 2.5 s |
| INP | **≤ 150 ms** | 200 ms |
| CLS | **≤ 0.05** | 0.1 |
| TTFB | ≤ 0.6 s | 0.8 s |
| FCP | ≤ 1.5 s | 1.8 s |
| Sayfa ağırlığı (JS, gzip) | ≤ 170 KB | 250 KB |
| Sayfa ağırlığı (toplam, ilk görünüm) | ≤ 800 KB | 1.2 MB |

## 2. Bütçe tablosu (sayfa başına)

| Kaynak | Bütçe |
|---|---|
| HTML | ≤ 30 KB (gzip) |
| CSS (kritik) | ≤ 25 KB (gzip) |
| JS (ilk yükleme) | ≤ 170 KB (gzip) |
| Font | ≤ 2 dosya, ≤ 90 KB toplam (woff2) |
| Görsel (LCP) | ≤ 150 KB |
| 3P script | ≤ 1 adet, ≤ 50 KB, `defer`/`async` |

> Bütçe, `scripts/perf-budget.mjs` içindeki `BUDGET_KB` sabitidir ve bu tabloyla senkron tutulur. Denetim: `npm run build && npm run perf:budget` (gzip ölçümü, bağımlılıksız). Aşım → PR bloklanır.

## 3. LCP

1. LCP elemanı **statik HTML'de** olmalı (client JS ile render edilmesin).
2. Hero görseli: `fetchpriority="high"`, `loading="eager"`, `preload` (gerekirse `imagesrcset` ile), AVIF/WebP, doğru `sizes`.
3. CSS'te hero için `content-visibility: auto` **kullanma** (LCP'yi geciktirebilir).
4. Kritik CSS inline (≤ 14 KB), gerisi `media`/preload ile.
5. Font: `font-display: swap` + `size-adjust`/`ascent-override` ile CLS önle; kritik font `<link rel="preload" as="font" crossorigin>`.

## 4. INP

- Uzun görev (> 50 ms) yok: ağır işi `requestIdleCallback`, `scheduler.postTask` veya Web Worker'a taşı.
- Event handler'lar hafif: handler içinde layout okuma + yazma karıştırma (layout thrashing).
- `input`, `scroll` gibi yüksek frekanslı olaylarda debounce/throttle + `{ passive: true }`.
- Yükleme sırasında etkileşimi bloke etme: hidrasyon/JS init'i `defer` + progressive enhancement.
- Ağır liste render'ında `content-visibility: auto` + `contain-intrinsic-size`.

## 5. CLS

- Tüm `img`/`video`/`iframe`'de `width`+`height` veya `aspect-ratio`.
- Reklam/embed/banner alanları için `min-height` rezervasyonu.
- Font değişiminde metrik uyumu (`size-adjust`, `fallback` yığını).
- Üstte geç eklenen uyarı/çerez banner'ı: `position: fixed` veya `sticky` (akışı kaydırmasın).
- Animasyon `transform/opacity` ile; layout değiştiren animasyon yok.

## 6. Görseller

```html
<picture>
  <source srcset="hero.avif 800w, hero@2x.avif 1600w" sizes="(min-width: 60rem) 60rem, 100vw" type="image/avif">
  <source srcset="hero.webp 800w, hero@2x.webp 1600w" sizes="(min-width: 60rem) 60rem, 100vw" type="image/webp">
  <img src="hero.jpg" width="1600" height="900" alt="…" fetchpriority="high" decoding="async">
</picture>
```
- Görünüm dışı: `loading="lazy"` + `decoding="async"`.
- `srcset`/`sizes` olmadan büyük görsel yasak (mobilde 4× indirme).
- SVG tercih: ikon, logo, illüstrasyon.

## 7. Fontlar

- Sistem fontu varsayılan. Özel font yalnızca marka kimliği için, maks. 2 aile / 3 kalınlık.
- `font-display: swap`, subset (`unicode-range`), `woff2` only, self-host.
- `@font-face` içinde `size-adjust`, `ascent-override`, `descent-override` ile fallback eşle.

## 8. JavaScript

- Route/komponent bazlı code splitting; ilk yüklemede kullanılmayan kod `import()`.
- Tree-shaking dostu import (`import { x } from 'lib'` yerine `lib/x`).
- Framework: SSR/SSG varsayılan; client-only bileşenleri `client:visible`/`lazy` ile.
- Polyfill yalnızca gerekiyorsa, `module/nomodule` yerine feature-detect + dynamic import.
- `Intl`/i18n verisi büyükse (`Intl.DisplayNames` vb.) lazy yükle.

## 9. Ağ

- HTTP/2+ (CDN varsayılanı), `Cache-Control: public, max-age=31536000, immutable` hash'li asset'ler.
- HTML: `no-cache` veya kısa `s-maxage` + `stale-while-revalidate`.
- Preconnect yalnızca kritik 1–2 origin için; `dns-prefetch` gerisi.
- Sıkıştırma: Brotli. Resim CDN'i varsa otomatik format dönüşümü.

## 10. Ölçüm

- **Lab:** Lighthouse CI (`performance ≥ 95`, LCP ≤ 2.0 s) her PR'da.
- **Field:** `PerformanceObserver` ile LCP/INP/CLS topla, `navigator.sendBeacon` ile gönder (çerezsiz).
- **Regresyon:** `npm run perf:budget` CI'da `build` sonrası çalışır; aşım PR'ı bloklar. Bütçe tablosu değişirse `BUDGET_KB` da aynı commit'te güncellenir.

```js
new PerformanceObserver((list) => {
  for (const e of list.getEntries()) report('lcp', e.startTime);
}).observe({ type: 'largest-contentful-paint', buffered: true });
```

## 11. PR kontrol listesi

- [ ] Yeni görselde `width/height` + modern format + `lazy` (LCP hariç).
- [ ] Yeni JS paketi bütçeye sığıyor.
- [ ] Yeni font eklenmedi ya da subset'lendi.
- [ ] Layout shift yaratan geç ekleme yok.
- [ ] Lighthouse skoru düşmedi.
