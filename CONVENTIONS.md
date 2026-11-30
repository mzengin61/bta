# CONVENTIONS.md — Kod Stili, Git Akışı, PR

> Amaç: diff'ler okunur, review hızlı, geri alma kolay olsun.

---

## 1. Genel

- **TypeScript strict**, `any` yok (kaçınılmazsa `unknown` + daraltma). Non-null assertion yerine erken dönüş.
- Fonksiyonlar küçük ve tek amaçlı; 40 satırı geçen fonksiyon bölünür.
- Erken dönüş (`guard clause`) tercih edilir; derin `if` nesting > 3 yasak.
- Magic number yok → adlandırılmış sabit veya token.
- Yorumda "neden" yaz, "ne" yazma. Ölü kod ve commented-out blok bırakma.
- `console.log` commit'e girmez (`console.warn/error` gerekçeli olabilir).

## 2. İsimlendirme

| Öğe | Biçim | Örnek |
|---|---|---|
| Değişken/fonksiyon | `camelCase` | `formatPrice`, `isOpen` |
| Sabit | `SCREAMING_SNAKE_CASE` | `MAX_RETRIES` |
| Tip/arayüz/bileşen | `PascalCase` | `PriceTag`, `NavItem` |
| Boolean | `is/has/can/should` öneki | `hasError` |
| Event handler | `on<Event>` prop, `handle<Event>` impl | `onSubmit` / `handleSubmit` |
| CSS custom property | `--kebab-case` | `--color-accent` |
| Dosya | `kebab-case.ts` | `price-tag.ts` |

## 3. HTML

- Semantik elementler; `<div>`/`<span>` son çare. Kullanılan arazi: `header, nav, main, article, section, aside, footer, search, figure`.
- `id` global eşsiz ve anlamlı; `aria-labelledby` için kullanılacaksa stabil.
- Attribute sırası: `class` → `id` → diğer → `data-*` → `aria-*`.
- Görsel: `width`+`height`+`alt` zorunlu.
- Form: her input'un `label`'ı, `name`'i, doğru `type`'ı ve `autocomplete`'i.
- Attribute ile DOM'u çalıştır, JS'i son çare kullan (`popover`, `hidden`, `inert`, `open`, `loading`).

## 4. CSS

- `@layer reset, tokens, base, layout, components, utilities;` sırası dosyaların en üstünde bir kez tanımlanır.
- Seçici derinliği ≤ 2 (`.card .title` sınır). `#id` ile stil yok.
- Sınıf isimleri İngilizce, anlamsal, kısaltmasız (`btn` yerine `button`).
- Utility sınıfı istisna; `!important` yalnızca `utilities` katmanında ve gerekçeli.
- Responsive: media query yalnızca **sayfa düzeni** için; bileşen içi → `@container`.
- Modern CSS önceliklidir: `:is/:where/:has`, nesting, `clamp()`, `color-mix()`, `oklch()`, `aspect-ratio`, `gap`, `logical properties` (`margin-inline`, `padding-block`).
- `px` yalnızca 1px kenarlık ve hairline için; gerisi `rem`/`em`/`ch`.

## 5. JavaScript / TypeScript

- Modüller ESM; `import` sırası: node → paket → `@/` alias → göreli.
- DOM sorgusu en dar kapsamdan; `querySelector` sonucu null kontrolü zorunlu.
- Event delegasyonu tercih et; `{ passive: true }` gereken yerlerde (scroll/touch) ekle.
- `fetch`: `AbortController` + timeout + HTTP durum kontrolü + `response.ok`.
- Tarih/sayı biçimlendirme: `Intl.*`. Derin kopya: `structuredClone`. Rastgele id: `crypto.randomUUID()`.
- Kullanıcı verisini DOM'a basarken `textContent` / `setHTMLUnsafe` yerine sanitize; `innerHTML` yasak (bkz. `SECURITY.md`).
- Async hata yönetimi: her `await` zincirinin sahibi bir `try/catch` veya `.catch`.

## 6. Erişilebilirlik (kod seviyesi)

- Etkileşimli her şey gerçek `<button>`/`<a>`; `div`'e `onClick` yasak.
- `aria-*` yalnızca semantik HTML yetmediğinde.
- Durum değişimi `data-state` + `aria-expanded/aria-selected/aria-current`.

## 7. Git akışı

**Branch:** `feat/…`, `fix/…`, `docs/…`, `refactor/…`, `perf/…`, `chore/…` — `kebab-case`, konu ≤ 40 karakter.

**Commit:** Conventional Commits.

```
<type>(<scope>): <özet, emir kipi, ≤ 72 karakter>

Neden değişti? Ne değişti? (opsiyonel gövde)

Refs: #123
```

- `feat` → yeni kullanıcı davranışı; `fix` → hata düzeltmesi; `perf` → ölçülebilir hız; `docs`, `test`, `build`, `ci`, `refactor`.
- Breaking change: `feat!: …` + gövdede `BREAKING CHANGE:`.
- Commit atomik: bir commit geri alındığında site çalışır kalmalı.
- `main` korumalı; doğrudan push yok. Squash merge varsayılan.

**PR:**
1. Başlık = commit başlığı formatı.
2. Gövde: **Ne / Neden / Nasıl test edilir / Risk & geri alma / Ekran görüntüsü (UI ise)**.
3. ≤ 400 satır diff hedef; aşarsa böl.
4. CI yeşil + en az 1 review.
5. Reviewer: `AGENTS.md` §3 sert kuralları ve `DESIGN.md` §9 checklist'i kontrol eder.

## 8. Dosya/commit hijyeni

- `.gitignore`: `node_modules`, `dist`, `.env*` (`.env.example` hariç), `*.log`, `.DS_Store`, `coverage`, `.vite`.
- Büyük binary (> 500 KB) commit etme; CDN/asset pipeline kullan.
- Lockfile commit'li ve tek paket yöneticisi.

## 9. Definition of Done

- [ ] Kod + test + gerekli doküman güncel.
- [ ] `npm run check` yerelde yeşil (preflight + check:offline + lint + typecheck + test + build); bağımlılık yoksa `check:offline`.
- [ ] `npm run check:docs` uyarıları gerekçelendirildi; bayat bilgi bırakılmadı (`AGENTS.md` §7).
- [ ] Erişilebilirlik: klavye + kontrast + reduced-motion.
- [ ] Performans bütçesi aşılmadı (`PERFORMANCE.md`).
- [ ] Yeni bağımlılık/karar `DECISIONS.md`'de.
- [ ] `MEMORY.md` oturum notu + "Son güncelleme" tarihi güncel.
- [ ] Değişen bilgi tüm dokümanlarda tek doğru kaynaktan; kopya metin yok.
