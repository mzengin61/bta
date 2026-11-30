# MEMORY.md

> Ajanın **kalıcı hafızası**. Her oturum başında okunur, oturum sonunda güncellenir.
> Kural: buraya yalnızca *tekrar kullanılabilir* bilgi yazılır — geçici durum, todo veya tahmin değil.
> Kayıt biçimi: `- [YYYY-MM-DD] (tür) bilgi — kaynak/kanıt`

**Son güncelleme:** 2026-11-30

---

## 1. Proje kimliği

> **Doldurulmadı = risk.** Aşağıdaki alanlar hâlâ şablon değerinde. Proje netleştiği ilk oturumda doldurulur;
> `npm run check:docs` bunları UYARI olarak listeler (doldurulmamış şablon alanı sayısı zamanla azalmalı).

| Alan | Değer |
|---|---|
| Proje adı | `__PROJECT_NAME__` (aday: bordo tasarım ambalaj — kraft çanta konfigüratörü) |
| Amaç | `__ONE_LINE_PURPOSE__` |
| Hedef kitle | `__AUDIENCE__` (dil, cihaz ağırlığı, bağlantı hızı) |
| Ana URL / staging | `__PROD_URL__` / `__STAGING_URL__` |
| Repo | `__REPO_URL__` |
| Paket yöneticisi | npm (lockfile: `package-lock.json`) → `STACK.md` |
| Node sürümü | ≥ 20 zorunlu (`.nvmrc` = 22 LTS önerisi) |
| Deploy | `__DEPLOY_TARGET__` (örn. Vercel / Cloudflare Pages) |

---

## 2. Bilinen tuzaklar (gotchas)

> Ajan bu listeye her takıldığında ekler. En değerli bölüm budur.

- [2026-11-30] (env) `npx modern-web-guidance` **Node ≥ 22** ister; bu ortamda Node 20 var → CLI çalışmaz. Çözüm: `npm run guide search|retrieve` (`scripts/guide.mjs`, Node ≥ 20).
- [2026-11-30] (env) **`rg` (ripgrep) bu ortamda KURULU DEĞİL.** Dokümanlar `rg` öğrettiği sürece ajan sessizce 0 sonuç alıyordu (hatayı göstermeden "guide yok" sanıyor). Kural: arama komutlarında `rg` yerine `grep` veya `npm run guide` kullan.
- [2026-11-30] (css) `[hidden] { display: none }` zayıf specificity'dir; bir `.card { display: grid }` kuralı `hidden`'ı ezer. Gerekirse `:where([hidden]) { display: none !important }` veya `inert` kullan.
- [2026-11-30] (a11y) `visibility: hidden` + `opacity: 0` ile kapatılan menü klavyeyle hâlâ erişilebilir kalır → `display:none`/`inert`/`<dialog>`.
- [2026-11-30] (forms) `required` + özel hata mesajı için `setCustomValidity()` sonrası `reportValidity()` çağırmayı unutma; `:user-invalid` ile stille.
- [2026-11-30] (test) `npm run check` build adımı `dist/` üretir; `dist/` commit edilmez (`.gitignore`).
- [2026-11-30] (security) **`setHTML()` bu Chromium'da YOK** (`typeof el.setHTML === 'function'` → false). Yani "Sanitizer API'ye güveniyoruz" demek yanıltıcı olurdu: gerçekte koşan yol **izin listeli yedek ayrıştırıcı**. Test ederken bu yolu ayrıca doğrula, "API var" varsayma.
- [2026-11-30] (security) Yedek ayrıştırıcıda **izin listesini kod taramasıyla belirle**: `grep -oh '<[a-zA-Z][a-zA-Z0-9]*' js/components/*.js` → ilk denemede `p` ve `a` unutuldu, uyarı metni sessizce kayboldu. İzin listesi testle birlikte büyütülür.
- [2026-11-30] (build) `index.html`'de `<meta http-equiv="Content-Security-Policy">` **`<head>` sırasına bağlı**: ekleme, referrer meta'sına `replace` ile bağlanan başka bir adımdan ÖNCE yapılmalı; yoksa sessizce hiç eklenmez (bu turda bir kez oldu, `grep` ile yakalandı).

---

## 3. Onaylanmış varsayımlar

> Doğrulanmamış ama işi ilerletmek için kabul edilen kararlar. Yanlışsa buradan düzeltilir.

