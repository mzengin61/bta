# STACK.md — Teknoloji, Klasör Yapısı ve Komutlar

> Varsayılan yığın **framework-agnostic** yazılmıştır; proje Vite/Next/Astro seçtiğinde yalnızca §2 ve §3 güncellenir.

---

## 1. Varsayılan yığın (değiştirmeden önce `DECISIONS.md`'ye ADR)

| Katman | Seçim | Gerekçe |
|---|---|---|
| Dil | TypeScript (strict) | Hata erken, refactor güvenli |
| Build/dev | Vite | Hızlı HMR, küçük çıktı; framework yoksa tercih |
| Framework (opsiyonel) | Astro (içerik ağırlıklı) / Next.js (app-router, SSR ihtiyacı) | İçerik sitesi → Astro, dinamik ürün → Next |
| Stil | Vanilla CSS + cascade layers + token'lar | Sıfır runtime; utility ihtiyacı varsa Tailwind (build-time) |
| Test | Vitest (birim) + Playwright (E2E) | Hızlı + gerçek tarayıcı |
| Lint/format | ESLint (flat config) + Prettier | Tek komutta `check` |
| Paket yöneticisi | npm (lockfile commit'li; **henüz üretilmedi** — `npm install` sonrası oluşur) | Ekip varsayılanı |
| Deploy | Statik CDN (Cloudflare Pages / Netlify) | Maliyet, ölçek, cache kontrolü |
| Analytics | Privacy-first (çerezsiz) | KVKK/GDPR kolaylığı |

**Kaçınılanlar:** jQuery, Bootstrap, moment.js, lodash (tam), ikon fontları, CSS-in-JS runtime, ağır carousel/slider kütüphaneleri. Yerine platform API'leri (`Intl`, `dialog`, `popover`, View Transitions, `container queries`) ve `MOST_MODERN` desenler.

---

## 2. Klasör yapısı

```
.
├─ AGENTS.md                  # ajan giriş noktası
├─ MEMORY.md                  # ajan hafızası
├─ DESIGN.md  STACK.md  CONVENTIONS.md  ACCESSIBILITY.md
├─ PERFORMANCE.md  SEO.md  SECURITY.md  TESTING.md  DECISIONS.md  CHANGELOG.md
├─ docs/
│  ├─ skills.md               # skills nasıl kullanılır
│  ├─ architecture.md         # katmanlar, veri akışı, route haritası
│  ├─ content-guide.md        # metin tonu, başlık kuralları
│  ├─ runbook.md             # deploy/rollback/olay müdahalesi
│  └─ memory-archive.md
├─ skills/
│  ├─ modern-web-guidance/    # GoogleChrome skill (SKILL.md + guides/ + GUIDE-INDEX.md)
│  └─ chrome-extensions/      # Manifest V3 skill
├─ scripts/
│  └─ build-guide-index.mjs
├─ public/                    # dokunulmadan servis edilen dosyalar (favicon, og, robots.txt)
├─ src/
│  ├─ index.html  (veya app/  routes/)
│  ├─ styles/    tokens.css  base.css  layout.css  components/
│  ├─ components/  <name>/<Name>.ts + <Name>.css (+ <Name>.test.ts)
│  ├─ layouts/
│  ├─ lib/        (framework-agnostic yardımcılar: format, fetch, storage)
│  ├─ data/       (statik içerik/JSON/MD)
│  └─ assets/     (işlenmiş görseller, fontlar)
├─ tests/e2e/
└─ .env.example
```

Kurallar:
- Bir bileşen = bir klasör; stil ve test komşu. Global CSS'e yalnızca token/reset.
- `lib/` framework bilmez; `components/` DOM bilir; `routes/` veri getirir.
- Yeni klasör eklemek `docs/architecture.md` güncellemesi gerektirir.

---

## 3. Naming

- Dosya: `kebab-case.ts`, bileşen: `PascalCase` export, CSS: bileşen dosyası içinde `@layer components`.
- CSS class: `block__element--modifier` **veya** tek sınıf + `:where()`; BEM zorunlu değil ama tutarlı ol.
- Data attribute ile state: `data-state="open|closed"`, `data-variant="primary"`.

---

## 4. Bağımlılık politikası

Yeni paket eklemeden önce 4 soru:
1. Platform API'si var mı? (→ varsa kütüphane yok)
2. Gzip boyutu ve transitive bağımlılık sayısı ne? (≤ 15 KB ideal, > 50 KB gerekçe ister)
3. Bakım durumu: son 12 ay commit, açık issue oranı, lisans (MIT/Apache/ISC).
4. Kendi kodumuzla ≤ 200 satırda yapılabilir mi? (→ evetse kendimiz yaz)

Sonuç `DECISIONS.md`'ye 5 satırlık ADR olarak yazılır.

---

## 5. Ortam değişkenleri

- `.env.example` commit'li, gerçek `.env` gitignore'da.
- Tarayıcıya gidenler `PUBLIC_` / `NEXT_PUBLIC_`; secret asla.
- Build-time vs runtime: statik sitede tüm env build-time'dır; runtime gerekiyorsa `DECISIONS.md`.

---

## 6. Komutlar (tek doğru kaynak: `package.json`)

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu (0.0.0.0:5173) |
| `npm run build` | Üretim derlemesi |
| `npm run preview` | Derlemeyi yerelde servis eder |
| `npm run lint` | ESLint |
| `npm run format` | Prettier write |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest |
| `npm run test:e2e` | Playwright |
| `npm run preflight` | Ortam kontrolü: Node sürümü, `node_modules`, lockfile, yazma izni, git |
| `npm run check` | preflight + check:offline + lint + typecheck + test + build |
| `npm run check:offline` | Bağımlılık gerektirmeyen denetimler: check:docs + check:contrast |
| `npm run check:docs` | Doküman tazeliği/tutarlılığı denetçisi (`scripts/check-docs.mjs`) |
| `npm run check:contrast` | DESIGN.md token'larının WCAG kontrast denetimi |
| `npm run perf:budget` | `dist/` boyutlarını PERFORMANCE.md bütçesiyle karşılaştırır |
| `npm run guide "<search\|retrieve\|list>"` | Offline guide arama/okuma (Node ≥ 20, `rg` gerekmez) |
| `npm run guide:index` | `GUIDE-INDEX.md` üreteci (`scripts/build-guide-index.mjs`) |

> Ajan notu: script yoksa komutu uydurma, `package.json`'ı oku ve bu tabloyu güncelle.

---

## 7. Tarayıcı/Node hedefleri

- `build.target: 'esnext'` (modern tarayıcı varsayımı) — gerekirse Vite içinde `baseline-widely-available`.
- Browserslist: `defaults and supports es6-module and >= 0.5% and not dead and not op_mini all`.
- Node ≥ 20 (proje araç zinciri); `.nvmrc` 22 LTS önerir. `scripts/*.mjs` Node 22'ye özel API kullanmaz, bu yüzden taşınabilir.
