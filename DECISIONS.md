# DECISIONS.md — Mimari Karar Kayıtları (ADR)

> Her kalıcı teknik karar buraya yazılır. Ajan yeni bir kütüphane/pattern seçmeden önce burayı okur, seçtikten sonra buraya ekler.
> Şablon: **Bağlam → Karar → Alternatifler → Sonuçlar → Durum**.

Durumlar: `Kabul` · `Denendi` · `Reddedildi` · `Yerini aldı (ADR-xxx)`

---

## ADR-001 — Framework-agnostic CSS, tasarım token'ları tek kaynak

- **Tarih:** 2026-11-30
- **Bağlam:** Bileşen kütüphanesi ve tasarım dili hızla büyüyecek; runtime CSS-in-JS maliyeti istenmiyor.
- **Karar:** Vanilla CSS + `@layer` + CSS custom property token'ları (`DESIGN.md` §2). Utility ihtiyacı doğarsa build-time Tailwind.
- **Alternatifler:** CSS-in-JS (runtime maliyeti, CSP `unsafe-inline` ihtiyacı), SCSS (derleme katmanı fazlalığı), Tailwind tek başına (token kaynağı belirsizleşir).
- **Sonuçlar:** Sıfır JS maliyeti, karanlık mod/`prefers-*` doğal destek. Dezavantaj: disiplin gerekir, class isimlendirmesi elle.
- **Durum:** Kabul

## ADR-002 — Modal/menü/tooltip için platform primitifleri

- **Tarih:** 2026-11-30
- **Bağlam:** Dialog/popover için 3P kütüphane varsayılan haline geliyor.
- **Karar:** `<dialog>` + `showModal()`, `popover`, `<details>`, `interestfor`/`commandfor` kullan; erişilebilirlik ve focus yönetimi platformdan gelir. Ağır gereksinim (karmaşık focus yönetimi, sanallaştırılmış liste) doğarsa değerlendir.
- **Alternatifler:** Radix/Headless UI (boyut + framework bağı), özel implementation (a11y riski).
- **Sonuçlar:** Daha az kod, daha iyi a11y. Dezavantaj: en eski tarayıcılar için fallback gerekebilir (Baseline durumuna bak).
- **Durum:** Kabul

## ADR-003 — İçerik ağırlıklı site için Astro, ürün/uygulama için Next.js

- **Tarih:** 2026-11-30
- **Bağlam:** Site türü henüz netleşmedi; SEO ve LCP kritik.
- **Karar:** Varsayılan Astro (zero-JS by default, islands). Auth/kişiselleştirme/karmaşık state gerekirse Next.js App Router.
- **Alternatifler:** Saf Vite SPA (SEO zayıf), Remix, Nuxt.
- **Sonuçlar:** Statik çıktı + CDN. Karar netleşince bu ADR güncellenir.
- **Durum:** Kabul (koşullu)

## ADR-004 — Çerezsiz, privacy-first analytics

- **Tarih:** 2026-11-30
- **Bağlam:** KVKK/GDPR uyumu ve onay banner'ı yükünü azaltmak.
- **Karar:** Çerez kullanmayan, IP anonimleştiren analitik (örn. self-host Plausible/Umami) + `PerformanceObserver` ile CWV.
- **Alternatifler:** GA4 (onay + veri işleyen yükü), hiç analitik yok (karar körlüğü).
- **Sonuçlar:** Onay banner'ı gerekmez (zorunlu çerez yok). Dezavantaj: bazı attribution raporları sınırlı.
- **Durum:** Kabul

## ADR-005 — Görsel pipeline: AVIF birincil, WebP/JPEG fallback

- **Tarih:** 2026-11-30
- **Bağlam:** Mobil trafik ağırlıklı; LCP ≤ 2.0 s hedefi.
- **Karar:** `<picture>` ile AVIF → WebP → JPEG; build'de `sharp` ile otomatik üretim; `width`/`height` zorunlu.
- **Alternatifler:** Tek format WebP (boyut avantajı kaybı), görsel CDN (maliyet/bağımlılık).
- **Sonuçlar:** En küçük boyut, geniş destek. Dezavantaj: build süresi ve depolama.
- **Durum:** Kabul

## ADR-006 — Bağımlılık ekleme eşiği

- **Tarih:** 2026-11-30
- **Bağlam:** "Küçük bir iş için koca paket" eğilimi var.
- **Karar:** `STACK.md` §4'teki 4 soru cevaplanmadan paket eklenmez. ≤ 15 KB gzip ideal; > 50 KB gerekçe + bu dosyaya ADR.
- **Durum:** Kabul

---

## Yeni ADR şablonu

```md
## ADR-00X — <kısa başlık>

- **Tarih:** YYYY-MM-DD
- **Bağlam:** Hangi problem, hangi kısıtlar?
- **Karar:** Ne yapıyoruz?
- **Alternatifler:** Düşünülen ve neden elenmedi/elendi.
- **Sonuçlar:** Artılar, eksiler, geri alma yolu.
- **Durum:** Kabul | Denendi | Reddedildi
```
