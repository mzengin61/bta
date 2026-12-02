#!/usr/bin/env bash
# ============================================================================
#  tests/tumu.sh — TÜM test takımı, sırayla. Çıkış kodu: herhangi biri düşerse 1.
#  Kullanım: cd web && bash tests/tumu.sh
# ============================================================================
set -u
# Tarayıcı tabanlı testler için playwright + eksik sistem kütüphaneleri.
# Node paketi: /home/user/tarayici (kalıcı). Kütüphaneler oturum içinde /tmp/libs.
export PLAYWRIGHT_BROWSERS_PATH="${PLAYWRIGHT_BROWSERS_PATH:-/home/user/.cache/ms-playwright}"
if [ -d /tmp/libs/kok/usr/lib/x86_64-linux-gnu ]; then
  export LD_LIBRARY_PATH="/tmp/libs/kok/usr/lib/x86_64-linux-gnu:/tmp/libs/kok/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi
cd "$(dirname "$0")/.." || exit 1

echo "═══ 0) Üretim ═══"
node scripts/build-index.mjs >/dev/null || { echo "✖ build-index"; exit 1; }
node scripts/yayin-paketi.mjs >/dev/null || { echo "✖ yayin-paketi"; exit 1; }
node scripts/surum-damgasi.mjs >/dev/null || { echo "✖ surum-damgasi"; exit 1; }
echo "  dist/ hazır"

toplam=0; dusen=0
kos() {
  local ad="$1"; shift
  echo
  echo "═══ $ad ═══"
  if "$@" > /tmp/test-cikti.txt 2>&1; then
    tail -1 /tmp/test-cikti.txt
    echo "  ✔ geçti"
  else
    tail -25 /tmp/test-cikti.txt
    echo "  ✖ DÜŞTÜ"
    dusen=$((dusen+1))
  fi
  toplam=$((toplam+1))
}

kos "1) Fiyat tablosu (elle hesaplanmış)"   node tests/fiyat-tablosu.mjs
kos "2) OG etiketleri"                      node tests/og-etiketleri.mjs
kos "3) Sepet senaryoları"                  node tests/sepet.mjs
kos "4) Adet kuralı (4 yol)"                node tests/adet-kurali.mjs
kos "5) Tutar eşitliği (ekran=mesaj=elle)"  node tests/tutar-esitligi.mjs
kos "6) Panel tutarları"                    node tests/panel-tutar.mjs
kos "7) WhatsApp biçimi"                    node tests/whatsapp-bicim.mjs
kos "8) Referans parite"                    node tests/parite.mjs
kos "9) Erişilebilirlik denetimi"           node scripts/audit.mjs
kos "10) Statik kontrol"                    node scripts/check-web.mjs
kos "11) WhatsApp numara tutarlılığı"         node tests/whatsapp-numara.mjs
kos "12) Guide kapsamı"                     node scripts/guide-kapsam.mjs

echo
echo "════════════════════════════════════"
if [ "$dusen" -eq 0 ]; then
  echo "✔ TÜM TESTLER GEÇTİ ($toplam/$toplam)"
else
  echo "✖ $dusen/$toplam test düştü"
fi
echo "════════════════════════════════════"
exit $([ "$dusen" -eq 0 ] && echo 0 || echo 1)
