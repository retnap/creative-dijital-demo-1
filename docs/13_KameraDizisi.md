# 13 — Kamera Birleşme Dizisi (03_KameraSahnesi.md'nin yerini alır)

> **Video değişti (K-33):** Kling videosu yerine Veo ile üretilen yeni video. Sahne artık siyah zeminde duran bir obje değil, sıcak ve koyu bir **film seti** (ışık ayakları, yansımalı zemin). Filigran yok; Kling filigran yaması kaldırıldı. Aşağıdaki her şey K-33'e göre.

> **Dikey mobil (K-34):** ≤ 860 px dikey ekranda contain yerine kaydırmaya bağlı yakınlaştırma (madde 2). Aşağıda dikey ekran için yazılan contain ve `.melt` kuralları artık yalnızca 860 px'ten geniş dikey ekranlarda geçerli.

> **Çıkış (K-14):** Hizmetler kartı yapışkan sahnenin üstüne biner; sahne kararır ve küçülür, kart yanlardan açılır. Madde 5.

> **Yön (K-11):** Dizi **ters** oynar. Sayfa birleşik kamerayla açılır, kaydırdıkça parçalar dağılır (son kareden ilk kareye).

**Yöntem (K-10):** Birleşme videosu kare dizisine çevrildi; kaydırdıkça kareler sırayla `<canvas>`'a çizilir (Apple ürün sayfası tekniği). Parçalar gerçekten uçup yerine oturur.

## Malzeme

| Dosya | Kare | Boyut | Toplam |
|---|---|---|---|
| `public/media/kamera-dizi-v2/masaustu/001.webp … 049.webp` | 49 (her 3. kare + son kare), hafif gürültü azaltma | 1600×900, q72 | ~2,2 MB |
| `public/media/kamera-dizi-v2/mobil-1280/001.webp … 037.webp` | 37 (her 4. kare + son kare), masaüstüyle aynı hafif gürültü azaltma (K-35) | 1280×720, q70 | ~1,2 MB (veri tasarrufunda 19 kare, ~610 KB) |
| `public/media/kamera-v2/acilis-1920.webp`, `acilis-1280.webp` | Videonun son karesi (birleşik): **açılış görseli**, LCP. Mobil görsel dizinin son karesiyle aynı filtrelenmiş kareden (K-35) | 1920×1080, 1280×720 | 86 / 32 KB |
| `public/media/kamera-v2/{parcali,yari,birlesik}-{800,480}.webp` | Ürünlerimiz kartları ve paket sayfaları: videonun ilk, orta, son karesi | 800×450, 480×270 | ~9–21 KB |

