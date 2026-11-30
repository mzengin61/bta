# skills/ — Google Chrome Skill'leri

Bu klasör, **GoogleChrome/modern-web-guidance** deposundaki skill'lerin tam kopyasını içerir. Amaç: ajanın web işlerinde eski (legacy) desenler yerine **modern platform API'leri** üretmesi.

| Skill | Sürüm | İçerik | Ne için |
|---|---|---|---|
| `modern-web-guidance/` | 1.0.3 | `SKILL.md` + 17 kategori / **214 guide** + `GUIDE-INDEX.md` | HTML, CSS, client-side JS, a11y, performans, form, PWA, güvenlik, built-in AI |
| `chrome-extensions/` | 1.0.3 | `SKILL.md` + `references/` (extensions, webstore) | Manifest V3 eklenti geliştirme + Web Store yayını |

- **Kaynak:** <https://github.com/GoogleChrome/modern-web-guidance>
- **Dokümantasyon:** <https://developer.chrome.com/docs/modern-web-guidance>
- **Lisans:** Apache-2.0 (`modern-web-guidance/LICENSE-UPSTREAM`, `chrome-extensions/LICENSE-UPSTREAM`)
- **Steward'lar:** Google Chrome, Microsoft Edge, Mozilla Firefox, MDN

---

## Nasıl kullanılır

Ayrıntılı akış: **`../docs/skills.md`**

```bash
# 1) Ara (offline, bağımlılıksız, Node >= 18)
npm run guide search "dark mode toggle"

# 2) Guide'ı tam oku
npm run guide retrieve dark-mode-toggles

# 3) Keşfet
npm run guide categories
npm run guide list forms

# 3) Resmi CLI (Node >= 22 gerekir)
npx -y modern-web-guidance@latest search "animate a dialog modal backdrop"
npx -y modern-web-guidance@latest retrieve "animate-to-from-top-layer"
```

## Klasör haritası

```
modern-web-guidance/
├─ SKILL.md            # ajan talimatı (frontmatter + 3 adımlı iş akışı)
├─ GUIDE-INDEX.md      # üretilmiş indeks: başlık → dosya yolu
├─ LICENSE-UPSTREAM
└─ guides/
   ├─ accessibility/  built-in-ai/  css/  forms/  html/  js/
   ├─ performance/    privacy/      pwa/  security/  wasm/  webmcp/
   └─ ui-atoms/  ui-behaviors/  ui-components/  user-experience/  visual-design/
```

## Güncelleme

```bash
git clone --depth 1 https://github.com/GoogleChrome/modern-web-guidance /tmp/mwg
cp -r /tmp/mwg/skills/modern-web-guidance /tmp/mwg/skills/chrome-extensions skills/
cp /tmp/mwg/LICENSE skills/modern-web-guidance/LICENSE-UPSTREAM
cp /tmp/mwg/LICENSE skills/chrome-extensions/LICENSE-UPSTREAM
npm run guide:index     # GUIDE-INDEX.md yeniden üretilir
```

> Not: Upstream dosyalarını elle düzenlemeyin; değişiklikler güncellemede kaybolur. Projeye özgü kurallar `AGENTS.md` ve `DESIGN.md`'ye yazılır.
