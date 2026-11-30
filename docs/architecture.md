# docs/architecture.md — Mimari ve Veri Akışı

> Yeni klasör/modül eklemeden önce bu dosyayı güncelle. Diyagramlar ASCII; araç bağımlılığı yok.

---

## 1. Katmanlar

```
┌──────────────────────────────────────────────┐
│ routes / pages      veri getirme, meta, SEO  │  framework'e bağımlı
├──────────────────────────────────────────────┤
│ components          DOM + erişilebilirlik    │  framework-agnostic
├──────────────────────────────────────────────┤
│ lib                 saf mantık (format, http)│  DOM bilmez, test edilebilir
├──────────────────────────────────────────────┤
│ data / content      statik JSON, MD, i18n    │  build-time
└──────────────────────────────────────────────┘
```

**Bağımlılık yönü tek: yukarıdan aşağı.** `lib` içine DOM importu girmez → birim test hızlı ve güvenilir.

## 2. Veri akışı (statik site)

```
content/*.md  ──build──▶  HTML + CSS + JS  ──CDN──▶  tarayıcı
                                   │
                            islands (opsiyonel JS)
```
- İçerik build-time'da HTML'e dönüşür → LCP iyi, JS az (bkz. `PERFORMANCE.md`).
- Etkileşim gereken yerlerde ada (island) hidrasyonu: yalnızca `dialog`, form, arama gibi parçalar.

## 3. Route haritası (örnek)

| Route | Amaç | Render |
|---|---|---|
| `/` | ana sayfa, hero, değer önerisi | statik |
| `/hizmetler/` | liste | statik |
| `/hizmetler/[slug]/` | detay | statik (build'de üretim) |
| `/blog/` , `/blog/[slug]/` | içerik | statik |
| `/iletisim/` | form | statik + `fetch` ile gönderim |
| `/arama/` | istemci tarafı arama | `noindex` |
| `/kvkk/`, `/gizlilik/` | yasal | statik |

Yeni route: `SEO.md` §10 kontrol listesi + sitemap girişi + iç bağlantı.

## 4. Bileşen sözleşmesi

Her bileşen:
- `props`/parametre açık tipli; yan etki yok.
- Stili kendi dosyasında `@layer components`.
- Durumları: default, hover, focus-visible, active, disabled, loading, empty, error.
- Testi komşu dosyada (`<Name>.test.ts`), rol/label tabanlı sorgularla.
- Dışa bağımlılığı enjekte edilebilir (fetch, clock) → test edilebilirlik.

## 5. State yönetimi

- Varsayılan: **URL state** (query param, hash) + DOM state (attribute: `data-state`, `hidden`, `open`).
- Paylaşılan istemci state'i gerekiyorsa: küçük bir store (≤ 100 satır) veya framework'ün sunucusu. Global state kütüphanesi eklemek ADR gerektirir (`DECISIONS.md`).
- Kalıcılık: `localStorage` yalnızca tercihler (tema, dil); hassas veri yok (`SECURITY.md`).

## 6. Hata ve boş durum stratejisi

- Ağ hatası: kullanıcıya kısa mesaj + "Tekrar dene" + otomatik 1 retry (backoff).
- 404: gerçek 404 status + faydalı bağlantılar.
- Boş liste: neden boş + CTA.
- Beklenmeyen hata: sınır (error boundary) + privacy-safe log.

## 7. Performans/mimari kararları

- Kritik CSS inline; gerisi route bazlı.
- Görseller build'de dönüştürülür (AVIF/WebP) — `DECISIONS.md` ADR-005.
- 3P script sayısı ≤ 1 ve `defer`.
- Analitik: çerezsiz, `sendBeacon`.

## 8. Genişleme yolları

| İhtiyaç | Öneri | ADR |
|---|---|---|
| CMS | Headless (Sanity/Contentful/Directus) veya MD + git | gerekir |
| Auth | Platform (Auth.js/Clerk) — kendi auth yazma | gerekir |
| Arama | Build-time indeks (Pagefind) → sonra harici servis | gerekir |
| Çok dil | `/tr`, `/en` subdirectory + hreflang | gerekir |
| E-ticaret | Statik katalog + harici sepet/ödeme sağlayıcı | gerekir |
