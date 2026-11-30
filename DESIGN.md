# DESIGN.md — Tasarım Sistemi ve UI Rehberi

> Hem tasarımcı hem ajan için. Kural: **UI kararları buradan türetilir**, sayfa sayfa uydurulmaz.
> Kodlarken bu dosyayı + `skills/modern-web-guidance` ilgili guide'larını birlikte kullan.

---

## 1. Tasarım ilkeleri

1. **İçerik önce.** Dekorasyon içeriği geciktirmez; LCP elemanı her zaman görünür bir metin/görseldir.
2. **Sakin ve okunur.** Varsayılan: bol boşluk, tek vurgu rengi, 2 yazı tipi ailesi, 4 gölge maksimum.
3. **Sistemden ödünç al.** `prefers-color-scheme`, `prefers-reduced-motion`, sistem font yığını, `color-scheme`.
4. **Doğal affordance.** Tıklanabilir her şey `<button>`/`<a>`; imleç/kontrast/focus görünür.
5. **Hareket anlam taşır.** 120–300 ms; süsleme değil, yön ve nedensellik göstergesi.
6. **Küçük yüzey, büyük tipografi.** 16 px taban, satır uzunluğu 55–75 karakter.

---

## 2. Tasarım token'ları (tek kaynak)

Token'lar CSS custom property olarak `:root`'ta tanımlanır. Bileşenlerde **hard-coded renk/px yok**.

```css
:root {
  color-scheme: light dark;

  /* Renk — OKLCH (algısal olarak eşit aralıklı, geniş gam) */
  --color-bg:        oklch(99% 0.003 250);
  --color-surface:   oklch(97% 0.006 250);
  --color-border:    oklch(88% 0.010 250);   /* dekoratif ayraç: 3:1 hedefi YOK */
  --color-border-strong: oklch(61% 0.012 250); /* input/buton sınırı: ≥3:1 */
  --color-text:      oklch(22% 0.015 250);
  --color-text-muted:oklch(48% 0.015 250);
  --color-accent:    oklch(56% 0.17 255);    /* link + buton zemini: beyaz metinle ≥4.5 */
  --color-accent-fg: oklch(99% 0 0);
  --color-danger:    oklch(58% 0.19 25);
  --color-success:   oklch(53% 0.14 150);

  /* Boşluk — 4px tabanlı ölçek */
  --space-1: .25rem;  --space-2: .5rem;  --space-3: .75rem;
  --space-4: 1rem;    --space-6: 1.5rem; --space-8: 2rem;
  --space-12: 3rem;   --space-16: 4rem;  --space-24: 6rem;

  /* Tipografi — akışkan */
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  --fs-xs: .8125rem; --fs-sm: .9375rem; --fs-base: 1rem;
  --fs-lg: clamp(1.125rem, 1rem + .5vw, 1.25rem);
  --fs-xl: clamp(1.375rem, 1.15rem + 1vw, 1.75rem);
  --fs-2xl: clamp(1.75rem, 1.4rem + 1.6vw, 2.5rem);
  --fs-3xl: clamp(2.25rem, 1.6rem + 3vw, 3.5rem);
  --lh-tight: 1.15; --lh-snug: 1.35; --lh-base: 1.6;

  /* Yarıçap, gölge, motion */
  --radius-sm: .375rem; --radius-md: .75rem; --radius-lg: 1.25rem; --radius-full: 999px;
  --shadow-1: 0 1px 2px oklch(0% 0 0 / .06);
  --shadow-2: 0 4px 12px oklch(0% 0 0 / .08);
  --shadow-3: 0 12px 32px oklch(0% 0 0 / .12);
  --ease-out: cubic-bezier(.22, 1, .36, 1);
  --dur-fast: 120ms; --dur-base: 200ms; --dur-slow: 320ms;

  /* Layout */
  --measure: 68ch;
  --gutter: clamp(1rem, 4vw, 2.5rem);
  --container: 72rem;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: oklch(18% 0.012 250);
    --color-surface: oklch(23% 0.014 250);
    --color-border: oklch(32% 0.014 250);        /* dekoratif ayraç */
    --color-border-strong: oklch(52% 0.014 250); /* input/buton sınırı: ≥3:1 */
    --color-text: oklch(94% 0.006 250);
    --color-text-muted: oklch(72% 0.010 250);
    --color-accent: oklch(72% 0.15 255);
    --color-accent-fg: oklch(18% 0.012 250);
  }
}
```

