---
name: site-kontrol
description: Bir kilometre taşını bitirdiğinde, push'tan ya da yayına almadan önce, veya kullanıcı "siteyi kontrol et" dediğinde kullan. Build, responsive, performans, erişilebilirlik, SEO ve güvenlik kontrollerini sırayla yapar ve rapor verir.
---

# Site Kontrolü

Sırayla uygula. Bir adım başarısızsa dur, sorunu raporla, düzeltmeyi öner.

## 1. Build ve tip kontrolü
- `npm run lint` (TypeScript) ve `npm run build` hatasız bitmeli.
- `out/.htaccess` dosyası oluşmuş olmalı.

## 2. Responsive (Playwright)
`npm run start` ile `out/` klasörünü yerelde aç. Şu genişliklerde her bölümün ekran görüntüsünü al: **360, 390, 768, 1024, 1440 (yükseklik 800 ve 900)**. Sayfadaki her bölüm için şunlara bak:
- Yatay kaydırma yok (`document.documentElement.scrollWidth <= innerWidth`)
- Metin taşması ya da üst üste binme yok
- Yapışkan (sticky) bölümlerde son duruma ulaşılabiliyor (kamera sahnesi tam birleşmiş hale geliyor)
- Dokunma hedefleri en az 44×44 px
Ayrıntılar: `docs/07_Responsive.md`

## 3. Performans (Chrome DevTools MCP / Lighthouse, mobil)
Hedefler `docs/08_Performans.md` dosyasında. Ölçülen değerleri tabloyla raporla: LCP, CLS, INP/TBT, toplam JS (gzip), ilk yükleme boyutu.

## 4. Erişilebilirlik
- Klavyeyle menü açılıp kapanıyor (Esc dahil), odak görünür
- Görsel olmayan içerik ekran okuyucuya açık (canvas/görsel içindeki bilgi HTML'de de var)
- Hareketi azalt ayarıyla sayfa kullanılabilir

## 5. SEO
`docs/10_SEO.md` listesindeki her madde: başlık, açıklama, OG etiketleri, `lang="tr"`, `robots.txt`, `sitemap.xml`, tek `h1`.

## 6. Güvenlik
- `npm audit --omit=dev` yüksek/kritik açık yok
- Repoda sır yok (`git grep -i -E "password|secret|token|api[_-]?key"`)
- `.htaccess` başlıkları `docs/09_Guvenlik.md` ile aynı
- Yayındaysa securityheaders.com sonucu (hedef A)

## 7. İçerik
- `turkce-imla` skill'i ile görünen bütün metinleri tara
- `docs/04_Icerik.md` "Geçici içerik" tablosundaki maddelerin durumu güncel mi?

## Rapor biçimi
Her adım için: ✅ / ⚠️ / ❌, kısa açıklama, gerekiyorsa dosya ve satır. En sonda öncelik sırasıyla yapılacaklar listesi.
