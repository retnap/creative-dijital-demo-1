# Kamera birleşme videosu v2 (Veo / Flow, Omni 1.2 Flash)

- Kaynak kareler: Gemini ile üretilen `02-parcalanmis` (ilk kare) ve `01-birlesik` (son kare), karanlık film seti arka planı.
- Video: 1920×1080, 24 fps, 6 sn, 144 kare. `birlesme-veo-sessiz.mp4` ses kanalı çıkarılmış kopya. Görünür filigran yok.
- Video sırası: 001 = parçalanmış, son kare = birleşik. Sitede ters oynatılır (açılışta birleşik, kaydırınca parçalanır).

## Siteye giren dosyalar
| Klasör | Kare | Boyut | Toplam |
|---|---|---|---|
| `public/media/kamera-dizi-v2/masaustu/001–049.webp` | 49 (her 3. kare + son kare), hafif gürültü azaltma | 1600×900, q72 | ~2,2 MB |
| `public/media/kamera-dizi-v2/mobil/001–037.webp` | 37 (her 4. kare + son kare) | 960×540, q70 | ~0,8 MB |
| `public/media/kamera-v2/acilis-1920.webp`, `acilis-960.webp` | Videonun son karesi (birleşik), net açılış görseli | 1920 / 960 | 86 / 26 KB |
| `public/media/kamera-v2/{parcali,yari,birlesik}-{800,480}.webp` | Ürünlerimiz kartları için (videonun ilk, orta, son karesi) | 800 / 480 | ~9–21 KB |

Klasör adları yeni (`-v2`), çünkü `/media/` önbelleği `immutable`: eski adlarla eski kareler ziyaretçilerin tarayıcısında kalırdı.
