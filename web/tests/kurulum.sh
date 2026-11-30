#!/usr/bin/env bash
# ============================================================================
#  web/tests/kurulum.sh — tarayıcı test ortamını (idempotent) kurar
# ============================================================================
#  Neden: sandbox'ta /tmp her turda siliniyor, playwright kurulumu da orada
#  duruyordu. Bu betik tek komutla ortamı geri getirir.
#
#    bash web/tests/kurulum.sh          # kur
#    bash web/tests/kurulum.sh --test   # kur + parite testini koş
#
#  Playwright kasıtlı olarak /tmp altına kurulur: workspace snapshot'ına
#  girmesin (yüzlerce MB). Kalıcı olması gereken şey bu betiğin kendisidir.
set -u

PW_DIR=${PW_DIR:-/tmp/pw}

echo "→ sistem paketleri (chromium bağımlılıkları)"
sudo apt-get install -y -q libnss3 libnspr4 libatk1.0-0t64 libatk-bridge2.0-0t64 \
  libatspi2.0-0t64 libxdamage1 libxkbcommon0 libasound2t64 >/dev/null 2>&1 || true

if [ ! -d "$PW_DIR/node_modules/playwright" ]; then
  echo "→ playwright kuruluyor: $PW_DIR"
  mkdir -p "$PW_DIR"
  ( cd "$PW_DIR" && npm init -y >/dev/null 2>&1 && npm i playwright@1.49.0 >/dev/null 2>&1 )
fi

if [ ! -d "$PW_DIR/browsers" ]; then
  echo "→ chromium indiriliyor"
  ( cd "$PW_DIR" && PLAYWRIGHT_BROWSERS_PATH="$PW_DIR/browsers" npx playwright install chromium >/dev/null 2>&1 || true )
fi

KOK=$(cd "$(dirname "$0")/../.." && pwd)
ln -sfn "$PW_DIR/node_modules" "$KOK/web/node_modules"

echo "→ hazır: NODE_PATH gerekmez (web/node_modules sembolik bağ)"
echo "   koşmak için:"
echo "   PLAYWRIGHT_BROWSERS_PATH=$PW_DIR/browsers node web/tests/parite.mjs"

if [ "${1:-}" = "--test" ]; then
  cd "$KOK" && PLAYWRIGHT_BROWSERS_PATH="$PW_DIR/browsers" node web/tests/parite.mjs
fi
