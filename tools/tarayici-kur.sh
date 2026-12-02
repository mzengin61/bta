#!/usr/bin/env bash
# Playwright + eksik sistem kütüphaneleri (sandbox'ta /tmp temizlenir → her turda gerekir)
set -u
PW=/home/user/tarayici; LIB=/tmp/libs/kok
LPS="$LIB/usr/lib/x86_64-linux-gnu:$LIB/lib/x86_64-linux-gnu"
[ "${1:-}" = "--env" ] && { echo "export LD_LIBRARY_PATH=$LPS"; exit 0; }
[ -d "$PW/node_modules/playwright" ] || { mkdir -p "$PW"; cd "$PW"; npm init -y >/dev/null 2>&1; npm install playwright@1.48.2 --no-audit --no-fund >/dev/null 2>&1; }
[ -x "$HOME/.cache/ms-playwright/chromium-1140/chrome-linux/chrome" ] || { cd "$PW" && npx playwright install chromium >/dev/null 2>&1; }
P="n/nss/libnss3_3.134-1_amd64.deb n/nspr/libnspr4_4.41-1_amd64.deb a/atk1.0/libatk1.0-0_2.36.0-2_amd64.deb
a/at-spi2-core/libatk-bridge2.0-0_2.46.0-5_amd64.deb a/at-spi2-core/libatspi2.0-0_2.46.0-5_amd64.deb
c/cups/libcups2_2.4.2-3+deb12u9_amd64.deb libx/libxkbcommon/libxkbcommon0_1.7.0-2_amd64.deb
libx/libxdamage/libxdamage1_1.1.7-1+b1_amd64.deb libx/libxcomposite/libxcomposite1_0.4.6-1_amd64.deb
libx/libxfixes/libxfixes3_6.0.0-2_amd64.deb libx/libxrandr/libxrandr2_1.5.4-1+b4_amd64.deb
libx/libxres/libxres1_1.2.1-2_amd64.deb libx/libxext/libxext6_1.3.4-1+b4_amd64.deb
libx/libx11/libx11-6_1.8.4-2+deb12u2_amd64.deb libx/libxcb/libxcb1_1.17.0-2+b2_amd64.deb
libx/libxau/libxau6_1.0.9-1_amd64.deb libx/libxdmcp/libxdmcp6_1.1.5-2+b1_amd64.deb
libx/libxrender/libxrender1_0.9.13-1_amd64.deb g/glib2.0/libglib2.0-0_2.74.6-2+deb12u9_amd64.deb
m/mesa/libgbm1_24.0.7-2_amd64.deb p/pango1.0/libpango-1.0-0_1.50.12+ds-1_amd64.deb
c/cairo/libcairo2_1.18.0-2_amd64.deb p/pixman/libpixman-1-0_0.46.4-1+b2_amd64.deb
a/alsa-lib/libasound2_1.2.8-1+b1_amd64.deb a/avahi/libavahi-common3_0.8-10+deb12u1_amd64.deb
a/avahi/libavahi-client3_0.8-10+deb12u1_amd64.deb libf/libffi/libffi8_3.8.2-1_amd64.deb
f/fontconfig/libfontconfig1_2.17.1-5_amd64.deb f/freetype/libfreetype6_2.12.1+dfsg-5+deb12u4_amd64.deb
libp/libpng1.6/libpng16-16_1.6.39-2+deb12u5_amd64.deb"
if [ "$(ls "$LIB/usr/lib/x86_64-linux-gnu" 2>/dev/null | wc -l)" -lt 50 ]; then
  mkdir -p /tmp/deb; cd /tmp/deb
  for p in $P; do a=$(basename "$p"); [ -f "$a" ] || curl -sfO "http://deb.debian.org/debian/pool/main/$p"; dpkg-deb -x "$a" "$LIB" 2>/dev/null; done
fi
mkdir -p /home/user/node_modules
ln -sfn "$PW/node_modules/playwright" /home/user/node_modules/playwright
ln -sfn "$PW/node_modules/playwright-core" /home/user/node_modules/playwright-core
echo "  kütüphane: $(ls "$LIB/usr/lib/x86_64-linux-gnu" | wc -l) dosya"
