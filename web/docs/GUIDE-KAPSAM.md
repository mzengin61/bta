# GUIDE-KAPSAM.md — 214 guide'ın web/ yapısındaki karşılığı

Bu dosya **uygulama takvimidir**: `skills/modern-web-guidance` altındaki 214 guide,
`GUIDE-INDEX.md` sırasıyla 5'lik gruplara bölünmüştür (Grup 1 = guide 1–5).

- **KARAR** sütunu: `uygulandı` · `kısmi` · `uygun-değil` · `planlı`
- **KANIT** sütunu: kodda aranan desen (regex). `dosya:desen` biçimi o dosyaya daraltır.
  Kanıt bulunamazsa kayıt **KANITSIZ** sayılır ve denetim hata verir.
- **DOSYA**: kanıtın yaşadığı yer (insan için).

Denetim: `npm run check:guides` · grup görünümü: `node web/scripts/guide-kapsam.mjs --grup 1`

| # | kategorİ | slug | konu | karar | kanıt | dosya |
|---|----------|------|------|-------|-------|-------|

## Durum özeti (grup 1–21 · 105/214 guide)

| Grup | Guide | Uygulandı | Kısmi | Uygun-değil |
| --- | --- | --- | --- | --- |
| 1 | 1–5 | 4 | 0 | 1 |
| 2 | 6–10 | 1 | 0 | 4 |
| 3 | 11–15 | 5 | 0 | 0 |
| 4 | 16–20 | 5 | 0 | 0 |
| 5 | 21–25 | 5 | 0 | 0 |
| 6 | 26–30 | 1 | 0 | 4 |
| 7 | 31–35 | 0 | 0 | 5 |
| 8 | 36–40 | 1 | 0 | 4 |
| 9 | 41–45 | 1 | 0 | 4 |
| 10 | 46–50 | 1 | 0 | 4 |
| 11 | 51–55 | 4 | 0 | 1 |
| 12 | 56–60 | 1 | 0 | 4 |
| 13 | 61–65 | 3 | 0 | 2 |
| 14 | 66–70 | 2 | 0 | 3 |
| 15 | 71–75 | 3 | 0 | 2 |
| 16 | 76–80 | 3 | 1 | 1 |
| 17 | 81–85 | 1 | 0 | 4 |
| 18 | 86–90 | 3 | 0 | 2 |
| 19 | 91–95 | 0 | 0 | 5 |
| 20 | 96–100 | 0 | 0 | 5 |
| 21 | 101–105 | 2 | 1 | 2 |
| **Toplam** | **1–105** | **46** | **2** | **57** |

> Toplam: `uygulandı 46 + kısmi 2 + uygun-değil 57 = 105`. Kalan **109 guide**
> (106–214) henüz kayıtlı değil.

> **`kısmi` ne demek?** Kod var ve ölçüm yapıyor, ama bu ortamda **doğrulanamadı**.
> Guide 79 (`interaction-contentful-paint`) buna örnek: gözlemci kodda ve
> `PerformanceObserver.supportedEntryTypes` ile korunuyor, ancak headless
> Chromium bu girdi tipini desteklemiyor (`icp: false`), dolayısıyla gerçek veri
> üretilemedi. "Uygulandı" demek yerine açıkça `kısmi` işaretlendi.

> **Uygun-değil oranı neden yüksek?** Sayfa tek bir fiyat panelidir: form, `<select>`,
> metin alanı, tarih/zaman verisi ve üretken AI yüzeyi **yok**. Bu guide'lar kodla
> "sahte" biçimde karşılanmaz; gerekçeleri satır bazında yazılıdır ve ilgili yüzey
> eklendiğinde yeniden değerlendirilecektir.


