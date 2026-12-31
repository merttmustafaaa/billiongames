# Bir Milyar Yıldız / One Billion Stars

Sakin bir gece çayırı oyunu: yıldızları kavanoza topla, göğe fırlat, takımyıldızları tamamla.
Telefon ve bilgisayarda, kurulum olmadan tarayıcıda çalışır. Türkçe ve İngilizce.

- `oyun/` oyunun kendisi (`index.html`), derleme adımı yok. Yerelde bakmak için: `npx serve oyun`
- `model/` üç boyutlu modelleri üreten betikler (`python3 yap.py`, Blender'ın `bpy` paketi gerekir)
- `test/` ekran görüntüsü ve oynanış denemeleri: `node shot.js 1280 720 test/gercek.js`, ilerleme botu `test/bot.js`

Kullanılanlar: three.js (MIT), Grandstander ve Quicksand yazı tipleri (SIL OFL 1.1). Modeller, sesler ve müzik bu depodaki kodla üretilir.
