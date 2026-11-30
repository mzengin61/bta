# AGENTS.md

> Bu dosya, bu depoda çalışan **tüm kodlama ajanları** (Claude Code, Codex, Cursor, Gemini CLI, Copilot, Windsurf, Aider, …) için tek giriş noktasıdır.
> `CLAUDE.md`, `GEMINI.md`, `.cursor/rules` gibi dosyalar buraya **işaret eder**; kural tekrarı yapmaz.

**Proje:** `__PROJECT_NAME__` — modern web standartlarıyla geliştirilen bir web sitesi/web uygulaması.
**Son güncelleme:** 2026-11-30 · **Versiyon:** 1.0

---

## 0. TL;DR — Ajan için 10 altın kural

1. **Önce oku, sonra kodla.** Değişiklikten önce ilgili dosyayı ve `MEMORY.md`'deki notları oku.
2. **Semantik HTML her zaman ilk tercih.** `<div>` yerine `<button>`, `<dialog>`, `<details>`, `<search>`, `<nav>`, `<label>`.
3. **Platform > kütüphane.** Bir davranışı tarayıcı zaten yapıyorsa (modal, popover, validation, animasyon, tarih formatlama) JS kütüphanesi ekleme.
4. **Bağımlılık eklemeden önce sor.** Yeni `npm` paketi = gerekçe + boyut + alternatif notu (`DECISIONS.md`).
5. **Erişilebilirlik opsiyonel değil.** Klavye ile gezilemeyen veya kontrastı düşük UI merge edilmez. → `ACCESSIBILITY.md`
6. **Performans bir bütçedir.** JS ≤ 170 KB gzip, LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. → `PERFORMANCE.md`
7. **Web guidance skill'ini kullan.** UI/CSS/client-side JS işine başlamadan `npm run guide search "<konu>"` ile guide bul, `retrieve` ile oku. → `docs/skills.md`
8. **Değişikliği test et.** En az bir manuel senaryo + varsa otomatik test (`TESTING.md`).
9. **Dokümanı kodla birlikte güncelle.** Kod değiştiyse ilgili `.md` aynı işte güncellenir; `npm run check:docs` temiz olmadan iş bitmez (§7).
10. **Sessiz tahmin yapma.** Belirsizsen `ask_user`/issue ile sor; varsayım yaptıysan `MEMORY.md`'ye "Varsayım" olarak yaz.

---

## 1. Doküman haritası (neyi nerede arayacaksın)

| Konu | Dosya | Ne zaman okunur |
|---|---|---|
| Tasarım dili, token, tipografi, renk, motion | `DESIGN.md` | Her UI işinde |
| Teknoloji seçimi, klasör yapısı, komutlar | `STACK.md` | Kurulum, yeni modül, dosya yeri ararken |
| Kod stili, isimlendirme, git akışı, PR | `CONVENTIONS.md` | Her commit öncesi |
| Erişilebilirlik kuralları ve kontrol listesi | `ACCESSIBILITY.md` | UI eklerken ve review'da |
| Core Web Vitals, bütçe, görsel/font stratejisi | `PERFORMANCE.md` | Sayfa/asset eklerken |
| SEO, meta, structured data, i18n | `SEO.md` | Route/meta eklerken |
| Güvenlik, CSP, XSS, form işleme | `SECURITY.md` | Kullanıcı girdisi, 3P script, auth |
| Test stratejisi | `TESTING.md` | Kod yazarken ve merge öncesi |
| Mimari kararlar (ADR benzeri kayıt) | `DECISIONS.md` | Yeni teknoloji/pattern seçerken |
| Sürüm geçmişi | `CHANGELOG.md` | Release'de |
| **Ajan hafızası** (öğrenilenler, tuzaklar, varsayımlar) | `MEMORY.md` | Her oturum başında |
| Modern web skill'leri (Chrome) | `skills/` | UI/CSS/JS işlerinde |
| Son çapraz denetim raporu (bulgular + açık işler) | `AUDIT-2026-11-30.md` | Yapıyı değiştirmeden önce |
| **Uygulama kodu** | `web/` — modüler yapı (CSS/JS ayrı, fiyatlar tek dosyada). Rehber: `web/README.md` | Kod yazarken |

