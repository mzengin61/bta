# README.md

Modern web standartlarıyla geliştirilen web sitesi/uygulaması için **ajan-uyumlu** proje iskeleti: dokümanlar, tasarım token'ları, güvenlik/performans kuralları ve Chrome'un resmi **Modern Web Guidance** skill'leri.

---

## Hızlı başlangıç

```bash
# 1) Ajanla çalışıyorsan önce bunları oku
cat AGENTS.md MEMORY.md

# 2) Bağımlılıkları kur ve geliştir
npm install
npm run dev
```

> Uygulama kodu henüz yok: bu depo **iskelet + standartlar** içerir. Framework seçimi `STACK.md` / `DECISIONS.md`'de tanımlı.

---

## Dokümanlar

| Dosya | İçerik |
|---|---|
| **AGENTS.md** | Ajan giriş noktası: 10 altın kural, iş akışı, sert kurallar, tarayıcı politikası |
| **MEMORY.md** | Ajan hafızası: tuzaklar, varsayımlar, öğrenilen kalıplar, oturum notları |
| **DESIGN.md** | Tasarım token'ları (OKLCH), tipografi, layout, bileşen kalıpları, motion |
| **STACK.md** | Teknoloji yığını, klasör yapısı, bağımlılık politikası, komutlar |
| **CONVENTIONS.md** | Kod stili, isimlendirme, Conventional Commits, PR akışı, DoD |
| **ACCESSIBILITY.md** | WCAG 2.2 AA kuralları, klavye/form/dinamik içerik, test araçları |
| **PERFORMANCE.md** | CWV hedefleri, bütçe tablosu, LCP/INP/CLS reçeteleri |
| **SEO.md** | Meta/OG, canonical, sitemap, JSON-LD, hreflang, i18n |
| **SECURITY.md** | XSS, CSP, header'lar, KVKK/GDPR, tedarik zinciri |
| **TESTING.md** | Test piramidi, Vitest/Playwright kuralları, CI hattı |
| **DECISIONS.md** | ADR'ler (framework, CSS, dialog/popover, analytics, görsel pipeline) |
| **CHANGELOG.md** | Sürüm geçmişi |
| **AUDIT-2026-11-30.md** | Çapraz denetim raporu: ölçümler, bulunan kusurlar, açık işler |
| `web/` | Projenin kendisi + `web/referans/` (tasarım prototipi: DESIGN.md, code.html, screen.png) |
| `docs/` | `skills.md`, `architecture.md`, `content-guide.md`, `runbook.md` |

---

## Skills (Google Chrome)

```
skills/
├─ modern-web-guidance/        # 214 guide + SKILL.md + GUIDE-INDEX.md
│  ├─ SKILL.md
│  ├─ GUIDE-INDEX.md           # offline arama indeksi (üretilmiş)
│  └─ guides/{accessibility,css,forms,html,js,performance,pwa,security,ui-*,…}
└─ chrome-extensions/          # Manifest V3 + Web Store yayınlama
```

Kullanım: `docs/skills.md`. Özet:

```bash
# Node 22+ varsa resmi upstream CLI
npx -y modern-web-guidance@latest search "dialog backdrop animate"
npx -y modern-web-guidance@latest retrieve "<id>"

# Node 20 (veya CLI yok / çevrimdışı): depodaki araç (bağımlılıksız, Node ≥ 20)
npm run guide search "popover tooltip"
npm run guide retrieve position-aware-tooltips

# İndeksi yeniden üret
npm run guide:index
```

---

## Proje yapısı (hedef)

```
src/
├─ styles/      tokens.css base.css layout.css components/
├─ components/  <name>/<Name>.ts + .css + .test.ts
├─ layouts/  lib/  data/  assets/
public/  tests/e2e/  scripts/  docs/
```

Detay: `STACK.md` §2, `docs/architecture.md`.

---

## Katkı akışı (kısa)

1. `AGENTS.md` §2 iş akışı: ANLA → PLAN → GUIDANCE → UYGULA → DOĞRULA → KAYDET
2. Branch: `feat/…` · Commit: Conventional Commits
3. `npm run check` yeşil olmalı
4. PR: Ne / Neden / Test / Risk (+ UI ise ekran görüntüsü)
5. Oturum sonunda `MEMORY.md`'ye not

---

## Lisans / atıf

- Proje dokümanları: proje lisansına tabidir (`LICENSE` eklenmeli).
- `skills/modern-web-guidance` ve `skills/chrome-extensions`: **Apache-2.0**, Google Chrome ekibi — kaynak: <https://github.com/GoogleChrome/modern-web-guidance>. Lisans metinleri `skills/*/LICENSE-UPSTREAM`.
- Dokümantasyon: <https://developer.chrome.com/docs/modern-web-guidance>