- [2026-11-30] Varsayım: Site **tek dil (Türkçe)** yayına çıkacak, i18n altyapısı sonra eklenecek.
- [2026-11-30] Varsayım: Backend yok; içerik statik/MD'den geliyor. Dinamik veri gerekirse `DECISIONS.md`'ye ADR eklenir.
- [2026-11-30] Varsayım: Kimlik doğrulama kapsam dışı (v1).

---

## 4. Ortam ve kimlik bilgileri (değer değil, yer)

> **Secret yazmak yasak.** Sadece değişken adı ve nereden alınacağı yazılır.

| Değişken | Amaç | Nereden |
|---|---|---|
| `PUBLIC_SITE_URL` | Canonical/OG URL üretimi | `.env.example` |
| `PUBLIC_ANALYTICS_ID` | Privacy-friendly analytics (tarayıcıya gider) | panel |
| `CMS_TOKEN` | (varsa) içerik API'si | panel, sadece CI'da |

Kural: `PUBLIC_` öneki tarayıcıya gider → asla secret taşımaz.

---

## 5. Doğrulanmış komutlar ve kısayollar

```bash
npm run dev            # http://localhost:5173
npm run check          # docs + contrast + lint + typecheck + test + build
npm run check:docs     # bayat/çelişkili doküman avı
npm run guide search "dialog backdrop"   # offline guide arama
npm run guide:index    # skills guide indeksini yeniden üret
npm run guide search "container query"                   # offline guide arama (rg gerekmez)
```

---

## 6. Öğrenilen kalıplar (bu projede işe yarayan)

- [2026-11-30] (css) Bölüm başlıkları için `text-wrap: balance`, paragraflar için `text-wrap: pretty` — tipografi bir anda iyileşiyor.
- [2026-11-30] (css) Bileşen kırılmaları için media query yerine `container-type: inline-size` + `@container` — aynı bileşen sidebar'da ve grid'de doğru davranıyor.
- [2026-11-30] (js) `Intl.DateTimeFormat` / `Intl.NumberFormat` — tarih-sayı biçimlendirme için kütüphane gereksiz.
- [2026-11-30] (ux) Sayfa geçişlerinde `@view-transition { navigation: auto }` + `prefers-reduced-motion` koruması.
- [2026-11-30] (a11y) **Kontrastı gözle değil ölçerek** doğrula: `npm run check:contrast`. OKLCH L değeri sezgisel değil — 72% bile beyaz metinle 4.2:1 kalabiliyor.
- [2026-11-30] (css) Seçili kart/fiyat pill'i durumunu **JS'siz** kurmak için `:has(.size-card__radio:checked)`; radyo `opacity:0` + `:has(:focus-visible)` ile odak halkası karta taşınır.
- [2026-11-30] (js) Sepet sayaç anlamı: **kalem sayısı** (adet değil). 250 adetlik tek kalem "1" göstermeli; adet sepette ve toplamda yazılı. Bu karar bir kez yanlış test edildi, düzeltildi.
- [2026-11-30] (a11y) `dialog::backdrop { overflow:hidden; overscroll-behavior:contain }` — arka sayfa kaymasını JS kilidi olmadan çözer (Modern Web Guidance).
- [2026-11-30] (docs) Doküman denetiminde %100 doğruluk hedefi yanlış: yanlış pozitifleri (örnek dosya adları, kod blokları) araç tarafında ele; aksi halde ekip denetimi kapatır.

---

## 7. Açık sorular / sonraki adımlar

> Önceliklendirilmiş liste: `AUDIT-2026-11-30.md` §6. En kritik: `src/` + vite/ts/eslint config yok → `dev/build` fiilen çalışmıyor.

<!-- planned:start -->
- [ ] Uygulama iskeleti: `index.html`, `src/`, `vite.config.ts`, `tsconfig.json`, `eslint.config.js` (P1)
<!-- planned:end -->
- [ ] Tasarım token'ları tek kaynak mı (CSS `@theme` mi JSON mı)? → `DECISIONS.md`
- [ ] Görsel formatı: AVIF zorunlu mu, WebP fallback yeterli mi?
- [ ] Analytics: hangi araç, çerez onayı gerekiyor mu (KVKK/GDPR)?

---

## 8. Oturum notları (en yeni üstte)