Okuma sırası (yeni oturum): `AGENTS.md` → `MEMORY.md` → ilgili konu dosyası → `docs/architecture.md`.

---

## 2. İş akışı (zorunlu sıra)

```
ANLA  →  PLAN  →  GUIDANCE  →  UYGULA  →  DOĞRULA  →  KAYDET
```

1. **ANLA** — Görev tanımı net mi? Hangi dosyalar etkilenecek? Eksik bilgi varsa sor.
2. **PLAN** — 3–7 maddelik plan çıkar. 5+ dosya veya yeni bağımlılık varsa kullanıcıya göster.
3. **GUIDANCE** — HTML/CSS/client-side JS dokunulacaksa `skills/modern-web-guidance` skill'ini çalıştır (`docs/skills.md`). Chrome extension ise `skills/chrome-extensions`.
4. **UYGULA** — Küçük, odaklı diff. Aynı PR'da ilgisiz refactor yapma. Mevcut stili taklit et.
5. **DOĞRULA** — `npm run check` (preflight + check:offline + lint + typecheck + test + build). `check:offline` = docs + contrast + **web**. Bağımlılık kurulmamışsa `npm run check:offline` (docs + contrast) yine de çalışır. UI ise viewport + klavye + reduced-motion kontrolü.
6. **KAYDET** — Kalıcı bilgi (komut, tuzak, karar) `MEMORY.md`/`DECISIONS.md`'ye; kullanıcıya ne değişti + nasıl doğrulanır.

---

## 3. Sert kurallar (ihlali review'da reddedilir)