Kurallar:
- Renk **yalnızca** `oklch()` / `color-mix()` ile türetilir. Metin kontrastı **≥ 4.5:1** (normal), **≥ 3:1** (≥ 24px veya ≥ 18.66px bold).
- `prefers-contrast: more` için `@media` bloğunda kenarlıkları güçlendir.
- Karanlık mod **otomatik**; kullanıcı seçimi varsa `localStorage` + `color-scheme` ve `data-theme` ile, FOUC olmadan (`<head>`'de inline script ≤ 15 satır).
- Token değişirse `DECISIONS.md`'ye not + görsel regresyon kontrolü.

---

## 3. Tipografi

- Ölçek yukarıdaki `--fs-*` değişkenleriyle. **Minimum gövde 16 px**; asla `px` ile sabitlenmiş metin.
- Başlık `text-wrap: balance`, paragraf `text-wrap: pretty`; satır uzunluğu `max-inline-size: var(--measure)`.
- Font yükleme: sistem fontu varsayılan; özel font zorunluysa `woff2` + `font-display: swap` + `size-adjust` ile CLS önleme (bkz. `PERFORMANCE.md`).
- Kod blokları `--font-mono`, `font-variant-ligatures: none`.
- Başlık hiyerarşisi atlanmaz (`h1 → h2 → h3`), sayfada tek `h1`.

---

## 4. Layout

- Sayfa: `main` içinde `--container` genişlik + `--gutter` padding. Grid: `grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr))`.
- **Bileşen içi kırılmalar için media query değil container query** (`container-type: inline-size` + `@container`).
- Dikey ritim: `--space-*` ölçeği; `margin-collapse` yerine `gap`.
- Yapışkan header: `position: sticky` + `backdrop-filter` (fallback: opak arka plan) + `scroll-padding-top` (anchor kayması için).
- Z-index ölçeği `@layer` ile: `--z-base:0, --z-sticky:10, --z-overlay:20, --z-modal:30, --z-toast:40`. Rastgele `z-index: 9999` yok.

---

## 5. Bileşen kalıpları (platform-first)

| İhtiyaç | Kullan | Kullanma |
|---|---|---|
| Modal | `<dialog>` + `showModal()` + `::backdrop` | elle overlay + focus trap |
| Menü/tooltip | `popover` (+ `interestfor` destekli tarayıcıda) | custom `mousedown` dinleyici |
| Açılır bölüm (FAQ) | `<details>/<summary>` | JS accordion |
| Sekmeler | `role="tablist"` + ok tuşları, ya da basit anchor + `:target` | — |
| Otomatik tamamlama | `<datalist>` veya `appearance: base-select` | 3P select kütüphanesi |
| Bildirim | `popover` + `role="status"` (`aria-live="polite"`) | alert() |
| Form doğrulama | `required`, `pattern`, `:user-invalid`, `setCustomValidity` | elle regex + kırmızı span |
| Yükleniyor | `aria-busy`, skeleton + `content-visibility` | tam ekran spinner |
| Sayfa geçişi | `@view-transition { navigation: auto }` | JS router animasyonu |
| Kaydırma efekti | `animation-timeline: view()` | scroll event listener |

**Bileşen teslim kuralı:** her etkileşimli bileşen şunlarla gelir: default/hover/focus-visible/active/disabled, klavye davranışı, reduced-motion hali, karanlık mod hali.

---

## 6. Motion

- Süre: mikro etkileşim 120 ms, geçiş 200 ms, sayfa/overlay 320 ms. `--ease-out` varsayılan.
- Sadece `transform` ve `opacity` animasyonla (compositor). `width/height/top/left` animasyonu yasak (gerekirse `interpolate-size` + FLIP).
- Top-layer eleman giriş/çıkışı: `@starting-style` + `transition-behavior: allow-discrete`.
- **Zorunlu:**
```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
}
```
- Parallax/otomatik oynayan video: `prefers-reduced-motion` ve `@media (prefers-reduced-data: reduce)` ile kapat.

---

## 7. Görsel ve ikon

- İkonlar **inline SVG** (currentColor) veya SVG sprite; ikon fontu yok.
- Dekoratif görseller `alt=""` + `aria-hidden`; anlamlı görsellerde kısa, bağlamsal `alt`.
- Fotoğraf: AVIF → WebP → JPEG fallback `<picture>`, `width`/`height` zorunlu, `loading="lazy"` (LCP görseli **hariç**), `decoding="async"`.
- İllüstrasyon/desen: CSS gradient veya SVG; raster yerine vektör.

---

## 8. Boş / hata / yükleniyor durumları

Her veri yüzeyi için 4 durum tasarlanır: **empty, loading, error, partial**. Boş durumda eylem önerisi (CTA) olur; hata mesajı ne oldu + ne yapmalı formatında, teknik jargon yok.

---

## 9. UI kontrol listesi (PR öncesi)

- [ ] Tüm renkler token'dan; hard-coded hex yok.
- [ ] Kontrast ≥ 4.5:1 (DevTools ile ölçüldü).
- [ ] Klavye: Tab sırası mantıklı, focus halkası görünür, Esc kapatır.
- [ ] `prefers-reduced-motion` ve karanlık mod test edildi.
- [ ] 320 px ve 1440 px'te taşma/kırılma yok; metin %200 zoom'da okunur.
- [ ] Dokunma hedefleri ≥ 24×24 px (tercihen 44×44).
- [ ] Form alanlarında görünür `<label>`, `autocomplete`, doğru `type`/`inputmode`.
