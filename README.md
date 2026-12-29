# Bir Milyar Kitap (deneme)

Tarayıcıda oynanan 3D kütüphane ve otomasyon oyunu: kitabın tozunu al, rafına diz, makine al, bir milyarlık kitap dağını bitir. "Bir Milyar Tabak"ın kardeşi; aynı motoru kullanır. Henüz yayında değil.

- `game/` oyun. Derleme yok, düz ES modülleri. `game/books.js` 30 kapak, `eco.js` ekonomi, `scene.js` 3B sahne, `main.js` oyun akışı.
- `blender/models.py` kitap ve makine modelleri; `hall.py` depo; `venues.py bogaz|saray|uzay` öbür mekânlar (`pip install bpy pillow numpy`). `ONLY=station,room` yalnız o parçaları pişirir. Salon pişince `blender/slim.py game/vN/geo_room.js` çalıştırılır.
- `shot.js G Y dosya` oyunu başsız Chromium'da açıp test dosyasını çalıştırır: `HOS=1 node shot.js 390 844 test/menu.js`, `node shot.js 1280 720 test/gunluk.js`. `test/nasil.js` nasıl oynanır görsellerini üretir.
- `patch.sh K` Patch sürümünü K klasörüne kurar. `patch/server` dünya dağı odası.
