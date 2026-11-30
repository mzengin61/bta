# GUIDE-UYGULAMA.md — 214 guide'ın sırayla uygulanma günlüğü

Kaynak: `skills/modern-web-guidance` (214 guide, 17 kategori) · Sıra: `GUIDE-INDEX.md`
Kayıt: `web/docs/GUIDE-KAPSAM.md` · Denetim: `npm run check:guides`

## Nasıl ilerliyoruz

Her turda **5 guide** (bir grup) ele alınır:

1. **OKU** — guide dosyası baştan sona okunur (`skills/modern-web-guidance/guides/<slug>.md`).
2. **ÖLÇ** — mevcut kodun durumu ölçülür (statik + tarayıcı).
3. **UYGULA** — yalnız *gerekli ve uygun* olanlar koda girer.
4. **KANITLA** — her "uygulandı" kaydı için kodda aranan bir desen yazılır
   (`dosya:desen` veya tarayıcı denetimi `audit:<ad>`).
5. **DOĞRULA** — `npm run check:guides` + `npm run audit:web` + referans paritesi
   (yükseklik, metin, 30 etkileşim kontrolü, 0 konsol hatası).

> Kural: Kanıtı bulunamayan kayıt **KANITSIZ** sayılır ve denetim kırmızı verir.
> Bir guide "uygulandı" diyorsa kodda izi vardır; "uygun-değil" diyorsa gerekçesi yazılıdır.

## Durum

| Grup | Guide aralığı | Kategoriler | Durum |
|------|---------------|-------------|-------|
| 1 | 1–5 | accessibility(4) · built-in-ai(1) | ✅ 4 uygulandı · 1 uygun-değil |
| 2 | 6–10 | built-in-ai(4) · css(1) | ✅ 1 uygulandı · 4 uygun-değil |
| 3 | 11–15 | css(3) + … | 🔄 sürüyor |

## Grup 1 — accessibility çekirdeği (guide 1–5)

Guide 1 (`accessibility/accessibility`) baştan sona okundu; sayfada **7 gerçek boşluk** bulundu ve kapatıldı:

| Bulgu | Önce | Sonra |
|-------|------|-------|
| Canlı bölge | Toast görsel bir kutuydu, ekran okuyucu duyurusu yoktu | `js/lib/bildirim.js`: tek `polite` + tek `assertive` bölge, `aria-atomic` |
| Başlık sırası | `h1 → h3` atlaması ("Ölçü & Fiyat Kataloğu") | `h2` (5 başlık, atlama yok) |
| Dekoratif SVG | 3 SVG adsız ve erişilebilirlik ağacında | `aria-hidden="true"` (96 SVG · 95 gizli · 1 `role="img"`) |
| Yasal pencere adı | `aria-label="Bilgilendirme"` (her metinde aynı) | `aria-labelledby` → görünür `h2` |
| Hedef boyutu | Ölçülmemişti | 24×24 asgari; `.ll button` 56 px alt sınırını **ezmeden** (footer 2486 px korunuyor) |
| Üretilmiş içerik | — | `::before/::after` ile anlam taşınmıyor; dekorasyon DOM'da `aria-hidden` |
| OS metin ölçeği | `meta` yok | `<meta name="text-scale" content="scale">` + rem tabanlı ölçek |

Guide 2 (`accessible-error-announcement`): `js/bta/hata-bildirimi.js` — `:user-invalid` ↔ `aria-invalid`
eşlemesi, `aria-describedby` yalnız hata görünürken, 500 ms gecikmeli kibar duyuru, `invalid`/`reset`
kenar durumları. Sayfada form olmadığı için bugün sessiz bekler (sipariş formu eklenince hazır).

Guide 3 (`accessible-generated-content`): `content` ile etiket/durum taşınmıyor; kural `css/base.css`
başında belgelendi, dekoratif işaretler DOM'da + `aria-hidden`.

Guide 4 (`respect-os-text-scale`): `meta` opt-in + `rem` tabanlı tipografi; kök `font-size`
**ezilmiyor** (çift ölçekleme yok). `js/bta/metin-olcegi.js` ölçeği yalnız *okur* (%125+ ise
`data-metin-olcegi="buyuk"`).

Guide 5 (`language-detection`): **uygun-değil** — 22 GB model, 16 GB RAM, Windows/macOS/ChromeOS
gerektiriyor; statik fiyat listesinde kullanım amacı yok. Gerekçe kayıtta.

## Grup 2 — AI yüzeyleri kapalı, CSS'e giriş (guide 6–10)