- **2026-11-30** — `web/` uygulaması yazıldı: referanstaki Tailwind CDN prototipi **saf HTML/CSS/JS** olarak yeniden üretildi (13 CSS dosyası, 17 ES modülü, 0 bağımlılık). Modüler katman: `data → lib → components → app`. <!-- removed:start -->Yeni denetçi `scripts/check-web.mjs` (asset, CSS değişkeni, import, id, a11y, harici varlık) `check:offline`'a eklendi.<!-- removed:end --> Playwright smoke: **27/27** geçti (390×844 + 1100×900). Bilinen kalan: fontlar self-host değil (sistem yığınına düşüyor), sepet `localStorage`'a taşınmadı, teklif backend'i yok.

- **2026-11-30** — `web/` **tek dosyalık referans üzerine yeniden kuruldu** (`bta-fiyat-paneli-v33.html`, 366 KB, 23 `<style>` + 6 `<script>`): CSS 7 dosyaya, JS 8 modüle ayrıldı. Yapı: `js/data` (saf veri) → `js/lib` (saf yardımcı) → `js/config` (durum) → `js/components` (fabrika) → `app.js` → `main.js`; CSS katman sırası referanstan korundu. **Fiyatlar tek dosyada: `web/js/data/fiyatlar.js`** (ölçü × varyant matrisi + KDV + adet kuralları); `check:web` başka dosyada `₺` tutarı görürse hata verir. Kaynak orijinal `web/_kaynak/` altında; `npm run build:web` ile `index.html` ondan üretilir. Parite (Playwright): yükseklik 4263/2719 px, metin 139/139 satır, 28 etkileşim kontrolü birebir, 0 konsol hatası, ekran görüntüsü farkı %0,03 piksel (animasyon fazı). Bilinçli farklar: sepet referans gibi bellekte (kalıcılık yok), `32 × 20 x 32` yazım hatası düzeltildi.
- **2026-11-30** — ⚠️ **GEÇERSİZ KAYIT (silinen iş):** `web/` içeriği (kraft çanta konfigüratörü + `referans/`) kullanıcı talebiyle **tamamen silindi**; daha kaliteli bir referansla sıfırdan kurulacak. Gerekçe: önceki referans (77 KB Tailwind CDN prototipi + tek ekran) kalite tabanı olarak yetersiz bulundu. Yeni referans gelene kadar `web/` boş kalır.
- **2026-11-30** — Silinen işten korunan **olgu**: 77 KB'lık prototip, `cdn.tailwindcss.com` + harici Google Fonts + zoom engeli içeriyordu; bu tür referanslar **özellik envanteri** olarak kullanılır, kodu taşınmaz. Referans geldiğinde önce envanter çıkar, sonra `DESIGN.md`/`STACK.md`'ye uygun yaz.

- **2026-11-30** — **Çapraz denetim turu.** Yapı 4 araçla ölçüldü: `check-docs`, `check-contrast`, `perf-budget`, `guide` + 17 gerçekçi ajan sorgusu. Bulunan 9 kusur düzeltildi (bkz. `CHANGELOG.md` → Fixed). En kritik ikisi: (a) `rg` kurulu olmadığı için guide araması sessizce çalışmıyordu, (b) 5 renk token'ı WCAG altındaydı. Artık `npm run check:docs` (0 hata) + `check:contrast` (18/18) ile otomatik korunuyor.
- **2026-11-30** — Öğrenilen kalıp: "dokümanı grep'le doğrulamak" yetmiyor; *çalıştırılabilir* denetim gerekiyor (`check:docs`). Kural artık AGENTS.md §7'de zorunlu adım.
- **2026-11-30** — Depo iskeleti kuruldu: `AGENTS.md` + konu dokümanları + `skills/modern-web-guidance` ve `skills/chrome-extensions` (upstream `GoogleChrome/modern-web-guidance` v1.0.3). `GUIDE-INDEX.md` üretildi (214 guide).
- **2026-11-30** — Güvenlik notu: `sandbox="allow-scripts"` iframe önizlemede harici CDN/font çalışmaz; demo HTML'lerde inline stil/gömülü asset kullan.

---

## 9. Güncelleme protokolü

1. Oturum sonunda en az 1 satır: ne yapıldı, ne öğrenildi.
2. Yeni tuzak → §2. Yeni varsayım → §3. Yeni karar → `DECISIONS.md` (burada referans).
3. **Silme kuralı:** 6 ay dokunulmamış ve hâlâ doğru olan kayıtlar `docs/memory-archive.md`'ye taşınır.
4. Bu dosya ≤ 250 satır. Aşıyorsa arşivle.
