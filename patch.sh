#!/bin/bash
# patch.gg sürümünü kurar: ./patch.sh <klasör>. Patch dış sunucuya izin vermez: Firebase çıkar, kayıt Patch hesabına bağlanır.
set -e; cd "$(dirname "$0")"; D=${1:?klasör}; rm -rf "$D"; mkdir -p "$D"; cp -r game/* "$D"; cp ucuncu-taraf.txt "$D/THIRD-PARTY-NOTICES.txt"; rm "$D"/firebase.min.js; cp -r patch/server "$D"/server
echo "export const FIREBASE = null, PATCH = true;" > "$D/cloud-config.js"
sed -i '/og:image\|claude:search/d' "$D/index.html"; sed -i 's#"start_url": "./", "scope": "./"#"id": "/", "start_url": "/index.html", "scope": "/"#; s#"Bir Milyar Tabak"#"One Billion Plates"#; s#"Milyar Tabak"#"Billion Plates"#; s#"lang": "tr"#"lang": "en"#' "$D/manifest.webmanifest"
! grep -rn "github.io\|firebaseapp" "$D"/*.html "$D"/*.js | grep -v three.min; du -sh "$D"
