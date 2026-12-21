# 08 — Performans

## Hedefler (mobil, Lighthouse)

- Performans ≥ 85 · Erişilebilirlik, En İyi Uygulamalar, SEO ≥ 95
- LCP < 2,5 sn · CLS < 0,05 · TBT < 200 ms
- İlk yükleme (HTML + CSS + fontlar + ana JS + ilk kamera karesi) < 300 KB gzip

Animasyonlu bir site olduğu için performans hedefi Simge/Ancın'dan biraz düşük tutuldu; erişilebilirlik ve SEO hedefleri aynı.

## Ölçümler (Lighthouse 12, mobil, yerel `npx serve out`)

| | K-19 sonrası (taban) | K-20 sonrası (6 ölçüm) |
|---|---|---|
| Performans | 84 | 95–97 (ortanca 96) |
| LCP | 4,1 sn | 2,6–2,8 sn |
| FCP | 2,3 sn | 1,4–1,5 sn |
| TBT | 20 ms | 20–40 ms |
| CLS | 0 | 0 |
| İlk boyamadan önce inen (gzip) | ~800 KB (60 kamera karesi, Hizmetler/Hakkımızda görselleri dahil) | ~265 KB (HTML + gömülü CSS 14, JS 153, fontlar 83, açılış fotoğrafı 15) |
| Fontlar | 213 KB (Archivo latin + latin-ext, Manrope latin + latin-ext) | 83 KB (tek dosya/aile, Türkçe alt küme) |
| Toplam sayfa ağırlığı (yükleme sonrası) | 1.307 KB | 768 KB |

LCP hedefi (< 2,5 sn) sınırda: kalan gecikme Lighthouse'un simülasyonunda ana JS'nin (Next + React, ~153 KB gzip) çalışma süresi. Gerçek tarayıcıda gözlenen LCP ~0,17 sn.

## WebGL

- Ağır kütüphaneler (three.js vb.) eklenirse dinamik import ile, ana pakete girmez. Kamera sahnesi için WebGL gerekmez (K-02). three.js yalnızca Müşteri yorumları sahnesinde, bölüm yaklaşınca yüklenir (K-18). Yorum halkası boşta yavaşça döndüğü için bölüm görünürken her kare çizilir; görünmezken abonelik kalkar, deste tamamlanıp fare durunca çizim durur (K-21).
- Sahne yalnızca bölüm görünürken çizilir; bölümden çıkınca döngü durur.
- Piksel oranı ≤ 2 (mobil ≤ 1,5). Doku boyutu ≤ 4096 px.
- Bulanıklık: masaüstünde 12, mobilde 6 örnek.
- Ayrıntılı kurallar: `.claude/skills/webgl-sahne/SKILL.md`

## Görseller

- Kamera kareleri: masaüstü 1600 px, mobil 1280 px WebP; açılış görseli 1920 px (86 KB) ve 1280 px (32 KB) (K-33, K-35). Açılış fotoğrafı `<head>` içinde `preload` (`fetchpriority="high"`, mobil/masaüstü `media` ile). Dizinin kalanı sayfa yüklendikten sonra (tarayıcı boşta, en geç 1,5 sn) ya da ilk kaydırma/dokunma anında başlar (K-20).
- Alttaki bölümlerin görselleri (Hizmetler, Hakkımızda) bölüm bir ekran kala `src` alır (`useInView`); yalnızca `loading="lazy"` yetmiyordu, tarayıcının eşiği açılışta indiriyordu (K-20).
- Yerel dosyalar `public/media/` içinde; adı küçük harf ve tireli (`kurumsal-kimlik.webp`).
- Dönüştürme örneği: `npx sharp-cli -i kaynak.jpg -o public/media/kurumsal-kimlik.webp resize 1800 --format webp --quality 80`

## Kurucu videosu (kaydırmaya bağlı)

Kaydırmayla ileri geri akıcı oynaması için **her kare anahtar kare** olmalı:

```bash
# masaüstü (1280 px)
ffmpeg -i kurucu.mov -vf scale=1280:-2 -c:v libx264 -g 1 -crf 23 -an -movflags +faststart public/media/kurucu.mp4
# mobil (640 px)
ffmpeg -i kurucu.mov -vf scale=640:-2 -c:v libx264 -g 1 -crf 26 -an -movflags +faststart public/media/kurucu-mobil.mp4
```

Süre 6–8 sn, ses yok. Hedef: masaüstü < 4 MB, mobil < 1,5 MB. Video bölüm yaklaşınca (800 px kala) yüklenmeye başlar.

## Fontlar

- İki aile, değişken, her biri tek dosya: `src/fonts/archivo-tr-var.woff2` (59 KB), `src/fonts/manrope-tr-var.woff2` (24 KB). `@font-face` `globals.css` başında, `font-display: swap` (K-20).
- Türkçe alt küme: Temel Latin, Latin-1, ğĞ ıİ şŞ, tırnaklar, tireler, üç nokta, ₺, oklar. Archivo'nun genişlik ekseni 72–100 aralığına daraltıldı. Yeni bir karakter gerekirse `kaynak/fontlar/subset.py` (içindeki talimatla) yeniden çalıştırılır.
- CSS HTML'e gömülür (`experimental.inlineCss`), ayrı CSS isteği yok.

## Önbellek ve sıkıştırma (`public/.htaccess`)

- `/_next/static/*`, fontlar, görseller: 1 yıl, `immutable`
- HTML: `no-cache`
- Hostinger'da gzip/brotli açık olmalı

## Teslim öncesi

`site-kontrol` skill'i: Lighthouse mobil, 360 px'te yatay kaydırma yok, konsolda hata yok, ağ sekmesinde gereksiz istek yok.