| 1 | accessibility | `accessibility/accessibility` | Landmark/başlık/liste yapısı, erişilebilir ad, klavye, hedef boyutu, canlı bölge, native dialog | uygulandı | `audit:skip-link`<br>`audit:landmark-adi`<br>`audit:baslik-sirasi`<br>`audit:hedef-boyutu`<br>`audit:erisilebilir-ad`<br>`audit:canli-bolge`<br>`aria-labelledby="cart-confirm-title"` | index.html, js/lib/bildirim.js, css/base.css |
| 2 | accessibility | `accessibility/accessible-error-announcement` | `:user-invalid` + `aria-invalid` eşlemesi; `aria-describedby` yalnız hata görünürken; odak/duyuru sırası | uygulandı | js/bta/hata-bildirimi.js:`user-invalid`<br>`aria-invalid`<br>`aria-describedby` | js/bta/hata-bildirimi.js |
| 3 | accessibility | `accessibility/accessible-generated-content` | `content` ile anlam taşımama; dekoratif işaretler DOM'da + `aria-hidden` | uygulandı | `audit:generated-content`<br>css/base.css:`content: " ▸" / ""` | css/base.css, index.html |
| 4 | accessibility | `accessibility/respect-os-text-scale` | `<meta name="text-scale">`, rem tabanlı ölçek, kök font-size'a dokunmama, sarmalama | uygulandı | `name="text-scale"`<br>`audit:text-scale`<br>css/tokens.css:`font-size: 1rem`<br>js/bta/metin-olcegi.js:`preferred-text-scale` | index.html, css/tokens.css |
| 5 | built-in-ai | `built-in-ai/language-detection` | LanguageDetector API ile yerel dil algılama (yurt dışı tarayıcı/16 GB RAM gerektirir) | uygun-değil | `audit:no-ai` | — |
| 6 | built-in-ai | `built-in-ai/language-model` | Prompt API / LanguageModel: yerel üretken model (22 GB, 16 GB RAM) | uygun-değil | `audit:no-ai` | — |
| 7 | built-in-ai | `built-in-ai/prompt-api` | Prompt API (LanguageModel ile aynı yüzey) | uygun-değil | `audit:no-ai` | — |
| 8 | built-in-ai | `built-in-ai/summarizer` | Summarizer API: yerel metin özetleme | uygun-değil | `audit:no-ai` | — |
| 9 | built-in-ai | `built-in-ai/translator` | Translator API: yerel çeviri | uygun-değil | `audit:no-ai` | — |
| 10 | css | `css/animate-to-intrinsic-sizes` | `interpolate-size: allow-keywords` + `block-size: 0 → auto` geçişi | uygulandı | css/tokens.css:`interpolate-size: allow-keywords`<br>css/core.css:`transition: block-size`<br>`data-kapali` | css/core.css, css/tokens.css, js/core/sahiplik-izi.js |
| 11 | css | `css/atrule-support-conditionals` | `@supports at-rule()` yerine özellik/selector koşullaması; yedek sırası | uygulandı | css/pages/fiyat-paneli.css:@supports .text-wrap: pretty.<br>css/pages/fiyat-paneli.css:`transition-delay: 0ms;` | css/pages/fiyat-paneli.css |
| 12 | css | `css/calculate-with-intrinsic-sizes` | `calc-size()` + zorunlu yedek; intrinsic ölçüyle hesap | uygulandı | css/pages/fiyat-paneli.css:`calc-size(fit-content`<br>css/pages/fiyat-paneli.css:`inline-size: fit-content;` | css/pages/fiyat-paneli.css |
| 13 | css | `css/child-state-based-styling` | `:has()` ile çocuk durumuna göre ebeveyn biçimi (işaret sınıfı yok) | uygulandı | css/pages/fiyat-paneli.css:`.size-card:has(` | css/pages/fiyat-paneli.css |
| 14 | css | `css/content-based-styling` | `:has()` / `:not(:has())` ile DOM içeriğinden yerleşim türetme | uygulandı | css/pages/fiyat-paneli.css:boxSizeList > .size-card:not | css/pages/fiyat-paneli.css |
| 15 | css | `css/css-layout` | Yerleşim modu seçimi, flex/grid, container query birimleri (`cqi`) | uygulandı | css/pages/fiyat-paneli.css:`container-type: inline-size`<br>css/pages/fiyat-paneli.css:`6cqi` | css/pages/fiyat-paneli.css |
| 16 | css | `css/css` | Modern CSS mimarisi: katmanlar, `@scope` yakınlığı, `:is/:where`, global reset yok | uygulandı | css/core.css:Tema kapsamı — @scope<br>css/tokens.css:`@layer reset, tokens` | css/core.css, css/tokens.css |
| 17 | css | `css/design-token-reactivity` | Container style query ile üst kaptan gelen tasarım tokenı | uygulandı | css/pages/fiyat-paneli.css:`@container style(--bta-yogunluk` | css/pages/fiyat-paneli.css |
| 18 | css | `css/dynamic-sibling-styling` | `sibling-index()` / `sibling-count()` ile kardeş sayısına göre stil | uygulandı | css/pages/fiyat-paneli.css:`sibling-index()` | css/pages/fiyat-paneli.css |
| 19 | css | `css/fluid-scaling` | Container query birimi + `clamp()`; min↔max oranı ≤ 2.5; `@supports` yedeği | uygulandı | css/pages/fiyat-paneli.css:`font-size: 1cqi`<br>css/pages/fiyat-paneli.css:--akiskan-olcek | css/pages/fiyat-paneli.css |
| 20 | css | `css/individual-transform-properties` | `translate`/`rotate`/`scale` ayrı özellikler + temel durumda kimlik dönüşümü | uygulandı | css/pages/fiyat-paneli.css:`translate: 0 0`<br>css/pages/fiyat-paneli.css:`scale: 1;` | css/pages/fiyat-paneli.css |
| 21 | css | `css/overflow-clipping-control` | `overflow: clip` + `overflow-clip-margin` ile ölçülü kırpma | uygulandı | css/pages/fiyat-paneli.css:`overflow-clip-margin: 2px;` | css/pages/fiyat-paneli.css |
| 22 | css | `css/reduce-style-repetition` | `@function` ile tekrar eden değer; MANDATORY yedek önce | uygulandı | css/pages/fiyat-paneli.css:@function --akiskan-olcek | css/pages/fiyat-paneli.css |
| 23 | css | `css/responsive-design` | İçerik/konteyner tabanlı uyarlama; sabit kırılma noktası yok | uygulandı | css/pages/fiyat-paneli.css:`flex-wrap: nowrap;` | css/pages/fiyat-paneli.css |
| 24 | css | `css/selector-atrule-combinations` | Birleşik filtreyi custom property'de toplama | uygulandı | css/pages/fiyat-paneli.css:`--bta-kutu-olcu` | css/pages/fiyat-paneli.css |
| 25 | css | `css/size-aware-styling` | `container-type: inline-size` + boyut sorgusu | uygulandı | css/pages/fiyat-paneli.css:container-type: inline-size | css/pages/fiyat-paneli.css |
| 26 | css | `css/style-parent-with-has` | `:has(:user-invalid)` ile form grubunu biçimlendirme | uygun-değil | — | sayfada `<form>`/`<input>` yok (yalnız düğme tabanlı seçim); `js/bta/hata-bildirimi.js` aynı işi odak/duyuru ile yapar |
| 27 | css | `css/usage-aware-component-variations` | `@container style()` ile anlamsal bağlama göre bileşen varyantı | uygulandı | css/pages/fiyat-paneli.css:--bta-baglam: katalog | css/pages/fiyat-paneli.css |
| 28 | forms | `forms/animated-select-picker` | `appearance: base-select` + `@starting-style` ile seçici animasyonu | uygun-değil | — | sayfada `<select>` yok; ölçü/renk seçimi düğme ızgarası |
| 29 | forms | `forms/autofill-address-form` | Adres formu, `autocomplete`/`inputmode` | uygun-değil | — | sayfada form alanı yok; sipariş WhatsApp üzerinden |
| 30 | forms | `forms/autofill-highlight-inputs` | `:autofill` durum stilini özelleştirme | uygun-değil | — | otomatik doldurulabilir alan yok |
| 31 | forms | `forms/autofill-payment-form` | Ödeme formu, `autocomplete="cc-*"`, `inputmode` | uygun-değil | — | sayfada ödeme formu yok; satış WhatsApp siparişi ile ilerliyor |
| 32 | forms | `forms/autofill-sign-in-form` | Oturum açma formu, `autocomplete="username"`/`current-password` | uygun-değil | — | sayfada üyelik/oturum yüzeyi yok (tek sayfalık fiyat paneli) |
| 33 | forms | `forms/autofill-sign-up-form` | Kayıt formu, `autocomplete="new-password"` | uygun-değil | — | sayfada kayıt yüzeyi yok |
| 34 | forms | `forms/brand-consistent-forms` | `accent-color` ile yerleşik denetimleri markalamak | uygun-değil | — | sayfada yerleşik form denetimi yok (0 `input`/`select`/`textarea`); tek denetim `role="switch"` düğmesi |
| 35 | forms | `forms/branded-select-styling` | `appearance: base-select` ile markalı seçici | uygun-değil | — | sayfada `<select>` yok |
| 36 | forms | `forms/custom-select-picker-layouts` | `appearance: base-select` + grid/flex ile seçici düzeni | uygun-değil | — | sayfada `<select>` yok; renk/ölçü seçimi düğme ızgarası |
| 37 | forms | `forms/form-fields-automatically-fit-contents` | `field-sizing: content` | uygun-değil | — | alan (input/textarea/select) yok |
| 38 | forms | `forms/forms` | Form semantiği, adlandırma, durum bildirimi, seçim denetimi matrisi | uygulandı | js/components/katalog.js:`aria-pressed`<br>js/components/yapilandirici.js:`aria-pressed`<br>js/components/yapilandirici.js:`role` | js/components/katalog.js, js/components/yapilandirici.js |
| 39 | forms | `forms/ime-safe-enter-submit` | `event.isComposing` denetimi ile Enter gönderimi | uygun-değil | — | özel `keydown`+Enter gönderimi yok; WhatsApp bağlantısı düğmeyle açılıyor |
| 40 | forms | `forms/required-field-feedback` | `:user-invalid` ile gecikmeli zorunlu alan geri bildirimi | uygun-değil | — | zorunlu form alanı yok |
| 41 | forms | `forms/rich-media-picker` | `appearance: base-select` ile zengin medya seçici | uygun-değil | — | `<select>` yok; renk seçimi zengin içerikli düğme ızgarasıyla zaten yapılıyor |
| 42 | forms | `forms/select-menu-interaction` | `<select>` için `:user-invalid` etkileşim akışı | uygun-değil | — | `<select>` yok |
| 43 | forms | `forms/slider` | Yerleşik `input[type=range]` + marka rengi | uygun-değil | — | kaydırıcı yok; adet +/- düğmeleri ve hazır adet çipleriyle seçiliyor |
| 44 | forms | `forms/sms-otp-form` | SMS OTP + `autocomplete="one-time-code"` + WebOTP | uygun-değil | — | kimlik doğrulama akışı yok (sepet WhatsApp'a aktarılıyor) |
| 45 | forms | `forms/switch` | `role="switch"` + `aria-checked`; Space/Enter, odak halkası | uygulandı | js/core/sahiplik-izi.js:`aria-checked`<br>css/core.css:`core-drawer__theme-toggle` | js/core/sahiplik-izi.js, css/core.css |
| 46 | forms | `forms/validate-input-after-interaction` | `:user-invalid` ile etkileşim sonrası doğrulama | uygun-değil | — | doğrulanan form alanı yok |
| 47 | html | `html/accessible-web-components` | Shadow DOM'da `ElementInternals` ARIA, kırılan referanslar | uygun-değil | — | özel öğe (custom element) yok; `customElements`/`attachShadow` kullanılmıyor |
| 48 | html | `html/custom-elements` | `customElements.define()` yaşam döngüsü kuralları | uygun-değil | — | özel öğe tanımlı değil |
| 49 | html | `html/form-associated-custom-elements` | `formAssociated`/`ElementInternals` | uygun-değil | — | özel öğe ve form yok |
| 50 | html | `html/html` | Belge semantiği: doctype, `lang`, landmark'lar, tek `h1`, sıralı başlıklar, native dialog, `inert` | uygulandı | audit:baslik-sirasi<br>audit:landmark-adi<br>audit:skip-link<br>js/core/sahiplik-izi.js:`inert` | index.html, js/core/sahiplik-izi.js |
| 51 | html | `html/prerendering-custom-elements` | Declarative Shadow DOM / tanımsız öğede fail-open görünürlük | uygulandı | css/core.css:`bta-rozet-failopen`<br>css/core.css:Tanımsızken gizlenir | css/core.css, scripts/build-index.mjs |
| 52 | html | `html/shadow-dom` | Şablon bir kez + `cloneNode`; `attachShadow({mode:'open'})`; slotlar | uygulandı | js/components/rozet.js:`SABLON.content.cloneNode`<br>js/components/rozet.js:`attachShadow` | js/components/rozet.js |
| 53 | html | `html/styling-web-components` | Shadow sınırını özel özelliklerle geçmek; `:host()`; `:host-context()` yok | uygulandı | js/components/rozet.js:`:host([data-durum`<br>js/components/rozet.js:`--bta-rozet-renk` | js/components/rozet.js |
| 54 | html | `html/web-components` | Ne zaman özel öğe: kilitli durum + scriptable API + kendi olayı | uygulandı | js/components/rozet.js:`bta-rozet-degisim`<br>js/components/rozet.js:`observedAttributes` | js/components/rozet.js |
| 55 | js | `js/calculate-event-differentials` | `Temporal` ile süre/olay farkı hesabı | uygun-değil | — | sayfada süre ölçen/formatlayan özellik yok; yalnız CSS geçiş süreleri var |
| 56 | js | `js/capture-location-agnostic-data` | `Temporal.PlainDate` ile konumdan bağımsız tarih | uygun-değil | — | sayfada tarih/doğum günü/abonelik verisi yok |
| 57 | js | `js/coordinate-global-events` | `Temporal.ZonedDateTime` ile saat dilimi/DST | uygun-değil | — | zamanlanmış etkinlik yok |
| 58 | js | `js/js` | Değişmez veri (`with`/`toSorted`/`findLast`), `Object.groupBy`, `AbortSignal`, `cause`, `URLSearchParams` | uygulandı | js/config/sepet.js:`Object.groupBy`<br>js/config/sepet.js:`kalemler = [...kalemler, kalem]`<br>js/main.js:`cause` | js/config/sepet.js, js/main.js |
| 59 | js | `js/sort-high-precision-timestamps` | `Temporal.Instant` ile ns hassasiyetli sıralama | uygun-değil | — | günlük/telemetri listesi yok; sayfada zaman damgası sıralanmıyor |
| 60 | js | `js/support-global-calendar-systems` | `Temporal` takvim sistemleri | uygun-değil | — | takvim/hicri-ibrani tarih gösterimi yok |
| 61 | performance | `performance/batch-analytics-events` | `fetchLater({activateAfter})` ile toplu tek beacon; ayrılışta `sendBeacon` | uygulandı | js/lib/analitik.js:`fetchLater`<br>js/lib/analitik.js:`sendBeacon`<br>js/lib/analitik.js:`activateAfter` | js/lib/analitik.js |
| 62 | performance | `performance/break-up-long-tasks` | `scheduler.yield()` ile uzun görevi bölme; yedek makro-görev | uygulandı | js/lib/is-zamanlayici.js:`scheduler.yield`<br>js/config/katalog-fiyat.js:`isBolu` | js/lib/is-zamanlayici.js, js/config/katalog-fiyat.js |
| 63 | performance | `performance/calculate-total-foreground-time` | `visibility-state` girdilerinden ön plan süresi | uygulandı | js/lib/olcum.js:`visibility-state`<br>js/lib/olcum.js:`PerformanceObserver` | js/lib/olcum.js, js/main.js |
| 64 | performance | `performance/conditional-async-dependencies` | Top-level await ile koşullu polyfill yükleme | uygun-değil | — | koşullu yüklenecek gerçek bağımlılık yok; denenen yetenek-yoklama modülü ölü kod olduğu için geri alındı |
| 65 | performance | `performance/custom-ml-model-inference` | Tarayıcıda kendi model ağırlıklarını WebGPU ile çalıştırma | uygun-değil | — | sayfada model çıkarımı yok; fiyatlar statik matristen okunuyor |
| 66 | performance | `performance/data-parallel-computation` | WebGPU compute shader ile yoğun paralel hesap | uygun-değil | — | sayısal iş yükü yok; fiyat hesabı 7 satırlık matris |
| 67 | performance | `performance/defer-rendering-heavy-content` | `content-visibility: auto` + `contain-intrinsic-size` | uygulandı | css/pages/fiyat-paneli.css:`content-visibility: auto`<br>css/pages/fiyat-paneli.css:`contain-intrinsic-size` | css/pages/fiyat-paneli.css |
| 68 | performance | `performance/defer-work-until-scroll-ends` | `scrollend` olayı; `setTimeout` tahmini yerine | uygulandı | js/core/kenar-kaydirma.js:`scrollend`<br>js/core/kenar-kaydirma.js:`scrollYedegi` | js/core/kenar-kaydirma.js |
| 69 | performance | `performance/deliver-optimized-decorative-images` | `image-set()` ile format/çözünürlük seçimi | uygun-değil | — | dekoratif görsel DOSYASI yok (logo `<img>` + data URI, LCP adayı); arka planlar düz renk |
| 70 | performance | `performance/deprioritize-background-fetches` | `fetch(..., {priority:'low'})` ile arka plan isteklerini geri plana atma | uygun-değil | — | sayfa ağ isteği yapmıyor; analitik uç noktası kapalı |
| 71 | performance | `performance/detect-initial-visibility-state` | İlk görünürlük durumu `visibility-state` girdilerinden (yarış koşulsuz) | uygulandı | js/lib/olcum.js:`ilkGorunurlukDurumu`<br>js/lib/olcum.js:`girdilerdenOnPlanSuresi` | js/lib/olcum.js, web/tests/olcum.test.mjs |
| 72 | performance | `performance/efficient-background-processing` | `contentvisibilityautostatechange` ile işi duraklat/sürdür | uygulandı | js/main.js:`contentvisibilityautostatechange` | js/main.js, css/pages/fiyat-paneli.css |
| 73 | performance | `performance/faster-spa-view-transitions` | `content-visibility: hidden` ile GÖRÜNÜM ÖNBELLEĞİ | uygun-değil | — | site tek sayfa (SPA görünüm geçişi yok); sekmeli panel de yok |
| 74 | performance | `performance/flicker-free-client-side-ab-testing` | `<script blocking="render">` ile A/B titremesini önleme | uygun-değil | — | A/B testi yok; deney betiği barındırılmıyor |
| 75 | performance | `performance/full-session-analytics` | `fetchLater()` ile tam oturum telemetrisi; `unload` yok, `pagehide` var | uygulandı | js/lib/analitik.js:`oturumTelemetrisiBaslat`<br>js/lib/analitik.js:`pagehide` | js/lib/analitik.js |
| 76 | performance | `performance/identify-heavy-scripts` | Long Animation Frames ile ağır script tespiti | uygulandı | js/lib/inp-izleme.js:`long-animation-frame`<br>js/lib/inp-izleme.js:`scriptOzeti` | js/lib/inp-izleme.js |
| 77 | performance | `performance/identify-inp-causes` | INP'yi giriş/işlem/sunum gecikmesine ayırma | uygulandı | js/lib/inp-izleme.js:`sunumGecikmesi`<br>js/lib/inp-izleme.js:`enKotuEtkilesim` | js/lib/inp-izleme.js |
| 78 | performance | `performance/improve-next-page-load-performance` | Speculation Rules ile ön yükleme | uygulandı | scripts/build-index.mjs:`speculationrules`<br>index.html:`bta-moderate-prefetch` | scripts/build-index.mjs, index.html |
| 79 | performance | `performance/interaction-paint-timing` | `interaction-contentful-paint` ile tıklama sonrası boya | kısmi | js/lib/inp-izleme.js:`interaction-contentful-paint` | js/lib/inp-izleme.js |
| 80 | performance | `performance/interactions-in-complex-layouts` | Karmaşık yerleşimlerde etkileşim (drag/drop, sanal liste) | uygun-değil | — | sürükle-bırak, Kanban ve veri ızgarası yok; sayfa 7 kartlık statik ızgara |
| 81 | performance | `performance/large-scene-rendering` | Binlerce nesneli sahne (WebGL/instancing) | uygun-değil | — | 3B/canvas sahnesi yok; teknik çizim statik SVG |
| 82 | performance | `performance/lazy-load-video-and-audio` | `preload="none"` + poster ile medya tembelliği | uygun-değil | — | sayfada `<video>`/`<audio>` yok |
| 83 | performance | `performance/optimize-image-priority` | LCP görseline `fetchpriority="high"`, diğerlerine lazy | uygun-değil | — | görseller data URI (ağ isteği yok); `loading`/`decoding` zaten doğru |
| 84 | performance | `performance/optimize-preload-priority` | `<link rel="preload">` + `fetchpriority` | uygun-değil | — | ön yüklenmesi gereken harici kaynak yok; CSS yerel ve kritik |
| 85 | performance | `performance/optimize-script-priority` | `fetchpriority` ile kritik/yardımcı script önceliği | uygulandı | scripts/build-index.mjs:`fetchpriority`<br>index.html:`js/main.js" fetchpriority="high"` | scripts/build-index.mjs, index.html |
| 86 | performance | `performance/out-of-order-html-streaming` | `<?marker>`/`<template for>` ile akış sırası dışı HTML | uygun-değil | — | sayfa statik tek HTML; sunucu tarafı akış/şablon motoru yok, tarayıcı desteği de yok |
| 87 | performance | `performance/performance` | CRP, kaynak ipuçları, containment, `content-visibility`, script stratejisi | uygulandı | css/pages/fiyat-paneli.css:`contain: layout style paint`<br>css/pages/fiyat-paneli.css:`37.5rem`<br>index.html:`type="module"` | css/pages/fiyat-paneli.css, index.html |
| 88 | performance | `performance/resolution-optimized-pseudo-elements` | `content`/`background-image` içinde `image-set()` | uygun-değil | — | sözde öğelerde görsel yok; simgeler inline SVG |
| 89 | performance | `performance/schedule-tasks-by-priority` | `scheduler.postTask()` + `TaskController` ile öncelik | uygulandı | js/lib/is-zamanlayici.js:`scheduler?.postTask`<br>js/lib/is-zamanlayici.js:`arkaPlanGorevi` | js/lib/is-zamanlayici.js, js/lib/analitik.js |
| 90 | privacy | `privacy/privacy` | Veri minimizasyonu, PII temizliği, üçüncü taraf denetimi | uygulandı | js/lib/analitik.js:`piiTemizle`<br>js/lib/analitik.js:`PII_DESENLERI` | js/lib/analitik.js, js/lib/analitik.js |
| 91 | pwa | `pwa/install-web-app` | `<install>` öğesi / `navigator.install()` ile kurulum | uygun-değil | — | manifest yok, kurulabilir uygulama değil (tek HTML fiyat panosu) |
| 92 | pwa | `pwa/migrate-web-app-origin` | Kurulu PWA'nın kaynak taşınması | uygun-değil | — | kurulu uygulama ve ikinci köken yok |
| 93 | security | `security/client-side-encryption` | WebCrypto AEAD/KEM ile uçtan uca şifreleme | uygun-değil | — | şifrelenecek kullanıcı verisi yok; sepet yalnız bellekte, sipariş WhatsApp'ta |
| 94 | security | `security/digital-signatures` | ML-DSA/Ed25519 ile imzalama ve doğrulama | uygun-değil | — | imzalanan artefakt/ileti yok; sunucu yok |
| 95 | security | `security/local-network-access` | LNA/`loopback-network` izinleri ve `Permissions-Policy` | uygun-değil | — | sayfa yerel ağa (LAN/loopback) istek yapmıyor |
| 96 | security | `security/passkey-authentication` | WebAuthn `navigator.credentials.get()` ile oturum açma | uygun-değil | — | kullanıcı hesabı/oturum yok; sepet WhatsApp bağlantısına aktarılıyor, sunucu tarafı kimlik katmanı bulunmuyor |
| 97 | security | `security/passkey-conditional-create` | Oturum açma sonrası koşullu passkey yükseltmesi (`mediation: conditional`) | uygun-değil | — | oturum açma akışı yok; koşullu oluşturmanın bağlanacağı giriş olayı yok |
| 98 | security | `security/passkey-management` | Kayıtlı passkey listeleme/silme arayüzü | uygun-değil | — | hesap yönetimi yüzeyi yok |
| 99 | security | `security/passkey-reauthentication` | Hassas işlem öncesi passkey ile yeniden doğrulama | uygun-değil | — | yeniden doğrulama gerektiren hassas işlem (ödeme, profil değişikliği) yok |
| 100 | security | `security/passkey-registration` | `navigator.credentials.create()` ile passkey kaydı | uygun-değil | — | kayıt olunacak hesap yok |
| 101 | security | `security/passkeys` | Kimlik doğrulama yönelimi, parola yerine passkey | uygun-değil | — | sayfa kimlik doğrulama yapmıyor; 96–100'ün tamamı aynı gerekçeyle kapsam dışı |
| 102 | security | `security/quick-sign-ins` | FedCM ile tek dokunuşla oturum açma | uygun-değil | — | FedCM kimlik sağlayıcı entegrasyonu ve oturum kavramı yok |
| 103 | security | `security/restrict-outbound-connections` | Giden istekleri kısıtlama (`Connection-Allowlist` / CSP `connect-src`) | kısmi | scripts/build-index.mjs:`connect-src` | scripts/build-index.mjs, index.html | `Connection-Allowlist` hiçbir tarayıcıda yok; eşdeğeri `<meta http-equiv="Content-Security-Policy" content="connect-src 'self'">` ile kuruldu — sekmeden dışarıya fetch/XHR/WebSocket/beacon çıkamıyor. Kısmi, çünkü meta ile yalnız `connect-src` verilebiliyor (script/style kaynak kısıtı satır içi stilleri kırardı) |
| 104 | security | `security/sanitize-untrusted-html` | `setHTML()`/Sanitizer API ile güvenli HTML yerleştirme | uygulandı | js/lib/guvenli-html.js:`setHTML`<br>js/lib/guvenli-html.js:`kisitliAyristir`<br>js/components/sepet.js:`guvenliYaz` | js/lib/guvenli-html.js, js/components/sepet.js, js/components/yapilandirici.js | HTML üreten tüm çağrılar `guvenliYaz()`'dan geçiyor: Sanitizer API varsa `element.setHTML()`, yoksa izin listeli ayrıştırıcı (`innerHTML` yedeği bilinçli olarak yok). Tarayıcı testi: `<script>`/`onerror`/`onclick`/`javascript:` href/`position:fixed` stil → hepsi düştü, XSS tetiklenmedi |
| 105 | security | `security/secure-external-subresources` | SRI, CORS, `referrerpolicy`, `rel="noopener noreferrer"` | uygulandı | scripts/build-index.mjs:`noopener noreferrer`<br>scripts/build-index.mjs:`name="referrer"` | scripts/build-index.mjs, index.html | Sayfada üçüncü taraf script/CSS/font yok (SRI/CORS uygulanacak alt kaynak yok); dış `<a>` bağlantılarının tamamına `rel="noopener noreferrer"` (18 tamamlandı) + `<meta name="referrer" content="strict-origin-when-cross-origin">` eklendi → dış siteye yol/sorgu sızmıyor |
