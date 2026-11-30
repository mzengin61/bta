# SECURITY.md — Güvenlik Kuralları

> Statik site bile XSS, tabnabbing, tedarik zinciri ve veri sızıntısı riskleri taşır. Varsayılan: **sıfır güven, az yetki**.

---

## 1. Mutlak kurallar

1. **Secret yok** — API anahtarı, token, DB URL'si client bundle'a girmez. Yalnızca `PUBLIC_*` değişkenler tarayıcıya çıkar.
2. **`innerHTML` / `insertAdjacentHTML` ile dış veri basma.** Metin için `textContent`; HTML gerekiyorsa sanitize (`DOMPurify` veya Sanitizer API) + izinli etiket listesi.
3. **3P script'ler** `defer`/`async`, SRI (`integrity` + `crossorigin`), mümkünse self-host.
4. **CSP** header ile zorunlu (aşağıda §3).
5. **Dış bağlantılar**: `target="_blank"` → `rel="noopener noreferrer"`.
6. **HTTPS** her yerde + HSTS (preload düşünülür).
7. **Bağımlılıklar** `npm audit` temiz; `npm ci` CI'da; lockfile commit'li.

## 2. XSS / enjeksiyon

```js
// ❌
el.innerHTML = `<span>${user.name}</span>`;
// ✅
el.replaceChildren(Object.assign(document.createElement('span'), { textContent: user.name }));
// ✅ sanitize gerekiyorsa — bu projede tek kapı: web/js/lib/guvenli-html.js
import { guvenliYaz } from './js/lib/guvenli-html.js';
guvenliYaz(el, html); // setHTML() varsa onu, yoksa izin listeli ayrıştırıcıyı kullanır
```
- URL'e kullanıcı girdisi: `new URL(input, location.origin)` + protokol allowlist (`http:`, `https:`, `mailto:`). `javascript:` engellenir.
- `eval`, `new Function`, `document.write`, `srcdoc` ile dış içerik yasak.
- Attribute injection: `setAttribute` kullan, string template ile attribute yazma.
- JSON'u DOM'a gömerken `<script type="application/json">` + `JSON.parse` (escape gerekmez), ancak `</script>` kaçışı için `\u003c` kullan.

## 3. CSP ve güvenlik header'ları

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'sha256-…';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https://cdn.example.com;
  font-src 'self';
  connect-src 'self' https://api.example.com;
  frame-ancestors 'none';
  base-uri 'none';
  form-action 'self';
  object-src 'none';
  upgrade-insecure-requests
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), camera=(), microphone=(), interest-cohort=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
```
- Inline script gerekiyorsa hash veya nonce; `'unsafe-eval'` hiçbir zaman.
- **Yayımlanan sayfa bugün `<meta http-equiv="Content-Security-Policy" content="connect-src 'self'">`**
  taşıyor (`web/scripts/build-index.mjs` üretir). Bu bilinçli bir **kısmi** CSP: meta ile yalnız
  `connect-src` verilebiliyor (giden `fetch`/XHR/WebSocket/beacon dış kökene çıkamaz);
  `script-src`/`style-src` kısıtı satır içi stilleri kıracağı, `frame-ancestors` meta'da
  yok sayılacağı için eklenmedi. Sunucuya geçildiğinde tam politika **header** olarak verilmeli.
- Dış `<a>` bağlantıları `rel="noopener noreferrer"` taşır ve sayfa
  `<meta name="referrer" content="strict-origin-when-cross-origin">` ile yayımlanır.
- CSP'yi **report-only** ile başlat, sonra enforce et.
- **Sandbox/iframe uyarısı:** önizleme ortamları `sandbox="allow-scripts"` iframe kullanır; orada `frame-ancestors 'none'` önizlemeyi bozar → prod header'ı ile preview ortamını ayır.

## 4. Formlar ve veri

- Client-side doğrulama UX içindir; **server-side doğrulama zorunlu**.
- Form `action` = `'self'`; üçüncü parti form servisine veri gönderiyorsan `SECURITY.md`'ye kayıt + KVKK aydınlatma.
- Dosya yüklemede tür/boyut kontrolü server'da; dosya adını yeniden üret.
- CSRF: cookie oturumu varsa `SameSite=Lax/Strict` + token.
- Rate limit ve captcha (gerekiyorsa) spam için server'da.
- Kişisel veri (PII) log'a yazılmaz; analytics'te `sendBeacon` ile anonim gönderim.

## 5. Gizlilik / KVKK-GDPR

- Toplanan veri minimum; amaç ve süre belgeli.
- Çerezler: zorunlu olmayanlar onay öncesi set edilmez; onay kaydı saklanır.
- `localStorage`'da hassas veri yok (token, TCKN, sağlık vb.).
- Üçüncü parti font/analytics/CDN listesi `DECISIONS.md`'de "veri işleyen" olarak kayıtlı.

## 6. Tedarik zinciri

- Bağımlılık eklerken: haftalık indirme, maintainer sayısı, son sürüm tarihi, açık kritik CVE, lisans.
- `postinstall` script'i olan paketlere dikkat (`npm ci --ignore-scripts` ile test edilebilir).
- CI'da: `npm audit --audit-level=high`, lockfile değişimi review'da görünür.
- Otomatik güncelleme (Dependabot/Renovate) açık, minor/patch otomatik PR.

## 7. Dağıtım ve altyapı

- Prod'da `source maps` public değil (ya kapalı ya auth'lu).
- Preview/staging: `noindex`, basic-auth veya platform koruması.
- Ortam değişkenleri platform secret store'da; repoda `.env.example` sadece isimler.
- Rollback planı `docs/runbook.md`'de; deploy immutability + hash'li asset.

## 8. Olay müdahalesi (kısa)

1. Etkilenen bileşeni devre dışı bırak / rollback.
2. Erişim anahtarlarını döndür.
3. Etki alanını ve süreyi kaydet (`docs/runbook.md` olay kaydı).
4. Kök neden + önleyici aksiyon `DECISIONS.md`'ye.

## 9. PR kontrol listesi

- [ ] Yeni dış kaynak/script yok ya da SRI+CSP güncel.
- [ ] Kullanıcı girdisi sanitize ediliyor, `innerHTML`'e ham veri gitmiyor.
- [ ] Secret/anahtar diff'te yok (`git diff` + `gitleaks` taraması).
- [ ] `npm audit` kritik/yüksek bulgu yok.
- [ ] Yeni env değişkeni `.env.example`'da belgeli.