- ❌ `innerHTML =` ile kullanıcı/3P verisi basma → `SECURITY.md` (sanitize veya DOM API).
- ❌ Modal için elle `position: fixed` + focus trap yazma → `<dialog>` + `showModal()`.
- ❌ Tooltip/menü için `mousedown` dinleyicili custom JS → `popover` attribute (+ `interestfor`/`commandfor` destekliyse).
- ❌ `[hidden]` + `display:flex` çakışması; `visibility`/`opacity` ile "gizleme" (focusable kalır) → `display:none`, `inert` veya `hidden`.
- ❌ Sabit `px` tabanlı tipografi/boşluk (erişilebilirlik zoom'unu kırar) → `rem` + `clamp()`.
- ❌ Animasyonda `prefers-reduced-motion` yok sayma.
- ❌ `!important` ile cascade dövüşü; `@layer` kullan.
- ❌ İkon-only butonda erişilebilir ad yok (`aria-label` veya görsel gizli metin).
- ❌ 3P script'i sınırsız/permission'sız ekleme (CSP + SRI + `defer`).
- ❌ Secret/anahtar client bundle'a gömme.
- ❌ Testleri silerek/`skip`'leyerek "yeşil" yapma.

---

## 4. Tarayıcı destek politikası (Baseline)

Projenin varsayılanı: **Baseline Widely available = fallback'siz kullan; Baseline Newly available = feature-detect + zarif degradasyon; Baseline limited = progressive enhancement.**

- Hedef: son 2 sürüm Chrome/Edge/Firefox/Safari + iOS Safari 16.4+.
- Fallback kuralı: ≤ 20 satır, harici bağımlılık yok, `@supports` / `if ('x' in y)` ile.
- Polifill yalnızca `DECISIONS.md`'de onay kaydı varsa.
- Kullanıcı farklı bir hedef verdiyse (örn. "Safari 17.4+", "polyfill yok") o politika bu dosyayı ezer — `MEMORY.md`'ye yaz.

---

## 5. Komutlar

```bash
npm install          # bağımlılıklar
npm run dev          # yerel geliştirme (http://localhost:5173)
npm run preflight    # ortam kontrolü: node sürümü, node_modules, lockfile, git
npm run check        # preflight + check:offline (docs+contrast+web) + lint + typecheck + test + build (merge öncesi zorunlu)
npm run check:offline # bağımlılık gerektirmeyen denetimler (docs + contrast + web)
npm run check:docs   # doküman tazeliği/tutarlılığı denetimi (bayat bilgi avı)
npm run check:contrast # DESIGN.md token'larının WCAG kontrast denetimi
npm run test         # birim/entegrasyon testleri
npm run build        # üretim derlemesi
npm run perf:budget  # build sonrası boyut bütçesi (PERFORMANCE.md §2)
npm run preview      # üretim derlemesini yerelde izle
npm run guide search "modal dialog"   # offline guide arama (Node ≥ 20, rg gerekmez)
npm run guide retrieve <id>           # guide'ı tam oku
npm run guide:index  # GUIDE-INDEX.md'yi yeniden üret
```

> Gerçek komutlar `STACK.md` §6 ile senkron tutulur. Script yoksa uydurma — `package.json`'a bak.

---

## 6. Ajan davranış sözleşmesi

- **Dil:** Kullanıcı Türkçe yazıyorsa açıklamalar Türkçe; kod, değişken adı, commit mesajı ve doküman başlıkları İngilizce/Türkçe karışık olabilir — mevcut dosyaya uy.
- **Küçük diff:** Bir görev = bir amaç. Fırsatçı refactor yapma; önerip bekle.
- **Yorum:** "Ne" değil "neden" yaz. Ölü kod bırakma.
- **Belirsizlik:** İki makul yol varsa kısa bir öneriyle sor; üçten fazla dosyayı etkileyecekse plan onayı al.
- **Doğrulama dürüstlüğü:** Çalıştırmadığın testi "geçti" deme. Doğrulayamadığın şeyi açıkça belirt.
- **Geri dönüş:** Riskli değişiklikleri ayrı commit'te ve `git revert` ile geri alınabilir tut.
- **Kayıt:** Oturum sonunda `MEMORY.md` "Oturum notları"na 1–3 satır ekle.

---

## 7. "Her işten sonra" doküman güncelleme protokolü

Bayat bilgi, yanlış koddan daha pahalıdır: ajan yanlış bilgiyi güvenle tekrarlar. Bu yüzden her iş şu 4 adımla kapanır:

| Adım | Ne | Nerede |
|---|---|---|
| 1. **Etki haritası** | Değişiklik hangi dokümanı etkiliyor? (komut → `STACK.md`+`AGENTS.md`, kural → ilgili konu dosyası, karar → `DECISIONS.md`) | — |
| 2. **Güncelle** | Aynı iş içinde, ayrı "sonra yaparım" yok | ilgili `.md` |
| 3. **Denetle** | `npm run check:docs` → HATA varsa bitirilmez; UYARI'ları gerekçelendir | betik |
| 4. **Kaydet** | `MEMORY.md` §8 oturum notu (`[YYYY-MM-DD] ne yapıldı`) + gerekiyorsa `CHANGELOG.md` | 2 dosya |

Otomatik denetimin yakaladığı 5 sınıf: **kırık referans**, **tanımsız komut**, **env uyuşmazlığı**, **çelişkili bilgi** (aynı konu iki dosyada farklı), **tazelik** (MEMORY tarihi kod değişikliğinden eski).

Kural: Bir bilgi iki yerde yazılıyorsa **biri diğerine link verir**, kopyalanmaz. Tek doğru kaynak ilkesi.

**Silinmiş dosyadan bahsetmek:** `<!-- removed:start -->` … `<!-- removed:end -->` bloğu içine al (CHANGELOG/MEMORY tarihçesi).
**Henüz olmayan dosyadan bahsetmek:** `<!-- planned:start -->` … `<!-- planned:end -->` bloğu içine al (yol haritası, backlog).
Blok dışında var olmayan dosyaya referans = `check:docs` HATASI. Örnek/antipattern gösterimleri için satırda `örnek:` / `❌` belirteci yeterlidir.

## 8. Bu dosya nasıl güncellenir

- Yeni bir kalıcı kural → ilgili konu dosyasına, sonra buradaki TL;DR'ye tek satır.
- Bu dosya **≤ 200 satır** kalmalı. Detay konu dosyalarına taşınır.
- Değişiklik `CHANGELOG.md`'ye "docs" olarak işlenir.
