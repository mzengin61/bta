# YAYIN.md — Netlify'a yayınlama

Site: **Kraft Çanta Fiyat Paneli** (`web/`) · Yayın paketi: `dist/`

---

## 0. Demo modu (şu an açık)

`netlify.toml` içinde `DEMO_NOINDEX = "1"`. Bu modda:

- `robots.txt` → `Disallow: /` (tüm botlar kapalı)
- `<meta name="robots" content="noindex,nofollow,noarchive">`
- `sitemap.xml` üretilmez

**Asıl yayına geçerken:** `netlify.toml`'daki `DEMO_NOINDEX = "1"` satırını silin
(veya `"0"` yapın) → bir sonraki deploy'da otomatik olarak dizine açılır.
Hiçbir başka değişiklik gerekmez.

> Demo sitesini tamamen kaldırmak için: Netlify → Site configuration →
> General → **Delete this site**. Depo GitHub'da kalır, sitenin hiçbir izi kalmaz.

---

## 1. Netlify'a bağlama (tek seferlik)

### Yol A — Git ile (önerilen, otomatik güncellenir)

1. <https://app.netlify.com> → **Add new site** → **Import an existing project**
2. **GitHub** → depoya izin ver → **`mzengin61/bta`** seç
3. Ayarlar **otomatik dolar** çünkü kökte `netlify.toml` var:

   | Alan | Değer |
   |---|---|
   | Branch to deploy | `main` |
   | Build command | `node web/scripts/build-index.mjs && node web/scripts/check-web.mjs && node web/scripts/yayin-paketi.mjs` |
   | Publish directory | `dist` |
   | Node version | `20` |

4. **Deploy site** → ~30 sn sonra site yayında.

> Sonraki her `git push` → otomatik yeni yayın. PR açarsanız Netlify
> **deploy preview** üretir (o ortamlarda `robots: noindex` otomatik açılır).

### Yol B — Elle (Git olmadan)

```bash
npm run check:yayin     # üret + denetle + dist/ paketle
```
Sonra <https://app.netlify.com/drop> adresine **`dist` klasörünü** sürükleyin.

---

## 2. Netlify'da yapılması gereken ayarlar

### 2.1 Alan adı
**Domain management** → **Add a domain**:
- Asıl site (www.btambalaj.com'un alt sayfası) olarak kalacaksa → hiçbir şey yapmayın.
- Yeni alan adı bağlanacaksa → DNS'te `CNAME` kaydı Netlify'ın verdiği hedefe.

> **Önemli:** Yayın adresi `.netlify.app` olarak kalacaksa ve Google'da
> görünmesini **istemiyorsanız**, `web/scripts/yayin-paketi.mjs` yerine
> derleme sırasında `SITE_URL` boş bırakılıp `robots.txt`'e `Disallow: /`
> yazılmalı. Şu an dizine açık (`Allow: /`).

### 2.2 Build & deploy
- **Deploy log**'da şu satırı görüyor olmalısınız:
  `dist/ hazır:` + `index.html 186.2 KB · 8 script · 7 css`
- Build başarısız olursa `check-web.mjs` hatası konsolda yazar — site
  **yayınlanmaz** (bilinçli: bozuk build canlıya çıkmasın).

### 2.3 Başlıklar (otomatik)
`netlify.toml` şunları zaten gönderiyor, elle bir şey yapmanız gerekmiyor:

| Başlık | Değer |
|---|---|
| `Content-Security-Policy` | `default-src 'self'` + speculation-rules sha256 |
| `Strict-Transport-Security` | 2 yıl, preload |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `X-Content-Type-Options` | `nosniff` |
| `Permissions-Policy` | kamera/mikrofon/konum kapalı |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Cache-Control` (css/js) | 1 gün + 7 gün stale-while-revalidate |
| `Cache-Control` (html) | `max-age=0, must-revalidate` |

Doğrulama: yayın sonrası
<https://securityheaders.com/?q=SİTE_ADRESİ> → hedef **A / A+**.

---

## 3. Yayın sonrası kontrol (5 dakika)

| # | Kontrol | Nasıl |
|---|---|---|
| 1 | Sayfa açılıyor | Site adresini aç, fiyatlar görünüyor |
| 2 | Konsol temiz | F12 → **0 hata, 0 CSP ihlali** |
| 3 | Ölçü seç → fiyat değişiyor | `25×12×31` seç → 4,50 ₺ |
| 4 | Sepet çalışıyor | Sepete ekle → sepet ikonunda sayı çıkıyor |
| 5 | WhatsApp | Siparişi gönder → mesaj dolu geliyor |
| 6 | 404 | `site/yok` → kendi 404 sayfası |
| 7 | Paylaşım kartı | WhatsApp'ta linki kendinize gönder → görsel + başlık çıkıyor |
| 8 | Başlıklar | `curl -sI https://SİTE/ \| grep -i "content-security\|strict-transport"` |
| 9 | Mobil | Telefonda aç, yatay kaydırma yok |

Tam liste: **[web/docs/YAYIN-KONTROL.md](web/docs/YAYIN-KONTROL.md)** (45 madde).

---

## 4. Bilinen sınırlar

- **CSP'deki `script-src` sha256'sı** speculation-rules bloğuna bağlı. O blok
  değişirse (nadiren) CSP ihlali konsolda görünür; yeni karma
  `node web/scripts/build-index.mjs` çıktısındaki
  `CSP script hash: 'sha256-…'` satırından alınıp `netlify.toml`'a yazılır.
- **`style-src 'unsafe-inline'`** bilinçli: JS, renk swatch'larında satır içi
  stil yazıyor. Kaldırmak tasarımı kırar.
- **`form-action 'self'`** — form yok; WhatsApp bağlantısı `<a>` ile açılıyor.
- Site tek sayfa: `manifest`/PWA yok, analytics yok (KVKK, üçüncü taraf yok).

---

## 5. Netlify CLI ile (isteğe bağlı)

```bash
npx netlify-cli login
npx netlify-cli link          # var olan siteyi seç veya yeni oluştur
npx netlify-cli deploy --prod --dir=dist
```
