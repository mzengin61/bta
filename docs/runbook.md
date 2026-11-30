# docs/runbook.md — Deploy, Rollback, Olay Müdahalesi

> Kriz anında düşünmek yerine okunur. Her komut kopyalanabilir olmalı.

---

## 1. Ortamlar

| Ortam | URL | Amaç | İndeksleme |
|---|---|---|---|
| local | `http://localhost:5173` | geliştirme | — |
| preview | PR başına otomatik | review | `noindex` |
| staging | `__STAGING_URL__` | kabul testi | `noindex` + auth |
| production | `__PROD_URL__` | canlı | açık |

## 2. Deploy

```bash
# 1) Temiz çalışma alanı
git switch main && git pull --ff-only

# 2) Tam kontrol
npm ci
npm run check

# 3) Derleme ve yerel doğrulama
npm run build && npm run preview   # http://localhost:4173

# 4) Deploy (platforma göre)
# Vercel:        vercel --prod
# CF Pages:      wrangler pages deploy dist --project-name <name>
# Netlify:       netlify deploy --prod --dir=dist
```

Deploy öncesi kontrol:
- [ ] `main` yeşil CI.
- [ ] Sürüm/CHANGELOG güncel.
- [ ] Env değişkenleri hedef ortamda tanımlı.
- [ ] `robots.txt`/`noindex` yanlış ortamda değil.

## 3. Doğrulama (deploy sonrası, 5 dk)

```bash
curl -sI https://__PROD_URL__ | grep -iE 'content-security-policy|strict-transport|referrer'
curl -s https://__PROD_URL__/robots.txt
curl -s https://__PROD_URL__/sitemap.xml | head
```
- Ana sayfa + en kritik 3 route: 200, doğru `title`.
- Lighthouse mobil: perf ≥ 95, a11y ≥ 95.
- Konsol hatası yok; 404 sayfası gerçek 404.

## 4. Rollback (birincil plan)

```
1. Platformun "önceki deployment" özelliği ile geri al (en hızlı, < 1 dk).
2. Kod düzeyinde:
   git revert <bad-commit>   # --no-edit
   npm run check && deploy
3. Acil durum bayrağı varsa: özelliği kapat (feature flag), deploy bekleme.
```
- DB/şema değişikliği varsa **ileri-uyumlu** deploy kuralı: önce genişlet, sonra veri taşı, en son eskiyi kaldır.
- Rollback sonrası `CHANGELOG.md` "Fixed" + olay kaydı.

## 5. Olay müdahalesi (sıra ile)

| # | Adım | Süre hedefi |
|---|---|---|
| 1 | Etkiyi belirle (hangi route, kaç kullanıcı, ne zamandan beri) | 5 dk |
| 2 | Rollback / özellik kapat | 10 dk |
| 3 | Kullanıcıya durum bildirimi (gerekiyorsa) | 15 dk |
| 4 | Kök neden analizi (5 neden) | 24 saat |
| 5 | Önleyici aksiyon + test/otomasyon | 1 hafta |

Şiddet: **S1** site kapalı / veri riski · **S2** kritik akış bozuk · **S3** kozmetik/tek route.

## 6. Sık arıza reçeteleri

| Belirti | İlk kontrol | Muhtemel neden |
|---|---|---|
| Sayfa boş / JS hatası | Console + Network | CSP ihlali, eksik asset, hydration hatası |
| Önizleme iframe'de açılmıyor | `frame-ancestors`, `X-Frame-Options` | Prod header'ı preview'da uygulanıyor |
| Stiller yüklenmiyor | Network 404, CSP `style-src` | Hash'li CSS yolu, CDN cache |
| Font kayması (CLS) | `document.fonts` | `font-display`/metrik override eksik |
| 404'ler arttı | Sitemap vs. gerçek URL | Route yeniden adlandırma, redirect eksik |
| Form gönderilmiyor | Network + CSP `connect-src` | API origin CSP'de yok / CORS |
| Analytics sıfır | `connect-src`, adblock | CSP veya script engeli |

## 7. Erişimler ve gizli bilgiler

- Prod erişimleri ekip şifre yöneticisinde; repoda yok.
- Secret rotasyonu yılda 1 + olay sonrası.
- Ayrılan kişi erişimleri 24 saat içinde kaldırılır.

## 8. Yedekleme

- Kod: git (remote yedekli). İçerik: repo veya CMS'in kendi sürüm geçmişi.
- DB varsa: günlük otomatik yedek + aylık restore testi (test edilmemiş yedek yok sayılır).

## 9. Olay kaydı şablonu

```md
### Olay: <başlık> — YYYY-MM-DD
- Şiddet: S1/S2/S3 · Süre: 14:02–14:31 (29 dk)
- Etki: <route/kullanıcı/kayıp>
- Zaman çizelgesi: tespit → müdahale → çözüm
- Kök neden: <tek cümle>
- Önleyici aksiyonlar: <madde + sorumlu + tarih>
```
