# web/ — Kraft Çanta Fiyat Paneli

Yayına hazır, tek sayfalık statik site. Derleme adımı yok: `index.html` + `css/` + `js/`
doğrudan servis edilir.

```
index.html      ← ÜRETİLİR, elle düzenlenmez
css/            7 katman: tailwind → base → tokens → components → core → bridge → page
js/             data → lib → config → components → app → main
_referans/      tasarımın orijinali (dokunulmaz) — üretim kaynağı
scripts/        build-index.mjs (üretici), check-web, audit, guide-* (geliştirme araçları)
tests/          parite · erişilebilirlik · birim testleri
404.html        yayın için hata sayfası
```

## Geliştirme

```bash
npm run build:web        # _referans/ → index.html
npm run serve:web        # http://localhost:8080
npm run check:web        # statik denetim (gömülü <style>/<script> yasağı dahil)
```

`index.html` üretilen dosyadır — **elle düzenlemeyin**, `_referans/` veya
`css/`·`js/` kaynaklarını değiştirip yeniden üretin.

## Testler

```bash
bash web/tests/kurulum.sh                       # playwright'ı /tmp/pw altına kurar
PLAYWRIGHT_BROWSERS_PATH=/tmp/pw/browsers \
  node web/tests/parite.mjs                     # referans ↔ üretilen parite (3 kırılım + 9 etkileşim)
node web/tests/guvenli-html.test.mjs            # XSS/sanitizer testleri
npm run test:olcum                              # ölçüm yardımcıları
PLAYWRIGHT_BROWSERS_PATH=/tmp/pw/browsers \
  node web/scripts/audit.mjs                    # erişilebilirlik denetimi → docs/audit.json
```

Parite ve audit **kendi statik sunucularını** port 0'da açarlar; elle sunucu
başlatmak gerekmez.

## Yayın

Statik dosyalar olduğu gibi yüklenir (`index.html`, `css/`, `js/`, `404.html`, `.nojekyll`).
`_referans/`, `scripts/`, `tests/`, `docs/` yayına **gerekmez** — sunucuya
kopyalanacaklar yalnızca ilk satırdaki dosyalardır.

Yayın sonrası yapılacaklar `docs/YAYIN-KONTROL.md` içinde.
