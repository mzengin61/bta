# GitHub Güncelleme — Nasıl Yapılır

**Tarih:** 1 Aralık 2026
**Durum:** Commit'ler hazır. Push için **yazma kimliği yok** (token yok), bu yüzden paket üretildi.

---

## Neden doğrudan push edilemedi

```
$ git ls-remote origin
a051150c91c516ec0730c162d6778cc51a39a99b    refs/heads/main     ← okuma ✓ (depo herkese açık)
$ git push
fatal: could not read Username for 'https://github.com'          ← yazma ✗ (kimlik yok)
```

Depo: `https://github.com/mzengin61/bta.git` · dal: `main`

---

## GitHub'a gidecek 8 commit

| # | Commit | İçerik |
|---|---|---|
| 1 | `d2b35bc` | P0+P1: gizlilik (noindex + X-Robots-Tag + robots Allow), tek fiyat kaynağı, sahte sepet temizliği, iç link/yapı |
| 2 | `ae5518d` | P0/P1 denetim raporu + ekran görüntüleri |
| 3 | `b688ad6` | P1 sepet: tek hesap, kalıcılık, geri al, renk değiştir, sabit buton |
| 4 | `5d3d013` | Ek görev raporu (P0 gizlilik + P1 sepet) + yayın zip |
| 5 | `8cdff94` | EK GÖREV 2+3: 9 ölçü kuruş listesi, yeni WhatsApp şablonu, OG seti, favicon |
| 6 | `43f1647` | EK GÖREV 2+3 teslim raporu + ekran görüntüleri |
| 7 | `568a344` | Yayın öncesi 7 madde: KDV yönü tek, adet kuralı kök nedeni, elle hesaplı testler |
| 8 | `039713b` | Yayın paketi güncel koddan |

**Toplam:** 67 dosya, +4.648 / −588 satır.

---

## Yol 1 — Bundle ile (token gerekmez, önerilen)

`bta-guncelleme.bundle` (5.2 MB) **tüm depoyu ve geçmişi** içerir; 13 commit'in tamamı.
Doğrulandı: bundle'dan klonlanan içerik yerel repoyla **birebir aynı** (0 dosya farkı).

```bash
# 1) Depoyu bilgisayarınıza indirin (yoksa)
git clone https://github.com/mzengin61/bta.git
cd bta

# 2) Bundle'ı bu klasöre kopyalayın, sonra:
git pull /yol/bta-guncelleme.bundle main

# 3) Push
git push origin main
```

Alternatif (bundle'ı uzak gibi kullanmak):

```bash
git remote add paket /yol/bta-guncelleme.bundle
git fetch paket main
git merge paket/main        # fast-forward olmalı
git push origin main
git remote remove paket
```

**Doğrulama:** `git log --oneline -1` → `039713b …` görünmeli.
GitHub'da son commit mesajı "yayin paketi: guncel koddan yeniden uretildi…" olmalı.

---

## Yol 2 — Token ile (benim push etmem için)

1. GitHub → Settings → Developer settings → **Personal access tokens → Fine-grained tokens** → Generate new token
2. **Repository access:** Only select repositories → `mzengin61/bta`
3. **Permissions:** Contents → **Read and write** (başka izin gerekmez)
4. **Expiration:** 7 gün (iş bitince iptal)
5. Token'ı bu sohbete yapıştırın.

Ben çalıştıracağım:
```bash
git push https://<token>@github.com/mzengin61/bta.git main
```
Token hiçbir dosyaya yazılmaz, commit'e girmez, sohbet dışına çıkmaz. İş bitince
GitHub'dan **iptal etmenizi** öneririm.

---

## Yol 3 — Patch (commit geçmişi korunur, daha küçük)

```bash
git am /yol/*.patch      # sırayla uygulanır
git push origin main
```
Bu yolu seçerseniz `git format-patch a051150..HEAD -o patch/` ile üretirim.

---

## Netlify deploy — GitHub'a bağlı DEĞİL

Netlify şu an GitHub'dan otomatik deploy yapmıyor gibi görünüyor (canlı site 13 commit geride).
Bu yüzden GitHub güncellemesi siteyi **kendiliğinden** güncellemez. Deploy için:

**Netlify → Deploys → "Drag and drop" → `bta-yayin.zip`** (304 KB, 48 dosya)

GitHub bağlantısını kalıcı hâle getirmek isterseniz: Netlify → Site configuration →
Build & deploy → Link repository → `mzengin61/bta`, publish dir `dist`. Sonraki push'lar
otomatik deploy olur (netlify.toml'daki build komutu zaten hazır).

---

## Paketler nerede

| Dosya | Boyut | Ne için |
|---|---|---|
| `bta-guncelleme.bundle` | 5.2 MB | GitHub push (tam geçmiş) |
| `bta-yayin.zip` | 304 KB | Netlify deploy (yalnız yayın dosyaları) |
| `rapor/` altında ikisinin kopyası | — | arşiv |
