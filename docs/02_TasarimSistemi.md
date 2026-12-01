# 02 — Tasarım Sistemi

> **Taslak.** İlk oturumda `impeccable` (`/impeccable init` / `teach-impeccable`) ve `frontend-design` ile birlikte yeniden belirlenecek. Değerler `src/app/globals.css` içinde. Kesinleşen her değer buraya ve `12_Kararlar.md`'ye yazılır.

## Sabitler

- **Marka turuncusu** `#ee7432` (logodaki ton `#f5965a`). Logo göz simgesi `src/components/Logo.tsx`.
- **Yanık turuncu** `#c4521a` (`--orange-burnt`, K-18): beyaz metin taşıyan ya da beyaz zemin üstünde metin olan her turuncu. Beyazla kontrast 4.6:1 (AA). Marka turuncusu `#ee7432` beyazla yalnızca 2.9:1 verir; bu yüzden **beyaz yazı marka turuncusunun üstüne, marka turuncusu da beyaz zemine küçük metin olarak konmaz**. Kullanım: Dijital 360 kartının zemini (beyaz metin, soluk metin yok, küçük metin 600 ağırlık), Hakkımızda'daki WhatsApp butonu (üzerine gelince `#ab4512`), "Nasıl çalışıyoruz?" sıra numaraları 01–04. Kullanıcının verdiği `#c8561a` beyazla 4.37:1'de kaldığı için bir ton koyusu seçildi. Marka turuncusu metinsiz yerlerde kalır: göz simgesi, ince işaretler, yorum sahnesinin karoları.
- **Orman yeşili** `#2f4a3d` (`--forest`, K-17): koyu, parlak değil; Ürünlerimiz'deki Yükseliş kartının zemini (üstünde beyaz metin), yorum sahnesinin karoları ve kartlardaki baş harf dairesi (K-18).
- **Zemin:** kamera kareleri neredeyse siyah (`#050505`) zeminde çekildi. Açılış bölümü bu tona birebir oturmalı; kenarda ton farkı ya da çizgi görünmemeli.
- Fontlar Archivo (başlık, K-06) + Manrope (metin), self-hosted. Değişebilir (K-03), ama en fazla 2–3 aile.

## Yön (öneri, onay bekliyor)

- Karanlık, sinematik, az öğe. Kamera kareleri sahnenin yıldızı; metin onu boğmaz.
- Turuncu yalnızca vurgu: tek kelime, ince çizgi, imleç, küçük etiketler.
- Prodüksiyon dili: kadraj işaretleri, timecode, "REC", lens bilgisi (35 T1.5) gibi küçük teknik detaylar — abartmadan.

## Yapma

- Mor/mavi degrade, glassmorphism, neon parıltı, "glow" gölgeler
  - İstisna (K-12): navbar kapsülünün kamera sahnesindeki **şeffaf hali** ince buzlu cam olabilir. Başka hiçbir yerde cam/bulanıklık efekti yok.
- Üç eşit sütunlu ikonlu hizmet kartları, stok "el sıkışan iş insanları"
- Emoji ikon, yapay zekâ ile üretilmiş insan yüzü
- "Dijital dünyada fark yaratın", "360° çözümler" gibi içi boş sloganlar
- Her yere aynı fade-up animasyonu; her bölümde ortalanmış başlık + alt başlık + buton kalıbı
- Turuncu dışında ikinci bir parlak renk
- Animasyon uğruna okunmayan metin
- Referans sitelerin görsel, metin ya da kodu
