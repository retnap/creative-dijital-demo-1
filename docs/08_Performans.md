# 08 — Performans

## Hedefler (mobil, Lighthouse)

- Performans ≥ 85 · Erişilebilirlik, En İyi Uygulamalar, SEO ≥ 95
- LCP < 2,5 sn · CLS < 0,05 · TBT < 200 ms
- İlk yükleme (HTML + CSS + fontlar + ana JS + ilk kamera karesi) < 300 KB gzip

Animasyonlu bir site olduğu için performans hedefi Simge/Ancın'dan biraz düşük tutuldu; erişilebilirlik ve SEO hedefleri aynı.

> Henüz Lighthouse ölçümü yapılmadı. İlk ölçüm sonuçları bu dosyaya eklenecek.

## WebGL

- Ağır kütüphaneler (three.js vb.) eklenirse dinamik import ile, ana pakete girmez. Kamera sahnesi için WebGL gerekmez (K-02). three.js yalnızca Müşteri yorumları sahnesinde, bölüm yaklaşınca yüklenir (K-18).
- Sahne yalnızca bölüm görünürken çizilir; bölümden çıkınca döngü durur.
- Piksel oranı ≤ 2 (mobil ≤ 1,5). Doku boyutu ≤ 4096 px.
- Bulanıklık: masaüstünde 12, mobilde 6 örnek.
- Ayrıntılı kurallar: `.claude/skills/webgl-sahne/SKILL.md`

## Görseller

- Kamera kareleri: 1920 px (~25 KB) ve 960 px (~10 KB) WebP; ilk kare `fetchpriority="high"`, diğer ikisi hemen ardından önceden yüklenir.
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

- 4 aile, yalnızca kullanılan ağırlıklar. Değişken fontlar (Archivo, Manrope) tek dosya.
- Fontlar `font-display: swap`; açılış animasyonu fontları en fazla 1,2 sn bekler.
- İyileştirme fırsatı: Türkçe alt kümeye indirme (Simge projesindeki K-24 gibi).

## Önbellek ve sıkıştırma (`public/.htaccess`)

- `/_next/static/*`, fontlar, görseller: 1 yıl, `immutable`
- HTML: `no-cache`
- Hostinger'da gzip/brotli açık olmalı

## Teslim öncesi

`site-kontrol` skill'i: Lighthouse mobil, 360 px'te yatay kaydırma yok, konsolda hata yok, ağ sekmesinde gereksiz istek yok.