- Gürültü azaltma: `ffmpeg -vf "hqdn3d=4:3:6:4.5,select=…,scale=…:flags=lanczos"` (filtre bütün akışa, kare seçimi ondan sonra). Masaüstü karelerine en yakın sonuç bu ayarla alındı (K-35'te ölçüldü; ayar daha önce yazılı değildi).
- Video: 1920×1080, 24 fps, 6 sn, 144 kare. 001 = parçalanmış, son kare = birleşik.
- Açılış görseli dizinin son karesiyle piksel piksel hizalı (ölçüldü: kayma 0, ortalama fark 1,5/255).
- Kare sayıları ve boyutları yalnızca `site.ts` → `camera.sequence`'ta; kod `count`'u okur.
- Klasör adları yeni (`-v2`): `/media/` önbelleği `immutable`, eski adlarla eski kareler ziyaretçide kalırdı.
- Kaynak: `kaynak/kamera-v2/birlesme-veo-sessiz.mp4` ve `README.md` (siteye girmez). Eski Kling malzemesi `kaynak/kamera/` içinde arşiv olarak duruyor; sitedeki eski `public/media/kamera/`, `public/media/kamera-dizi/` ve `public/media/urunler/{starter,premium,dijital-360}-*` silindi (K-33).
- Karede kamera ve parçalar yatayda %19–82, dikeyde %31–68 arasında; merkez ~%50.

## Zemin (K-33)

Karelerin kenarı tek renk değil: üst kenar soğuk koyu (ortanca `#080c0f`), alt kenar yansımalı zemin (ortanca `#171b1a`), sol kenarda sıcak set ışıkları; yatayda `#03`–`#38` arasında değişir. Tek renk hiçbir kenara çizgisiz oturmaz. Bu yüzden:

- **`--set: #0c0f11`** (globals.css): sahnenin ve canvas'ın zemini, üst ve alt kenar ortancalarının arası. Kart görsellerinin çerçeve zemini de bu (görsel yüklenene kadar).
- Yatay ekranda kare ekranı kaplar (cover), kenarı hiç görünmez.
- Dikey ekranda karenin üst %14'ü ve alt %22'si `--set`'e erir (`.melt`); kenarda ton farkı ya da çizgi kalmaz.
- Bölümün kendi zemini `--film` (`#050505`, sayfanın siyahı) kalır: örtülmede sahne küçülüp kararırken (`lib/cover.ts`) çevresinde diğer bölüm geçişlerindeki gibi siyah görünür. Yorumların koyu zemini (`#18120e`) ve geçişler değişmedi.

## Uygulama

1. **Yapışkan sahne:** bölüm 340svh, içinde `position: sticky; top: 0; height: 100svh` sahne. Kaydırma payı 240svh: ilk 140svh animasyon (ilerleme `a`), son 100svh örtülme.
2. **Kadraj:** `.poster` yerleşimi belirler, canvas aynı dikdörtgene çizer (birebir hizalı). Karenin merkezi ekranda (50%, `--cy`) noktasına oturur.
   - **Yatay ekran:** `--w: max(100vw, 177.78svh)`, `--cy: 50%` → cover.
   - **Dikey mobil** (`max-width: 860px` ve `max-aspect-ratio: 1/1`, K-34): odak kutusu yakınlaştırması. Kutular `site.ts` → `camera.zoom`: birleşik x 0,30–0,705, y 0,28–0,69; parçalanmış x 0,17–0,84, y 0,29–0,70 (karenin oranı, kamera sınırlarına her yanda ~%4 pay). Her çizimde o anki kutu (iki uç arasında, yumuşatılmış kare ilerlemesiyle doğrusal) ekran genişliğinin %92'sini doldurur; yüksekliği menü payı (76 px) ile ekranın %40'ı arasına sığmazsa ona göre küçülür. Birleşik kutunun alt kenarı ekranın %40'ında, kutunun dikey merkezi iki uç arasında geçer; karenin üstü hiçbir zaman ekranın içine girmez (top ≤ 0). Kutunun alt kenarından karenin alt kenarına kadar `--set`'e erir (canvas çizer); metin bunun altında. Açılış görseli CSS'te aynı formülle (`--z*` değişkenleri) birleşik kadraja oturur, `.melt` onun erimesidir ve canvas'ın altında kalır. Formül: `CameraScroll.tsx` → `frameWidth`, `zoomRect`.
   - **Dikey ekran, 860 px'ten geniş** (`max-aspect-ratio: 1/1`): `--w: 100vw`, `--cy: 42%` → contain. Kare genişliğe sığar, hiçbir yanı kırpılmaz; parçalanmış halde lens soldan, monitör ve batarya sağdan ekranın içinde kalır. Kamera ortada, metin altta düz zeminde.
3. **Açılış:** net görsel (`acilis-*`) `<head>` içinde `fetchpriority="high"` ile önceden yüklenir (mobil/masaüstü `media` ile). Görsel `decode()` edildikten sonra dizinin birleşik karesi olarak kullanılır. `a` 0–0,05 arasında canvas görselin üstünde belirir; aynı görsel aynı dikdörtgene çizildiği için sıçrama yok (ölçüldü: kayma 0 px).
4. **Dağılma:** `a` 0,05–0,92 arasında kare indeksi `n-1 → 0` (yumuşatılmış); kalan kısımda parçalanmış son hal durur. Geri kaydırınca ters oynar.
5. **Metin:** üç aşama (K-13); başlık, alt cümle. Kart binerken kart değmeden söner (K-14).
6. **Okunurluk (K-33):** yatay ekranda metin set ışıklarının zemindeki yansımalarına düşer. `.scene::after`: alttan `--set` renginde yumuşak koyulaşma (%86 → %72 → %40 → 0, ekranın alt %40'ı), kameranın alt kenarına varmadan biter; metin (`.copy`, `z-index: 1`) üstünde. Dikey ekranda metin düz zeminde, gerekmez. Ölçüm (harflerin gerçekten kapladığı piksellerin arkası, en kötü piksel): başlık ≥ 4,8:1, açıklama ≥ 6,0:1; 1440×900/800, 1024×768, 1280×720, 1920×1080, 390×844, 360×740, her aşamada. Degradesiz en parlak %5'te 2,8:1'e düşüyordu.
7. **Çıkış (örtülme, K-14):** `.section`'a `margin-bottom: -100svh`; Hizmetler son 100svh'a biner. Sahne `scale` 1 → 0,96, `opacity` 1 → 0,4 (`lib/cover.ts`). Alttaki bölüm `position: relative` ve `z-index` taşır.
8. **Canvas:** tek `<canvas>`, `alpha: false`, DPR ≤ 2 (mobilde 1,5). Her çizimde önce `--set` ile doldurulur, sonra kare `.poster` dikdörtgenine çizilir. Yama yok.
9. **Yükleme:** açılış görseli yüklenince kalan kareler sayfa boşta kalınca (en geç 1,5 sn) ya da ilk kaydırma/dokunmada başlar; birleşik uçtan, kabadan inceye (her 8., 4., 2., 1.), aynı anda en fazla 4 istek. Yüklenmemiş kare istenirse en yakın yüklenmiş kare çizilir. ≤ 860 px → `mobil-1280` seti. **Mobilde `navigator.connection.saveData` açıksa** yalnızca birleşik uçtan sayılan her 2. kare yüklenir (19 kare).
10. **Çizim yalnızca indeks değişince** (dikey mobilde indeks ya da yakınlaştırma değişince), sahne görünürken. React her karede render etmez.
11. **Hareketi azalt:** yapışkan alan ve örtülme yok; açılış görseli + üç metin alt alta, JS çizim yapmaz. Dikey mobilde yakınlaştırma yok: birleşik kamera yakın kadrajda, metin erimenin son çeyreğinden başlar (K-34). Sahne kareden uzun olduğu için karenin alt kenarı `--set`'e erir; dikey ekranda metin karenin hemen altından başlar.

## Kabul

- 1440×900, 1440×800, 1024×768, 390×844, 360×740'ta açılışta birleşik kamera + metin; parçalar akıcı dağılıyor; geri kaydırınca ters oynuyor.
- 360×740, 390×844 ve 430×932'de odak kutusu her aşamada ekranda; üstte boş zemin yok, metin kameraya binmiyor (`docs/ekran/k34-*`).
- Görselden canvas'a geçişte kayma ya da sıçrama yok; kenarlarda ton çizgisi ya da yama kutusu yok.
- Metin kontrastı her aşamada ≥ 4,5:1.
- Kare süresi: hero boyunca kare aralığı p95 16,8 ms; kendi çizimimiz kare başına ≤ 3,5 ms (390×844, CPU 4x yavaşlatma). Tek istisna her sayfada ilk tekerlek hareketindeki 33–50 ms'lik kare: kamera öncesi sürümde de, hero'su olmayan sayfalarda da var, sahneden gelmiyor.
- İlk yükleme (açılış görseli dahil) < 300 KB gzip. Dizinin tamamı masaüstünde ~2,2 MB, mobilde ~1,2 MB (K-35): eski hedefin (~1 MB / ~400 KB) üstünde, kareler açılıştan sonra yüklendiği için LCP'yi etkilemiyor.
