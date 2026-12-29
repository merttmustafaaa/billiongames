#!/bin/bash
# Yürümeli oyunun patch.gg sürümü: ./patch.sh <klasör>. Dış sunucu yok; oda ve kayıt window.patch üzerinden.
set -e; cd "$(dirname "$0")"; D=${1:?klasör}; mkdir -p "$D"; find "$D" -mindepth 1 -delete; mkdir -p "$D/gez"
cp game/gez.html "$D/index.html"; cp game/gez/*.js game/gez/*.css "$D/gez/"; for v in 0 1 2 3; do mkdir "$D/v$v"; cp game/v$v/{env.png,floor.jpg,room.jpg,station.jpg,geo_floor.js,geo_pane.js,geo_room.js,geo_station.js} "$D/v$v/"; done
for f in style.css three.min.js scene.js books.js models.js eco.js lang.js sound.js cat.js cat.view.js noel.js xmas.js icon-192.png icon-512.png; do cp "game/$f" "$D/"; done
cp ucuncu-taraf.txt "$D/THIRD-PARTY-NOTICES.txt"; echo "export const FIREBASE = null, PATCH = true;" > "$D/cloud-config.js"; sed -i '/claude:search/d' "$D/index.html"
sed 's#"start_url": "./", "scope": "./"#"id": "/", "start_url": "/index.html", "scope": "/"#; s#"Bir Milyar Kitap"#"One Billion Books"#; s#"Milyar Kitap"#"Billion Books"#; s#"lang": "tr"#"lang": "en"#' game/manifest.webmanifest > "$D/manifest.webmanifest"
! grep -rln "github.io\|firebaseapp" "$D" | grep -v three.min; du -sh "$D"
