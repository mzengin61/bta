# ACCESSIBILITY.md — Erişilebilirlik Standardı

> Hedef: **WCAG 2.2 AA** uyumu. Bu dosya test edilebilir kurallar içerir; "olabildiğince" ifadesi yok.

---

## 1. Temel ilkeler (POUR)

Algılanabilir · Kullanılabilir · Anlaşılabilir · Sağlam. Semantik HTML bu dördünün %80'ini bedava verir — bu yüzden `<div>`+ARIA'dan önce doğru element aranır.

## 2. Yapı ve landmark'lar

- Sayfada bir `<main>`, bir `<h1>`. Başlık seviyeleri atlanmaz.
- `header`, `nav`, `main`, `footer` landmark'ları; birden fazla `nav` varsa `aria-label`.
- "İçeriğe atla" bağlantısı ilk odaklanabilir öğe (`skip link`).
- Liste görünen şey → `<ul>/<ol>`; tablo verisi → `<table>` + `<caption>` + `<th scope>`.
- Dil: `<html lang="tr">`; dil değişen parça → `lang` attribute.

## 3. Klavye

- Tüm işlevler klavyeyle erişilebilir; fare-only handler yok.
- Tab sırası görsel sırayla uyumlu; pozitif `tabindex` yasak.
- `:focus-visible` görünür ve 2 px+ / 3:1 kontrastlı; `outline: none` yalnızca yerine görünür stil konursa.
- Bileşen davranışları: `Esc` kapatır, `Enter/Space` etkinleştirir, oklar liste/tab içinde gezinir, modalda odak tuzağı (`<dialog>` bunu bedava verir).
- Sticky header + anchor link: `scroll-padding-top` ayarla.

## 4. Erişilebilir adlar

- Her etkileşimli öğenin adı var: görünür metin > `aria-label` > `aria-labelledby`.
- İkon-only buton: `aria-label` + `title` gerekmez (tooltip ayrı).
- Bağlantı metni bağlamsız da anlamlı ("Devamını oku" yerine "Fiyatlandırmayı oku").
- Görsel: `alt` anlamlı ve kısa; dekoratif → `alt=""`.
- SVG: dekoratif → `aria-hidden="true"` + `focusable="false"`; anlamlı → `role="img"` + `<title>`.

## 5. Formlar

- Her alanın görünür `<label for>` bağlantısı (placeholder label değildir).
- Zorunlu alan: `required` + görsel işaret + `aria-required` (attribute yeterli).
- Hata: alanla ilişkili metin (`aria-describedby`), `aria-invalid="true"`, özet listede bağlantı. Hata mesajı **ne + nasıl düzeltilir**.
- Hata duyurusu `role="alert"` veya focus'u ilk hatalı alana taşı.
- `autocomplete` doğru token'lar (`email`, `given-name`, `one-time-code`, `street-address`), `inputmode` mobil klavye için.
- Grup: `<fieldset><legend>`. Checkbox/radio'da tıklama alanı label ile genişletilir.
- Oturum zaman aşımı varsa uyarı + uzatma imkânı (WCAG 2.2.1).

## 6. Renk ve kontrast

- Metin ≥ 4.5:1; büyük metin (24px / 18.66px bold) ≥ 3:1; UI bileşen sınırları ve anlamlı grafikler ≥ 3:1.
- Bilgi yalnızca renkle verilmez (hata = renk + ikon + metin).
- Karanlık mod ayrı kontrol edilir.
- `forced-colors: active` modunda `background-image` kaybolur; kenarlık/outline ile fallback ver.

## 7. Hareket ve zamanlama

- `prefers-reduced-motion: reduce` tüm animasyonları kapatır (bkz. `DESIGN.md` §6).
- 5 saniyeden uzun otomatik hareket eden içerik duraklatılabilir olmalı (carousel → `animation-play-state` + buton).
- Flash saniyede 3'ten fazla yok.
- Otomatik oynayan ses/video: `controls` + kullanıcı etkileşimi olmadan ses yok.

## 8. Dokunma ve hedefler

- Hedef boyutu ≥ 24×24 CSS px (WCAG 2.5.8); pratikte 44×44.
- Sürükleme gerektiren işlevlerin tek dokunuşla alternatifi olmalı (2.5.7).

## 9. Dinamik içerik

- Canlı bölgeler: durum mesajı `role="status" aria-live="polite"`, kritik hata `role="alert"`.
- Yalnızca ikonla dönen yükleyici: `aria-busy="true"` + metin.
- SPA route değişiminde `document.title` güncelle ve focus'u `h1`'e taşı.
- Sayfa içi içerik eklenince kullanıcının konumu bozulmasın (CLS = a11y sorunu).

## 10. Medya

- Video: `captions` (WebVTT) zorunlu; ses varsa transkript.
- Ses çalar: transkript linki.
- Hareketli GIF yerine `prefers-reduced-motion`'a uyan video.

## 11. Test araçları ve süreç

| Araç | Ne için |
|---|---|
| Lighthouse / axe DevTools | otomatik tarama (her PR) |
| `@axe-core/playwright` | CI'da regresyon |
| Klavye-only turu | Tab/Shift+Tab/Esc/ok tuşları |
| Ekran okuyucu | VoiceOver (macOS), NVDA (Windows) — en kritik 3 akış |
| %200 zoom + 320 px | reflow kontrolü |
| `prefers-reduced-motion`, karanlık mod | manuel |

**Kabul eşiği:** Lighthouse Accessibility ≥ 95, axe kritik/serious ihlal = 0.

## 12. Hızlı kontrol listesi (PR)

- [ ] Klavye ile akış tamamlanıyor, focus kayboluyor mu?
- [ ] Tüm görsellerin alt'ı, tüm butonların adı var mı?
- [ ] Form hataları duyuruluyor mu?
- [ ] Kontrast geçiyor mu (normal + karanlık)?
- [ ] Animasyon reduced-motion'da duruyor mu?
- [ ] Başlık hiyerarşisi ve landmark'lar doğru mu?