Guide 6–9 (Language Model, Prompt API, Summarizer, Translator): **uygun-değil** — aynı donanım
eşiği (22 GB / 16 GB RAM) ve sayfada üretken metin ihtiyacı yok. `audit:no-ai` tarayıcıda bu
API'lerin hiçbirinin bulunmadığını doğrular; ileride eklenirse denetim kırmızı verir.

Guide 10 (`animate-to-intrinsic-sizes`): menü alt listesi artık `hidden` ile **anlık** değil,
`block-size: 0 → auto` geçişiyle açılıyor. `interpolate-size: allow-keywords` yalnız `tokens.css`te.
Kapanışta `data-kapali` → geçişler bitince `hidden` (erişilebilirlik ağacından çıkar);
`prefers-reduced-motion` açıkken geçiş yok. Ölçüm: 91 px (80 ms) → 283 px (500 ms), konsol hatası 0.

## Grup 3 — koşullu CSS, durum seçicileri, yerleşim (guide 11–15)

Guide 11 (`atrule-support-conditionals`): özellik düzeyinde koşullama (`@supports (text-wrap: pretty)`),
`@supports at-rule()` **kullanılmadı** (zaten desteklenmeyen kural yok sayılır — guide'ın uyardığı anti-desen).
Her koşullu bloğun **önce yedeği** yazıldı.

Guide 12 (`design-token-reactivity`): `--bta-yogunluk` üst kaptan gelir, `@container style()` ile
kart yoğunluğu değişir — token tepkisel, sınıf adı üretilmiyor.

Guide 13 (`dynamic-sibling-styling`): `sibling-index()` ile renk swatch'ları 12 ms arayla beliriyor;
desteklenmeyen tarayıcı için `transition-delay: 0ms` yedeği var (sessiz düşme yok).

Guide 17 (`design-token-reactivity`): `--bta-yogunluk` üst kaptan gelir, `@container style()` ile
kart yoğunluğu değişir — token tepkisel, sınıf adı üretilmiyor.

Guide 18 (`dynamic-sibling-styling`): `sibling-index()` ile renk swatch'ları 12 ms arayla beliriyor;
desteklenmeyen tarayıcı için `transition-delay: 0ms` yedeği var (sessiz düşme yok).

Guide 12 (`calculate-with-intrinsic-sizes`): `calc-size(fit-content, min(size + 0.25rem, 100%))`
fiyat etiketinde; öncesinde düz `inline-size: fit-content` yedeği (MANDATORY). Kısa metin olduğu
için satır kırılmıyor → ölçü paritesi korunuyor.

Guide 13 (`child-state-based-styling`): seçili kart biçimi `:has(.status-indicator.bg-secondary)`
ile çocuk durumundan türetilir. **İlk denemede** fiyat kutusuna kenarlık + “Yapılandır” çağrısını
`opacity: 0` ile gizleyen kurallar yazılmıştı; referansta böyle bir görünüm **yok** → geri alındı,
yerine yalnız `outline-color` (görünmez) bırakıldı. Ders: `:has()` pariteyi değiştirmemeli.

Guide 14 (`content-based-styling`): `:not(:has(.bta-price-box))` ile fiyatı olmayan kartın
yerleşimi içeriğe göre sadeleşir (yalnız `gap`).

Guide 15 (`css-layout`): `container: baslik / inline-size` + `clamp(21px, 6cqi, 34px)`.
**İki tur düzeltme**: (1) `8cqi` başlığı 28.6 px'e büyüttü → belge 4906 px (ref 4263);
(2) fazladan yazılan `.bta-price-list-title` bloğu özgün kuralı ezdi (21 px). Son hâl: ölçüldü
21.48 px vs ref 21.45 px, belge 4263 px. Ayrıca `#boxSizeList`'i grid'e çevirme denemesi
(flex konteyner) 643 px şişirdi → geri alındı.

## Grup 4 — CSS mimarisi, akışkan ölçek, dönüşümler (guide 16–20)

Guide 16 (`css`): `@scope ([data-theme='dark']) to ([data-theme='light'])` ile tema sınırı —
iç içe temalarda `:not()` yaklaşımı yanlış sonuç veriyordu. Global reset yok (katmanlar korunuyor).

Guide 19 (`fluid-scaling`): `clamp()` yedeği `vw` ile, asıl değer `@supports (font-size: 1cqi)`
içinde `cqi`. Min/maks oranı 21/34 = 1.62 (guide sınırı 2.5).

Guide 20 (`individual-transform-properties`): kart/düğmelerde `translate`/`scale` ayrı özellikler;
MANDATORY kimlik dönüşümü (`translate: 0 0; rotate: 0deg; scale: 1`) temel durumda tanımlı,
`prefers-reduced-motion` altında sıfırlanıyor.

## Grup 5 — kırpma, fonksiyonlar, konteyner (guide 21–25)

Guide 21 (`overflow-clipping-control`): kart `overflow: clip` + `overflow-clip-margin: 2px`
(odak halkası kırpılmasın); yedek `overflow: hidden`.

Guide 22 (`reduce-style-repetition`): `@function --akiskan-olcek(...)` — tekrar eden `clamp()`
tek yerde. MANDATORY: fonksiyondan önce düz `clamp()` yedeği.

Guide 23 (`responsive-design`): sabit kırılma noktası eklenmedi; `flex-wrap: nowrap` ile mevcut
akış korundu. (Denenen `flex-wrap: wrap` + `flex: 1 1 auto` 28→643 px şişirdi, geri alındı.)

Guide 24 (`selector-atrule-combinations`): birleşik filtre `--bta-kutu-olcu` custom property'sinde
toplanır; `@container (min-width: 30rem)` yalnız bu değeri değiştirir.

Guide 25 (`size-aware-styling`): `container-type: inline-size` + `@container (min-width: 20rem)`.

## Doğrulama (grup 3–5 sonu)

`npm run check:offline` → 25 guide kaydı · 0 kanıtsız · 0 sıra hatası.
`web/tests/parite.mjs` (yeni, kalıcı): 3 görünüm × (belge yüksekliği, `#main`, başlık font-size,
kart/svg sayısı, metin uzunluğu, header/footer, konsol hatası) + 9 etkileşim senaryosu → **tamam**.
Referans artık `web/tests/ref/bta-fiyat-paneli-v33.html` içinde dondurulmuş durumda.

## Grup 6 — anlamsal varyantlar, form yüzeyleri (guide 26–30)

Guide 26 (`style-parent-with-has`): **uygun-değil** — sayfada `<form>`/`<input>` yok; ölçü ve renk
seçimi düğme ızgarası, doğrulama akışı `js/bta/hata-bildirimi.js` içinde odak + `aria-live` ile.

Guide 27 (`usage-aware-component-variations`): `--bta-baglam` bayrağı kapsayıcıda (`katalog`/`sepet`/
`menu`); bileşen `@container style()` ile kendi kendine uyum sağlar. `container-type` **eklenmedi**
(guide: style query için gerekmez). Parite: belge yüksekliği ve etkileşimler değişmedi.

Guide 28–30 (`animated-select-picker`, `autofill-address-form`, `autofill-highlight-inputs`):
**uygun-değil** — sayfada `<select>` ve otomatik doldurulabilir form alanı bulunmuyor; sipariş
WhatsApp üzerinden ilerliyor. Üçü de gerçek bir form yüzeyi eklendiğinde yeniden değerlendirilecek.

## Grup 7 — form yüzeyleri (guide 31–35)

Beşi de **uygun-değil**: sayfada `<input>`, `<select>`, `<textarea>` **hiç yok** (ölçüldü: 0/0/0).
Ödeme, oturum açma, kayıt, markalı denetim ve markalı seçici yüzeyi bulunmuyor; sipariş WhatsApp
üzerinden ilerliyor. Gerçek bir form eklendiğinde bu beş guide yeniden değerlendirilecek.

## Grup 8 — form semantiği ve denetim düzeni (guide 36–40)

Guide 36, 37, 39, 40: **uygun-değil** — `<select>`, metin alanı, zorunlu alan ve özel Enter
gönderimi yok.

Guide 38 (`forms`): sayfa form içermese de guide'ın **seçim denetimi** ve **durum bildirimi**
bölümleri doğrudan uygulanabilir. Seçili ölçü kartı, renk swatch'ı ve adet çipi artık
`aria-pressed` taşıyor; renk ızgarası `role="group"` + `aria-label` ile adlandırıldı.
**Görünür çıktı değişmedi** (parite: 4263/3110/2719 px, 9/9 etkileşim, `audit:web` 10/10).

## Grup 9 — denetim düzeni ve switch (guide 41–45)

Guide 41–44 (`rich-media-picker`, `select-menu-interaction`, `slider`, `sms-otp-form`):
**uygun-değil** — `<select>`, kaydırıcı ve OTP akışı yok.

Guide 45 (`switch`): çekmecedeki tema anahtarı `role="switch"` + `aria-checked` taşıyor.
Tarayıcıda doğrulandı: **Space** ve **Enter** ikisi de durumu değiştiriyor, odak halkası
`solid 2px` (WCAG 1.4.11). Değişiklik yapılmadı; durum zaten doğruydu, yalnız kanıtlandı.

## Grup 10 — HTML semantiği ve özel öğeler (guide 46–50)

Guide 46–49 (`validate-input-after-interaction`, `accessible-web-components`, `custom-elements`,
`form-associated-custom-elements`): o gün **uygun-değil** — 46'da doğrulanan alan yok (kalıcı);
47–49 için özel öğe yoktu. **Grup 11'de bu karar değişti** (aşağıya bak).

Guide 50 (`html`): doctype, `lang="tr"`, 1 `h1` + 5 `h2` (atlama yok), 3 adlandırılmış `nav`,
`main`/`header`/`footer` landmark'ları, `<dialog>` (2), `inert` ile odak sınırı, dekoratif SVG'ler
`aria-hidden` (96 svg · 95 gizli · 1 adlı). Hepsi `audit:web` ile ölçüldü.

## Grup 11 — özel öğe katmanı (guide 51–55)

Guide 52–54 **uygulandı**: `js/components/rozet.js` → `<bta-rozet>` özel öğesi.
Gerekçe (guide 54'ün testi): bileşen **kilitli durum** taşıyor (tema açık/kapalı), durumu
**yansıtıyor** (`data-durum` → `:host([data-durum])` stil kancası) ve **kendi olayını** yayınlıyor
(`bta-rozet-degisim`). Üçü birlikte, yerleşik `<span>` + CSS ile elde edilemez.
Uygulama ayrıntıları: şablon modül düzeyinde bir kez + `cloneNode`, `attachShadow({mode:'open'})`,
`observedAttributes` define anında tanımlı, `connectedCallback`'te tek seferlik kurulum,
`disconnectedCallback`'te `disconnect()` (sızıntı yok), `connectedMoveCallback` boş (taşımada
yeniden kurulum yok), tema yalnız `--bta-*` özel özellikleriyle geçiyor, `:host-context()` yok.

Guide 51 (`prerendering-custom-elements`): gerçek bir sunucu prerender'ı olmadığı için Declarative
Shadow DOM kullanılmadı; guide'ın **fail-open** kuralı uygulandı — `bta-rozet:not(:defined)`
`visibility: hidden` + 2 sn sonra açılan animasyon (script yüklenmezse içerik kaybolmaz);
`opacity: 0` tek başına kullanılmadı (WCAG 2.4.7).

**Parite:** rozet konak öğe `position: absolute; inline-size: 1px` + `aria-hidden` → görünür metin
ve yerleşim etkisi yok. Ölçüm: belge 4263/3110/2719 px (referansla aynı), 9/9 etkileşim, 0 konsol
hatası. Tarayıcıda doğrulandı: tema değişince `data-durum` `koyu` → `acik`, metin güncellendi,
`bta-rozet-degisim` olayı `{acik:true}` ile bir kez ateşlendi.

Guide 55 (`calculate-event-differentials`): **uygun-değil** — süre ölçen/formatlayan özellik yok.

## Grup 12 — JavaScript çekirdeği (guide 56–60)

Guide 56, 57, 59, 60 (Temporal ailesi): **uygun-değil** — sayfada tarih, zamanlanmış etkinlik,
ns hassasiyetli zaman damgası ve alternatif takvim yok. `Temporal` yalnız bunlar için gerekir.

Guide 58 (`js`): üç somut iyileştirme, görünür çıktı değişmeden:
- `sepet.adetAyarla` artık **değişmez**: `kalemler.with(index, {...})` (önce yerinde mutasyon vardı).
  Doğrulandı: eski dizi referansı değişmiyor, `ozet()` aynı sonucu veriyor.
- `sepet.olcuyaGoreGrupla()` → `Object.groupBy()`; ES2024 olmayan çalışma zamanları için
  **aynı sözleşmeyi** (null-prototype nesne) sağlayan tek geçişli yedek eklendi.
- `js/main.js` → `window` hata yakalayıcıları; bilinmeyen reddetme değerleri
  `new Error(msg, { cause })` ile zincirleniyor.
Skaler toplamlar (`adet`, `net`) bilinçli olarak `.reduce()` kaldı — guide'ın açık istisnası
("DO NOT replace .reduce() accumulators that compute scalar aggregations").

## Grup 13 — performans API'leri (guide 61–65)

Guide 61 (`batch-analytics-events`): `js/lib/analitik.js` — kuyruk + `fetchLater({activateAfter})`,
her yeni olayda önceki planlı istek `AbortController` ile iptal edilir (tek beacon); `fetchLater`
yoksa `visibilitychange`/`pagehide` anında `sendBeacon`, o da yoksa `keepalive` fetch.
**Uç nokta verilmediği için modül kapalı**: hiçbir ağ isteği üretmiyor, sayfa aynı kalıyor.

Guide 62 (`break-up-long-tasks`): `js/lib/is-zamanlayici.js` — `scheduler.yield()` (Chrome'da
doğrulandı: `typeof scheduler.yield === 'function'`), yoksa `MessageChannel` makro-görev yedeği.
`katalog-fiyatlariniSenkronla()` artık dilimli çalışıyor (4 kartta bir verim). Guide'ın uyarısı
gereği `yield` **öncelik/iptal yerine kullanılmadı** (burada ihtiyaç yok, not düşüldü).
Ölçüm: yüklemede kaydedilen uzun görev **0**.

Guide 63 (`calculate-total-foreground-time`): `js/lib/olcum.js` — MANDATORY kural uygulandı,
süre `visibility-state` performans girdilerinden hesaplanıyor (`visibilitychange` sayacı yok).
`PerformanceObserver` sekme değişiminde `bta:olcum` olayı yayınlar. Tarayıcıda okunan değer
1442 ms (gerçek ön plan süresi), konsol hatası 0.

Guide 64 (`conditional-async-dependencies`): **uygun-değil** — koşullu yüklenecek gerçek bağımlılık
yok. Bir yetenek-yoklama modülü yazıp denedim; **hiçbir dallanma tetiklenmediği için ölü koddu ve
geri aldım.** Yalan beyan etmemek için kayıt "uygulanmış" değil, gerekçeli "uygun-değil".

Guide 65 (`custom-ml-model-inference`): **uygun-değil** — model çıkarımı yok.

## Grup 14 — çizim ve ağ (guide 66–70)

Guide 67 (`defer-rendering-heavy-content`): `#main > div > section { content-visibility: auto;
contain-intrinsic-size: auto 600px }`. Tarayıcıda doğrulandı (`computed content-visibility: auto`),
belge yüksekliği değişmedi — DOM, erişilebilirlik ağacı ve Ctrl+F araması korunuyor.

Guide 68 (`defer-work-until-scroll-ends`): scroll düğmeleri artık `setTimeout` tahmini yerine
**`scrollend`** olayıyla güncelleniyor (guide: "debounced functions are notoriously unreliable").
Desteklenmeyen tarayıcı için 120 ms'lik yedek yol var. Doğrulandı: kaydırma sonrası "yukarı"
düğmesi görünür, tıklayınca `scrollY` 0.

Guide 66, 69, 70: **uygun-değil** —
66'da sayısal iş yükü yok, 69'da dekoratif görsel **dosyası** yok (logo `<img>` + data URI, LCP
adayı; arka planlar düz renk), 70'te sayfa hiç ağ isteği yapmıyor.
69 için `image-set()` ile bir degrade kuralı yazıp denedim; **kullanılmayan bir sınıf** olduğu ve
görünür çıktıyı değiştirmediği için geri aldım — denetimi memnun etmek için sahte kod bırakmak
"uygulandı" demek olurdu.

## Grup 15 — görünürlük, arka plan işi, oturum telemetrisi (guide 71–75)

Guide 71 (`detect-initial-visibility-state`): `ilkGorunurlukDurumu()` zaman çizelgesinin **ilk**
`visibility-state` girdisini okur (yürütme anındaki `document.visibilityState` yarış koşuluna açık
olduğu için kullanılmadı — guide'ın MANDATORY kuralı).

**Dürüstlük notu:** bu ortamda "arka planda yüklenen sekme" senaryosu **üretilemedi** (headless
Chromium sekme gizlemesini taklit etmiyor; CDP'de visibility override yok, `Page.setWebLifecycleState`
girdi üretmedi). Bu yüzden hesap saf fonksiyona (`girdilerdenOnPlanSuresi`) alındı ve
`web/tests/olcum.test.mjs` içinde zaman çizelgesi elle kurularak **7/7 test** ile doğrulandı:
görünür başlangıç, arka planda yüklenme (sayılmıyor), çoklu döngü, açık aralığın kapanması, boş liste.
Gerçek tarayıcıda okunan değer: ilk görünürlük `visible`, ön plan süresi ~1.3 s.

Guide 72 (`efficient-background-processing`): `contentvisibilityautostatechange` dinleniyor ve
bölüm `data-cizim-atlandi` ile işaretleniyor. Tarayıcıda doğrulandı: kaydırmadan önce tüm bölümler
`yok`, kaydırdıktan sonra `true` (olay gerçekten ateşleniyor, 10 olay). Bugün duraklatılacak ağır iş
(canvas/animasyon/polling) yok; kanca hazır.

Guide 75 (`full-session-analytics`): `oturumTelemetrisiBaslat()` — `fetchLater()` + **`pagehide`**;
`unload`/`beforeunload` dinleyicisi **yok** (bfcache uyumluluğu). Uç nokta kapalı olduğu için ağ
isteği üretilmiyor.

Guide 73, 74: **uygun-değil** — SPA görünüm geçişi ve A/B deneyi yok.

## Grup 16 — ölçüm, spekülasyon, script önceliği (guide 76–80)

**Gerçek darboğaz ölçüldü, tahmin edilmedi.** `js/lib/inp-izleme.js` ile toplanan veride
en kötü etkileşim **64 ms** çıktı; alt parçaları: giriş gecikmesi **1 ms**, işlem süresi **1 ms**,
sunum gecikmesi **62 ms**. Yani JS tarafı temiz — gecikme tamamen kare çiziminde.

Bunu azaltmak için iki deney yaptım ve **ikisini de ölçüm reddettiği için geri aldım**:
- `contain: layout paint style` (kartlarda) + `contain: content` (bölümlerde) → sunum 52 → 49 ms
  (gürültü aralığında, belge yüksekliği 4263 sabit). Kalıcı yapılmadı.
- `will-change: opacity` (bulanık tam ekran katmanlar) → 54 → 51 ms. Kalıcı yapılmadı.
Geriye kalan ~50 ms'nin kaynağı `backdrop-blur` içeren tam ekran katmanın ayrıştırılması;
bunu düşürmek görünür tasarımı değiştirmek demek olurdu (**kullanıcı kısıtı: tasarım birebir**).
Bu yüzden gecikme **kabul edildi ve belgelendi**, kozmetik olsun diye CSS eklenmedi.

Guide 76 (`identify-heavy-scripts`): `long-animation-frame` girdileri toplanıyor, script'ler
`sourceURL`'e göre gruplanıyor (`scriptOzeti()`). Bu sayfada kayıtlı uzun kare: **1 adet / 86 ms**,
içinde ağır script yok (liste boş) — yani "çok kez koşan kısa script" profili de yok.

Guide 77 (`identify-inp-causes`): INP üç alt parçaya ayrılıyor (`girisGecikmesi`, `islemSuresi`,
`sunumGecikmesi`) + kare düzeyinde stil/yerleşim süreleri. Yukarıdaki teşhis bu API ile konuldu.

Guide 78 (`improve-next-page-load-performance`): `index.html`'e `<script type="speculationrules">`
eklendi — yalnız **aynı köken**, `target=_blank`, `mailto:`, `tel:` ve `wa.me` **hariç**,
`eagerness: 'moderate'` (hover / tıklamaya başlama). `eager` seçilmedi: sayfada eşit olasılıklı
çok bağlantı var. Tarayıcıda doğrulandı: kural geçerli JSON, `HTMLScriptElement.supports('speculationrules')`
= `true`, konsol hatası 0.

Guide 79 (`interaction-paint-timing`): `interaction-contentful-paint` gözlemcisi eklendi
(`boyalar`, `etkilesimBoyalari`). **`kısmi`** işaretlendi: bu Chromium sürümünde girdi tipi yok
(`icp: false`), kod korumalı çalışıyor ama gerçek veri üretilemedi. "Uygulandı" demedim.

Guide 80 (`interactions-in-complex-layouts`): **uygun-değil** — sürükle-bırak/Kanban/veri ızgarası yok.

Guide 85 (`optimize-script-priority`): `build-index.mjs` artık `<script type="module">` etiketlerine
`fetchpriority` yazıyor — `main.js`, `katalog-fiyat.js`, `sahiplik-izi.js` → `high`;
`icons.js`, `kenar-kaydirma.js`, `whatsapp.js` → `low`. Bloklayıcı hale getirilmedi (ayrıştırma
engellenmiyor), parite bozulmadı.

## Grup 17 — medya, görsel, ön yükleme (guide 81–85)

Guide 81, 82, 83, 84: **uygun-değil** —
81'de 3B/canvas sahnesi yok (teknik çizim statik SVG), 82'de `<video>`/`<audio>` yok,
83'te görseller **data URI** olduğu için ağ isteği ve LCP görsel yarışı yok (logo için
`loading`/`decoding` zaten doğru), 84'te ön yüklenmesi gereken harici kaynak yok.

## Grup 18 — akış, containment, öncelik, gizlilik (guide 86–90)

Guide 86 (`out-of-order-html-streaming`): **uygun-değil** — sayfa statik tek HTML; sunucu tarafı
akış/şablon motoru yok, tarayıcı desteği de yok.

Guide 87 (`performance`): üç maddesi uygulandı, biri düzeltildi:
- `contain: layout style paint` → `#orderModalSheet` / `#cartModalSheet` (izole UI). Tarayıcıda
  doğrulandı: modal açılıyor, belge yüksekliği 4263 sabit, konsol hatası 0.
- `contain-intrinsic-size: auto 600px` → **`auto 37.5rem`**: guide `px` yerine `rem`/`lh`/`ch`
  öneriyor, böylece kök yazı ölçeği büyüyünce yer tutucu da büyür.
- Script stratejisi: tüm modüller `defer` (type="module"), `fetchpriority` ile kritik/yardımcı
  ayrımı (grup 16), speculation rules (grup 16).
- Kritik CSS'i satır içine alma **yapılmadı**: `check:web` gömülü `<style>` yasağı var ve
  Tailwind çıktısının tamamı ilk boyada kullanılıyor; bölmek ölçülebilir kazanç sağlamazdı.

Guide 88 (`resolution-optimized-pseudo-elements`): **uygun-değil** — sözde öğelerde görsel yok,
simgeler inline SVG.

Guide 89 (`schedule-tasks-by-priority`): `gorevZamanla()` + `arkaPlanGorevi()` / `gorunurGorev()`.
`scheduler.postTask` yoksa iptal edilebilir `setTimeout` yedeği (aynı `AbortSignal` sözleşmesi).
Node'da sıra doğrulandı: **bloklayıcı → görünür → arka**; iptal `AbortError` veriyor. Analitik
gönderimi artık `background` önceliğinde başlıyor. Not: `postTask` yalnız *başlama* sırasını
denetler; uzun işi bölmek için `isBolu()` ile birlikte kullanılıyor (guide'ın uyarısı).

Guide 90 (`privacy`): `piiTemizle()` — analitik yükündeki e-posta/telefon/11 haneli numara
maskeleniyor, `ad/isim/telefon/adres/iban/kart/tc` gibi anahtarlar `[gizlendi]` oluyor. Temizlik
**toplama anında** yapılıyor (kuyrukta bile PII durmuyor). Doğrulandı:
`{mesaj:"Bana ulaş: ali@ornek.com / 0533 960 93 91", telefon:"0533…"}` →
`{mesaj:"Bana ulaş: [e-posta] / [telefon]", telefon:"[gizlendi]"}`. Üçüncü taraf yok
(0 analytics/pixel), tema tercihi dışında depolama yok.

## Grup 19 — PWA ve güvenlik (guide 91–95)

Beşi de **uygun-değil**, gerekçeleriyle: 91–92 manifest/kurulabilir uygulama ve köken taşıma yok;
93–94 şifrelenecek/imzalanacak kullanıcı verisi ve sunucu yok (sepet yalnız bellekte, sipariş
WhatsApp üzerinden); 95 sayfa LAN/loopback'e istek yapmıyor.

## Bu turda bulunan ve düzeltilen iki altyapı hatası

1. **`GUIDE-KAPSAM.md`'de 19 ve 20 numaralı satırlar kayıptan düşmüştü.** Kodda uygulama duruyordu
   (`@supports (font-size: 1cqi)`, `translate: 0 0`), kayıt yoktu — yani rapor 95 satır gösterirken
   tabloda 93 vardı. Yeniden eklendi ve artık şu denetim var:
   `docs/GUIDE-KAPSAM.md` satır numaraları 1..N arasında **boşluksuz** olmalı.
2. **`parite.mjs` sabit port kullanıyordu** (8098/8099) ve elle başlatılmış bir sunucu varsa
   `EADDRINUSE` ile ölüyordu. Artık port `0` ile işletim sisteminden alınıyor; test kendi
   sunucusunu kurup kendi portunda koşuyor.

## Grup 20 — Passkeys (guide 96–101)

Altısı da **uygun-değil**, tek ve aynı gerekçeyle: sayfada **kullanıcı hesabı, oturum ve
sunucu tarafı kimlik katmanı yok**. Sipariş WhatsApp bağlantısıyla aktarılıyor; passkey'in
kaydedileceği hesap, listeleneceği profil ekranı, yeniden doğrulayacağı hassas işlem
bulunmuyor. 102 (`quick-sign-ins` / FedCM) da aynı nedenle kapsam dışı: kimlik sağlayıcı
entegrasyonu olmadan FedCM çağrısı yapılamaz. Bu guide'lar için sahte bir giriş yüzeyi
üretmek, erişilebilirlik ve güvenlik açısından gerçek bir kazanç sağlamaz.

## Grup 21 — Çıkan bağlantılar ve HTML güvenliği (guide 103–105)

Bu grupta üç gerçek iş çıktı.

### 103 — Giden bağlantı kısıtı · **kısmi**

Guide `Connection-Allowlist` başlığını (WICG) anlatıyor; bu API'yi **hiçbir tarayıcı
uygulamıyor**. Bugün çalışan eşdeğeri CSP: `scripts/build-index.mjs` artık `<head>`e

```html
<meta http-equiv="Content-Security-Policy" content="connect-src 'self'">
```

yazıyor. Sonuç: sekmedeki hiçbir `fetch`/XHR/WebSocket/`sendBeacon` dış kökene gidemez —
analitik kuyruğunun dışarı sızma kanalı kapanır. **Kısmi** işaretlendi, çünkü meta ile
yalnız `connect-src` verilebiliyor: `script-src`/`style-src` kısıtı satır içi stilleri ve
`<style>` üretimini kıracağı için bilinçli olarak eklenmedi. Aynı nedenle `frame-ancestors`
(CSP meta'da yok sayılır) eklenmedi.

### 104 — Güvenilmeyen HTML · **uygulandı**

Yeni modül `js/lib/guvenli-html.js`. HTML üreten tüm çağrılar tek kapıdan geçiyor:

- `guvenliYaz(hedef, markup)` → Sanitizer API varsa **`element.setHTML()`**
  (context'e duyarlı, tarayıcı hızında). Yoksa **kısıtlı ayrıştırıcı** devreye girer:
  yalnız izinli etiket/öznitelik kümesi üretilir, metin düğümleri `textContent` ile yazılır.
- `innerHTML` "temizleme" yedeği **bilinçli olarak yok** — temizleme yerine doğrudan güvenli
  DOM kuruluyor; yanlış yapılandırılmış bir temizleyici en sık görülen XSS kaynağıdır.
- `js/components/sepet.js` (sepet satırı şablonu + iki bilgi çubuğu metni) ve
  `js/components/yapilandirici.js` (renk uyarısı) `innerHTML`'den çıkarıldı.

Doğrulama (gerçek Chromium, `setHTML` olmayan yol zorlanarak):

| Girdi | Sonuç |
| --- | --- |
| `<script>window.__xss=1</script>` | düğüm yok, `window.__xss` → `yok` |
| `<img src=x onerror=…>` | düğüm yok (izin listesinde değil) |
| `<p onclick=…>` | `<p>` kalır, `onclick` düşer |
| `<a href="javascript:…">` | `href` düşer |
| `<span style="position:fixed">` | stil düşer |
| `<span style="background-color:#c9a06b">` | stil kalır (renk swatch'ı) |
| `<a href="https://ornek.com">` | kalır |

Üstüne `web/tests/guvenli-html.test.mjs` (4/4) eklendi: stil/baglantı ön kontrolleri ve
üretilen şablonlarda `<script>` / `on*=` bulunmaması.

### 105 — Dış alt kaynak güvenliği · **uygulandı**

Sayfada **0 üçüncü taraf alt kaynak** var (harici script/CSS/font/CDN yok) — yani SRI ve
CORS'un uygulanacağı yüzey yok. Gerçek iş çıkan bağlantılardaydı:

- Tüm dış `<a href="https://…">` etiketlerine **`rel="noopener noreferrer"`** — 18 tanesi
  tamamlandı (WhatsApp, Facebook, yasal metinler). `noopener` `window.opener` üzerinden
  yönlendirme saldırısını, `noreferrer` referrer sızıntısını kapatıyor.
- `<meta name="referrer" content="strict-origin-when-cross-origin">`: aynı kökende tam URL,
  dışarıda **yalnız köken** — dış siteye sayfa yolu/sorgusu gitmiyor.

Üretici çıktısı: `dış bağlantı rel'i tamamlanan: 18`.
