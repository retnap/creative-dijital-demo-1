# 13 — Kamera Birleşme Dizisi (03_KameraSahnesi.md'nin yerini alır)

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
- Eski üç fotoğraf (`public/media/kamera/`) yalnızca yedek: hareketi azalt modunda ve kareler yüklenmeden önce son hal için `03-birlesik.webp` kullanılabilir.

## Uygulama

1. **Yapışkan sahne:** bölüm ~250svh, içinde `position: sticky; top: 0; height: 100svh` sahne. İlerleme 0–1, `ticker.ts` → `sectionProgress()`; kare indeksi = `round(p * (n-1))`, yumuşatılmış (`smooth`).
2. **Canvas:** tek `<canvas>`, DPR ≤ 2 (mobilde 1,5). Görsel `cover` mantığıyla ortalanır; mobilde kamera kadrajdan taşmasın diye ölçek `contain`'e yakın tutulur (kamera yatay, ekran dikey).
3. **Yükleme:** ilk kare `fetchpriority="high"` ile hemen; kalanlar sahne görünüme yaklaşınca (IntersectionObserver, rootMargin ~100%) sırayla `new Image()` + `decode()`. Henüz yüklenmemiş kare istenirse en yakın yüklenmiş kare çizilir. Ekran genişliğine göre `masaustu` ya da `mobil` seti seçilir (≤ 860 px → mobil).
4. **Çizim yalnızca indeks değişince**, sahne görünürken. React her karede render etmez.
5. **Metin:** başlık ve WhatsApp butonu son %20'de belirir (mevcut `site.ts` metinleri). Kare numarası/saat kenar baskısı istenirse kalabilir; turuncu halka yok.
6. **Hareketi azalt:** yapışkan alan yok, doğrudan son kare + metin.

## Kabul

- 1440×900, 1440×800, 390×844, 360×740'ta parçalar akıcı birleşiyor, takılma yok; geri kaydırınca ters oynuyor.
- 2–3 kaydırmada son kareye ulaşılıyor.
- İlk yükleme (ilk kare dahil) < 300 KB gzip; dizinin tamamı masaüstünde ≤ ~1 MB, mobilde ≤ ~400 KB.
- Hiçbir karede "KlingAI" filigranı görünmüyor.
