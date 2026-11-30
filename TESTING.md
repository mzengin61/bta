# TESTING.md — Test Stratejisi

> Prensip: **piramit** — çok birim, orta entegrasyon, az E2E; ama kullanıcı akışları E2E ile korunur.

---

## 1. Katmanlar

| Katman | Araç | Kapsam | Hedef |
|---|---|---|---|
| Birim | Vitest | saf fonksiyonlar, formatlayıcılar, reducer'lar | hızlı, ms |
| Bileşen/DOM | Vitest + jsdom (`happy-dom`) / Testing Library | render, etkileşim, a11y attribute'ları | s |
| E2E | Playwright | kritik akışlar, gerçek tarayıcı | dk |
| Görsel regresyon | Playwright screenshot | tasarım sistemi bileşenleri | dk |
| A11y | `@axe-core/playwright` | her ana sayfa | s |
| Performans | Lighthouse CI | ana şablonlar | dk |

## 2. Ne test edilir (öncelik sırası)

1. **Para/güvenlik/kritik iş mantığı** — her dal.
2. **Form doğrulama ve hata yolları** (happy path değil, hata yolu).
3. **Navigasyon / kritik kullanıcı akışları** (E2E): ana sayfa → ürün → sepet → form gönder → onay.
4. **Erişilebilirlik** regresyonu (axe).
5. **Görsel regresyon** — yalnızca tasarım sistemi bileşenleri.

## 3. Test yazma kuralları

- Test adı davranışı anlatır: `it('boş e-posta gönderildiğinde hata gösterir')`.
- Arrange–Act–Assert; tek davranış/tek test.
- Uygulama detayına değil **çıktıya** bağlan (`data-testid` son çare, önce rol/label sorgusu).
- Snapshot testi yalnızca küçük, stabil çıktılarda; büyük HTML snapshot'ı yasak.
- Dış ağ mock'lanır (MSW veya `vi.stubGlobal('fetch', …)`); gerçek API'ye test gitmez.
- Zaman/rastgelelik enjekte edilir (`vi.useFakeTimers()`, seed).
- Test verisi deterministik, sabit tarih (`2026-11-30` gibi sabitler kullan).

```ts
// örnek: Vitest
import { describe, it, expect } from 'vitest';
import { formatPrice } from './format-price';

describe('formatPrice', () => {
  it('kuruşu iki hane ile TRY olarak biçimlendirir', () => {
    expect(formatPrice(1234.5, 'TRY', 'tr-TR')).toBe('₺1.234,50');
  });
});
```

## 4. E2E kuralları (Playwright)

- Kritik akış sayısı 5–10'u geçmesin; her akış tek dosya.
- `baseURL` env'den; testler paralel çalışabilir (state izolasyonu).
- Seçiciler: `getByRole`, `getByLabel`, `getByText`; CSS class'a bağlanma.
- Flaky testler karantinaya alınır (`test.fixme` + issue), sessizce silinmez.
- Görsel testte `maxDiffPixelRatio: 0.01`, font yüklemesi beklenir (`document.fonts.ready`).

```ts
import { test, expect } from '@playwright/test';
test('iletişim formu gönderilir', async ({ page }) => {
  await page.goto('/iletisim');
  await page.getByLabel('E-posta').fill('a@b.com');
  await page.getByLabel('Mesaj').fill('Merhaba');
  await page.getByRole('button', { name: 'Gönder' }).click();
  await expect(page.getByRole('status')).toHaveText(/alındı/i);
});
```

## 5. A11y ve Lighthouse CI

```bash
npx playwright test tests/e2e/a11y.spec.ts      # axe taraması
npx lhci autorun --collect.url=http://localhost:4173/
```
Eşikler: axe kritik/serious = 0; Lighthouse performance ≥ 95 (mobil), accessibility ≥ 95.

## 6. Manuel test protokolü (merge öncesi)

| Kontrol | Nasıl |
|---|---|
| Klavye | Sadece Tab/Shift+Tab/Enter/Esc ile akışı tamamla |
| Mobil | 320 px ve 390 px genişlik, dokunma hedefleri |
| Karanlık mod + `prefers-reduced-motion` | DevTools rendering paneli |
| Yavaş ağ | DevTools "Slow 4G" — iskelet/boşluk kayması |
| Ekran okuyucu | Kritik akışta VoiceOver/NVDA |
| Zoom %200 | Reflow, yatay scroll yok |

## 7. CI hattı

```
lint → typecheck → unit → build → e2e (preview üzerinde) → a11y → lighthouse → budget
```
- Başarısız adım PR'ı bloklar; "rerun" ile geçiştirme yok (flaky ise issue aç).
- Test süresi hedefi: PR hattı ≤ 6 dk.

## 8. Kapsam politikası

- Global kapsam hedefi: **%70 satır**, kritik `lib/` modüllerinde **%90**.
- Kapsam sayısı için anlamsız test yazma; kapsam bir göstergedir, hedef değil.
- Kapsam dışı: tipler, sabit veri dosyaları, generated kod.

## 9. Bu depodaki koşum komutları

| Komut | Ne yapar | Beklenen |
| --- | --- | --- |
| `npm run test:olcum` | `web/tests/olcum.test.mjs` — ölçüm yardımcıları (INP/LoAF toplama) saf fonksiyon testleri | 7/7 |
| `node web/tests/guvenli-html.test.mjs` | `guvenli-html.js` güvenlik testleri: stil/bağlantı ön kontrolleri, şablonlarda `<script>`/`on*=` yokluğu | 4/4 |
| `bash web/tests/kurulum.sh` | Playwright'ı `/tmp/pw` altına kurar (her tur silinir) | sembolik bağ hazır |
| `PLAYWRIGHT_BROWSERS_PATH=/tmp/pw/browsers node web/tests/parite.mjs` | Referans HTML ↔ üretilen `index.html` parite testi (3 kırılım + 9 etkileşim) | `✔ parite tamam` |
| `npm run check:web` · `check:guides` · `check:offline` | Statik denetimler | 0 hata |
