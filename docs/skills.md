# docs/skills.md — Modern Web Guidance Skill'lerini Kullanma

> `skills/` altındaki Chrome skill'leri, ajanın **eski (legacy) desenler yerine modern platform API'leri** üretmesini sağlar.
> Bu depoda skill'ler **offline** çalışacak şekilde tam olarak gömülüdür (upstream v1.0.3, 214 guide).

---

## 1. Ne var?

| Skill | Yol | Ne zaman |
|---|---|---|
| `modern-web-guidance` | `skills/modern-web-guidance/` | HTML/CSS/client-side JS: dialog, popover, form, tablo, dark mode, container query, view transition, animasyon, performans, a11y, PWA, wasm, built-in AI |
| `chrome-extensions` | `skills/chrome-extensions/` | Chrome eklentisi yazma/debug/yayınlama (Manifest V3, Web Store) |

Yapı:
```
skills/modern-web-guidance/
├─ SKILL.md            # ajan talimatı (frontmatter + iş akışı)
├─ GUIDE-INDEX.md      # 17 kategori / 214 guide başlık → dosya yolu (üretilmiş)
└─ guides/
   ├─ accessibility/  built-in-ai/  css/  forms/  html/  js/
   ├─ performance/    privacy/      pwa/  security/  wasm/  webmcp/
   └─ ui-atoms/       ui-behaviors/ ui-components/  user-experience/  visual-design/
```

---

## 2. Resmi CLI (Node ≥ 22)

```bash
npx -y modern-web-guidance@latest search "animate a dialog modal backdrop"
npx -y modern-web-guidance@latest retrieve "animate-to-from-top-layer"
npx -y modern-web-guidance@latest legacy-scan . --json     # yalnızca geniş modernizasyon isteğinde
```
Kurulum sihirbazı: `npx modern-web-guidance@latest install`. Sandbox'ta `NPM_CONFIG_CACHE=/tmp/npm-cache` ayarla.

**Kritik not:** CLI Node ≥ 22 ister. Bu ortamda Node 20 varsa CLI çalışmaz → §3'teki offline akışı kullan (aynı içerik, aynı sürüm).

---

## 3. Offline akış (bu depoda varsayılan — Node ≥ 20, `rg` gerekmez)

`rg`/`ripgrep` her ortamda kurulu değildir (bu sandbox'ta yoktu ve dokümanlar sessizce 0 sonuç veriyordu).
Bu yüzden depo, upstream CLI ile aynı işi yapan bağımlılıksız bir araç içerir: **`scripts/guide.mjs`**.

### Adım 1 — Konuyu 2–5 kelimeyle İngilizce tanımla
Kütüphane/framework adı ve uygulama ismi kullanma; çok özellikli işi ayrı aramalara böl.

### Adım 2 — Ara
```bash
npm run guide search "modal dialog animate"
npm run guide search "form validation error" --limit 3 --json
```
Çıktı: başlık, kategori, skor, tek satır açıklama ve hazır `retrieve` komutu.
Arama **IDF ağırlıklı** (nadir terim daha değerli) + gövdelemeli (`loading` → `load`), yani başlık düzeyinde eşleşen guide üste çıkar.

### Adım 3 — Guide'ı tam oku
```bash
npm run guide retrieve animate-to-from-top-layer
npm run guide retrieve "dark-mode,menu"          # virgülle birden fazla
npm run guide retrieve "forms/animated-select-picker.md"   # yol veya id
```

### Adım 4 — Keşfet (arama boş dönerse)
```bash
npm run guide categories            # 17 kategori + guide sayıları
npm run guide list forms            # kategorideki tüm guide'lar
npm run guide search "dialog"       # eşanlamlıyla 1 kez tekrar dene (modal→dialog, menu→popover)
```
Sıralama: eşanlamlı → kategori listesi → geniş guide (`css`, `html`, `js`, `forms`, `accessibility`).

### Adım 5 — Uygula ve doğrula
- Modern deseni + guide'daki **fallback** kuralını uygula (Baseline bilgisine göre).
- İstenmeyen özellik ekleme.
- Kullanıcıya tek satır atıf: "Modern Web Guidance guide'larına göre uygulandı."

> Eski yöntem (yalnızca `GUIDE-INDEX.md` + grep) hâlâ çalışır ama önerilmez: başlıkta geçmeyen gövde eşleşmelerini bulamaz.
> ```bash
> grep -i "popover" skills/modern-web-guidance/GUIDE-INDEX.md
> ```

## 4. Sık başvurulan guide haritası

| İhtiyaç | Kategori | Örnek dosya |
|---|---|---|
| Modal/dialog animasyonu | `ui-behaviors` | `animate-to-from-top-layer.md` |
| Menü/tooltip (popover) | `ui-components` | popover guide'ları |
| Dark mode | `visual-design` | `dark-mode.md` |
| Container query / layout | `css` | `css-layout.md`, `css.md` |
| View transitions | `user-experience` | view-transition guide'ları |
| Scroll animasyonu | `user-experience` | scroll-driven guide'lar |
| Form/autofill/validation | `forms` | `autofill-address-form.md`, `animated-select-picker.md` |
| Erişilebilirlik | `accessibility` | `accessible-error-announcement.md` |
| CWV / görsel optimizasyonu | `performance` | content-visibility, fetchpriority guide'ları |
| Güvenlik / sanitization | `security` | HTML sanitization guide'ları |
| PWA / offline | `pwa` | service worker guide'ları |
| Tarih/saat, Intl | `js` | date/timezone guide'ları |
| Built-in AI (prompt API) | `built-in-ai` | `prompt-api.md` |

Tam liste: `skills/modern-web-guidance/GUIDE-INDEX.md`.

---

## 5. Güncelleme

```bash
# Node ≥ 22 ile upstream'i tazele
npx -y modern-web-guidance@latest install      # veya
git clone --depth 1 https://github.com/GoogleChrome/modern-web-guidance /tmp/mwg
cp -r /tmp/mwg/skills/modern-web-guidance /tmp/mwg/skills/chrome-extensions skills/
npm run guide:index                            # GUIDE-INDEX.md'yi yeniden üret
```
Güncelleme sonrası `CHANGELOG.md`'ye sürüm notu düş.

## 6. Kurallar

- Guide'lar **vanilla HTML/CSS/JS** örneklidir; framework'e uyarlarken modern özelliği düşürme.
- `legacy-scan` yalnızca geniş modernizasyon talebinde; tekil özellik işinde kullanma.
- Guide'da adı geçmeyen bir API'yi "guide öneriyor" diye uydurma — indeksten doğrula.
