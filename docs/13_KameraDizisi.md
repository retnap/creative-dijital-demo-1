# 13 — Kamera Birleşme Dizisi (03_KameraSahnesi.md'nin yerini alır)

> **Yön değişti (K-11):** Dizi artık **ters** oynar. Sayfa birleşik kamerayla açılır, kaydırdıkça parçalar dağılır (son kareden ilk kareye). Aşağıdaki "Uygulama" bölümü K-11'e göre güncellendi.

**Karar (K-10):** Üç fotoğraf arasında geçiş (slayt) yöntemi **iptal**. Kullanıcı istemedi. Turuncu kalem halkası da **kaldırılır**.

Yeni yöntem: Kling AI ile üretilmiş 5 sn'lik birleşme videosu kare dizisine çevrildi; kaydırdıkça kareler sırayla `<canvas>`'a çizilir (Apple ürün sayfası tekniği). Parçalar gerçekten uçup yerine oturur.

## Malzeme

| Klasör | Kare | Boyut | Toplam |
|---|---|---|---|
| `public/media/kamera-dizi/masaustu/001.webp … 061.webp` | 61 (videonun her 2. karesi) | 1280×720 | ~800 KB |
| `public/media/kamera-dizi/mobil/001.webp … 041.webp` | 41 (her 3. kare) | 768×432 | ~330 KB |

- 001 = dağınık, son kare = birleşik (zeminde ışık yansıması son karelerde belirir).
- Zemin rengi `#040404` civarı; sahne arka planı buna eşit olmalı.
- Kaynak: `kaynak/kamera/birlesme-kling-temiz.mp4` (filigran örtülmüş, sessiz), `birlesme-kling-orijinal.mp4` (filigranlı; **siteye girmez**).
- `public/media/kamera/03-birlesik.webp` (1920) ve `03-birlesik-960.webp` (mobil): **açılış fotoğrafı**. Dizinin son karesiyle aynı kadraj; LCP görseli (`fetchpriority="high"`). Diğer iki fotoğraf kullanılmıyor.

## Uygulama (K-11)

1. **Yapışkan sahne:** bölüm 340svh, içinde `position: sticky; top: 0; height: 100svh` sahne. Kaydırma payı 240svh: ilk 140svh animasyon (ilerleme `a`), son 100svh örtülme.
2. **Açılış:** net fotoğraf `.poster` görünür; kadrajı da o belirler, canvas aynı dikdörtgene çizer (birebir hizalı). Fotoğraf dizinin birleşik karesi olarak da kullanılır. `a` 0–0,05 arasında canvas fotoğrafın üstünde yumuşakça belirir.
3. **Dağılma:** `a` 0,05–0,92 arasında kare indeksi `n-1 → 0` (yumuşatılmış); kalan kısımda dağınık son hal durur. Geri kaydırınca ters oynar, en başta fotoğrafa döner. Kenar baskısındaki "Kare n" kaydırmayla ileri sayar (birleşik = 1).
4. **Metin:** başlık, alt cümle ve üst çubuktaki WhatsApp butonu açılışta görünür; `a` 0–0,06 arasında söner (görünmezken `visibility: hidden`, klavyeyle odaklanmaz).
5. **Çıkış (örtülme):** `.section`'a `margin-bottom: -100svh`; alttaki bölüm son 100svh'a biner ve yapışkan sahnenin üstüne kayar. Bu sırada sahne 12vh yukarı çekilir ve %40'a kadar kararır. Arada boşluk ya da ani kesilme yok. **Alttaki bölüm `position: relative`, `z-index: 1` ve opak zemin taşımalı** (şimdilik `TempSection`).
6. **Canvas:** tek `<canvas>`, DPR ≤ 2 (mobilde 1,5). Mobilde (dikey ekran) kadraj 152vw, dağınık parçalar genişliğe sığar.
7. **Yükleme:** fotoğraf yüklenince kalan kareler birleşik uçtan başlayarak kabadan inceye (her 8., 4., 2., 1.), aynı anda en fazla 4 istek. Yüklenmemiş kare istenirse en yakın yüklenmiş kare çizilir. ≤ 860 px → `mobil` seti.
8. **Çizim yalnızca indeks değişince**, sahne görünürken. React her karede render etmez.
9. **Hareketi azalt:** yapışkan alan ve örtülme yok; fotoğraf + metin, JS çizim yapmaz.

## Kabul

- 1440×900, 1440×800, 390×844, 360×740'ta açılışta birleşik kamera + metin; parçalar akıcı dağılıyor, takılma yok; geri kaydırınca ters oynuyor.
- Fotoğraftan canvas'a geçişte kayma ya da sıçrama yok; alttaki bölüme geçişte siyah boşluk yok.
- 2–3 kaydırmada dağınık son hale ulaşılıyor.
- İlk yükleme (ilk kare dahil) < 300 KB gzip; dizinin tamamı masaüstünde ≤ ~1 MB, mobilde ≤ ~400 KB.
- Hiçbir karede "KlingAI" filigranı görünmüyor.
