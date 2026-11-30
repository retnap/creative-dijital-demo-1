# 12 — Kararlar

Yeni karar → bir sonraki K-numarasıyla. Değişen karar silinmez, "değişti → K-xx" notu düşülür.

| No | Karar | Tarih |
|---|---|---|
| K-01 | v2 sıfırdan; ilk denemenin bölüm tasarımları taşınmaz, yalnızca içerik ve altyapı (Next.js statik, Lenis, ticker, `.htaccess`) | 2026-11-30 |
| K-02 | Açılış: Claude Motion'ın 3 kamera karesiyle kaydırmaya bağlı birleşme, en fazla 2–3 kaydırma. WebGL/3D model yok. Malzeme değişti → K-10 | 2026-11-30 |
| K-03 | Tasarım sistemi (renk, font, ölçek) impeccable + frontend-design ile ilk oturumda yeniden belirlenecek. Sabit: turuncu `#ee7432`, logo | 2026-11-30 |
| K-04 | Animasyon kütüphanesi seçilmedi; önce saf CSS/JS + `ticker.ts`. Gerekirse öner, onay al | 2026-11-30 |
| K-05 | Görsel yön: **kontakt baskısı**. Film kenarı yazıları (makara kodu, kare oku, İstanbul saati), alt kenarda kare numaraları 01–03 ve "Kare n / 3"; turuncu yağlı kalem halkası seçilen kareyi (birleşik kamera) işaretler. Zemin `#050505` (karelerle birebir), baskı beyazı `#e9e7e3`. Turuncu yalnızca halka ve etkin kare numarasında. K-03'ü tamamlar. Halka ve 01–03 numaraları değişti → K-10 | 2026-11-30 |
| K-06 | Başlık fontu **Archivo** (değişken, genişlik eksenli; başlıkta %72 genişlik, 800 ağırlık). Syne kaldırıldı. Metin fontu Manrope (değişmedi) | 2026-11-30 |
| K-07 | Açılış alt cümlesi: "Kimliğin, reklamın, siten ve çekimin tek ekipte. İstanbul ve Aydın." Başlık için üç seçenek `site.ts` → `camera.headlines`: "Kendi kameramızla çekiyoruz.", "Çekimi de biz yapıyoruz.", "Çekimi dışarıya vermiyoruz." Şimdilik "Çekimi de biz yapıyoruz." (öneri); **kesin seçim kullanıcıda**. Değişti → K-10 | 2026-11-30 |
| K-08 | Kamera sahnesi: 240svh yapışkan alan, kare geçişleri 0,20–0,38 ve 0,52–0,70, halka 0,76–0,93 aralığında çizilir. Halka karelerle aynı 1920×1080 katmanda durur (kameradan kayamaz). Sahne kameranın merkezinden yaklaşır: masaüstünde 1,06, dikey ekranlarda 1,22. "Hareketi azalt"ta doğrudan son hal. Değişti → K-10 | 2026-11-30 |
| K-09 | impeccable: tasarım hook'u açık; `buildPath: "code"` (görsel üretimi yok, doğrudan kodla) | 2026-11-30 |
| K-10 | Kamera sahnesi yeniden: slayt (3 fotoğraf arası geçiş) ve turuncu kalem halkası **iptal**. Kling AI birleşme videosunun kare dizisi (`public/media/kamera-dizi/`: masaüstü 61 kare 1280×720, mobil ≤ 860 px 41 kare 768×432) 250svh yapışkan sahnede tek `<canvas>`'a çizilir; birleşme ilerlemenin ilk %85'inde biter, geri kaydırınca ters oynar. Kontakt baskısı yönü (film kenarı, kare oku, "Kare n / toplam"), Archivo ve WhatsApp butonu kalır; 01–03 kare numaraları kalkar. Başlık kesin: **"Çekimi de biz yapıyoruz."** (son %20'de belirir). Hareketi azalt: doğrudan son kare + metin. `03_KameraSahnesi.md` yerine `13_KameraDizisi.md` geçerli. Yön değişti → K-11 | 2026-11-30 |
| K-11 | Kamera dizisinin yönü **ters**: sayfa birleşik kamerayla açılır, kaydırdıkça parçalar dağılır (son kareden ilk kareye; kareler aynı). Açılışta net fotoğraf `03-birlesik.webp` (`fetchpriority="high"`, canvas'la aynı dikdörtgen), ilk %5'te canvas'a geçer. Başlık, alt cümle ve WhatsApp butonu açılışta görünür, kaydırma başlayınca söner. Bölüm 340svh; son 100svh'da alttaki bölüm yapışkan sahnenin üstüne kayar, sahne hafifçe yukarı çekilip kararır (siyah boşluk yok). Geçişi görmek için geçici `TempSection` (gerçek bölüm gelince silinir). WhatsApp butonunun sabit yeri kullanıcıda → K-12 (navbar). TempSection kaldırıldı → K-12 | 2026-11-30 |
| K-12 | **Sabit navbar + Hizmetler bölümü** (yerleşim: `Inspirationals/hizmetler-referans.png`, yalnızca his). **Navbar** (`Navbar.tsx`): bütün sayfada sabit, ortada hap biçiminde kapsül: göz simgesi, ince ayraç, Hizmetler / İşler / Hakkımızda, koyu hap "WhatsApp'tan yaz". Dil seçici yok. Kamera sahnesinde şeffaf (ince buzlu cam, açık metin); Hizmetler'in üst kenarı kapsülün altına gelince 0,6 sn'de beyaz zemin + koyu metne geçer, sonrasında beyaz kalır, geri dönünce yeniden şeffaf. 02'deki "glassmorphism yapma" kuralı **yalnızca bu şeffaf hal için** esnetildi. Kamera sahnesindeki logo ve WhatsApp butonu kaldırıldı (K-11'deki "WhatsApp butonunun yeri" sorusu kapandı). ≤ 640 px: simge + "menü." + WhatsApp, bağlantılar açılır panelde (Esc / dışarı tıklama kapatır). "İşler" ve "Hakkımızda" bölümleri henüz yok. **Hizmetler** (`Services.tsx`, TempSection yerine): baskı kâğıdı zeminde yuvarlak köşeli büyük kart, içinde sabah puslu tepeler (Pexels, alt kısma açık pus örtüsü, metin koyu). Küçük etiket "Hizmetler", başlık **"Fikirden yayına / aynı ekip."** (kullanıcı seçti). Üst üste binmiş 3 kart (etkin önde, komşular arkada ve ±7° eğik), sekme değişince kayarak değişir; altında hizmet açıklaması, en altta hap sekme çubuğu (kısa adlar `services.items[].tab`). Mobilde kartlar parmakla kaydırılır, sekme çubuğu yatay kayar. Kart görselleri geçici Pexels fotoğrafları (04). Görüntülenme sayısı gibi rakam yok. Bölüm kamera sahnesinin son 100svh'ında üstüne kayar (K-11 mekanizması, siyah boşluk yok). Ekran görüntüleri `docs/ekran/k12-*` | 2026-11-30 |

## Açık sorular (kullanıcıya sor)

1. Kamera sahnesinden sonra hangi bölümler? (ör. hizmetler, işler, yorumlar, kurucu, iletişim)
2. Hazır iş örnekleri/portfolyo var mı?

## Ertelenenler (ilk denemeden devreden)

- CSP için satır içi script hash'leri (`'unsafe-inline'` kaldırma)
- KVKK / çerez sayfaları
- OG görseli, favicon
- Eski adreslerden 301 yönlendirmeleri
- Lighthouse ölçümü (mobil ≥ 90)
