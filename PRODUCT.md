# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Siteye gelenler iki eşit ağırlıklı gruptan oluşur:

- **KOBİ / yerel işletme sahipleri:** klinik, kafe, restoran, okul, butik. Kararı kendileri verir, çoğu zaman telefondan bakar ve WhatsApp'tan hızlıca yazmak ister. Asıl soruları: "Bu ekip işimi gerçekten büyütür mü, ulaşınca cevap verirler mi?"
- **Kurumsal markaların pazarlama ekipleri:** birkaç ajansı karşılaştırır, karar süreci uzundur. Asıl soruları: "Prodüksiyonu ve dijitali tek elden, kurumsal kalitede yapabilirler mi?"

İkisinin ortak işi: ajansın ne yaptığını hızlıca anlamak, güven kanıtı görmek ve iletişime geçmek.

## Product Purpose

Creative Dijital Ajansın (alan adı: creativedijital.istanbul) kendi tek sayfalık sitesi. İstanbul ve Aydın merkezli kreatif dijital ajans: kurumsal kimlik, sosyal medya yönetimi, Meta ve Google reklamları, web tasarım ve SEO, e-ticaret, fotoğraf ve video prodüksiyon.

Site ajansın imza işidir: yurt dışındaki kreatif ajans siteleri seviyesinde olmalı. Ziyaretçi ilk saniyede "bu ekip prodüksiyon biliyor" demeli, sonra hizmetleri ve yorumları görüp WhatsApp'tan yazmalı.

**Başarı:** WhatsApp üzerinden gelen konuşma. Form, veritabanı, üyelik yok.

## Positioning

Kullanıcının onayladığı dört fark:

1. **Kendi prodüksiyon ekibi:** fotoğraf ve video çekimi dışarıya verilmez. Açılıştaki sinema kamerası bu iddianın görsel karşılığıdır.
2. **Her şey tek ekipte:** kimlik, sosyal medya, reklam, web ve çekim aynı ekipte; tek muhatap.
3. **Hız ve ulaşılabilirlik:** müşteri yorumlarında tekrar eden tema (anında cevap, kolay iletişim, proaktif yaklaşım).
4. **İstanbul + Aydın:** iki şehirde varlık, Ege'deki işletmelere de yakınlık.

## Operating Context

- Ziyaretçi siteyi büyük olasılıkla bir tavsiye, Instagram profili ya da Google aramasından sonra açar; KOBİ tarafında çoğunlukla mobilde.
- Tek eylem kanalı WhatsApp (`whatsappLink()` in `src/content/site.ts`). E-posta ve telefon ikincil.
- Hedef ekranlar: 360, 390, 768, 1024, 1440 px genişlik (800 ve 900 yükseklik).

## Capabilities and Constraints

- Tek sayfa, yalnızca Türkçe (çoklu dil şimdilik kapsam dışı). Blog, admin paneli, üyelik, veritabanı, form verisi saklama yok.
- Yığın kararlaştırıldı: Next.js 16 statik çıktı, React 19, TypeScript strict, CSS Modules, Lenis + tek `requestAnimationFrame` döngüsü (`src/lib/ticker.ts`), self-hosted fontlar. Animasyon kütüphanesi henüz seçilmedi (K-04). Barındırma: Hostinger statik, başlıklar `public/.htaccess`.
- Açılış: Kling AI birleşme videosunun kare dizisi kaydırdıkça tek canvas'a çizilir, parçalar uçup birleşir; en fazla 2–3 kaydırma. Hazır 3D model / WebGL yok (K-02, K-10). Ayrıntı `docs/13_KameraDizisi.md`.
- Hızlı açılış ve mobilde hafiflik zorunlu (`docs/08_Performans.md`, Lighthouse mobil ≥ 90 hedefi).
- Bütün metin ve medya adresleri `src/content/site.ts` içinde.
- **Açık kararlar:** kamera sahnesinden sonraki bölümler, açılış metni, iş örnekleri bölümünün olup olmayacağı (`docs/12_Kararlar.md` açık sorular). Bölümler kullanıcıyla birlikte belirlenir; kendi başına bölüm eklenmez.

## Brand Commitments

- Ad: **Creative Dijital Ajans** (K-36; önceki ad Creative Dijital İstanbul; kısa: Creative Dijital). Logoda küçük harfle "creative." yazılır; logo göz simgesi `src/components/Logo.tsx`.
- Marka turuncusu `#ee7432` sabit (logodaki ton `#f5965a`) (K-03).
- Ses: ziyaretçiye "sen" diye hitap; samimi, kendinden emin. İçi boş slogan yok ("dijital dünyada fark yaratın", "360° çözümler" gibi).
- İlk denemenin (`~/creative-dijital-site/creative-dijital-site`) bölüm tasarımları anti-referanstır; taşınmaz (K-01). Başka sitelerin kodu, görseli, metni kopyalanmaz.

## Evidence on Hand

- **Müşteri yorumları:** eski siteden 7 gerçek yorum (Citroën, Beyhan Özçelik Diş Klinikleri, Gast.co, Doğa Koleji, Yeşilçam / The Temple of Coffee, bir diş hekimi, turizm) → `src/content/site.ts` `testimonials`. Anlamı değiştirilmez.
- **Kurucu:** Derin Yarımca, Kurucu. Kurucu bölümü Hakkımızda sayfasından kaldırıldı (K-27); sitede kurucu fotoğrafı ya da biyografisi yer almayacak.
- **İletişim:** telefon, e-posta, adres (Nişantaşı, İstanbul; tam adres teyit edilecek), şehirler → `contact`. Instagram ve LinkedIn adresleri henüz yok (`#`).
- **Kamera kareleri:** `public/media/kamera-v2/` (açılış görseli 1920 ve 960 px, kart görselleri; WebP), kare dizisi `public/media/kamera-dizi-v2/`, kaynak `kaynak/kamera-v2/`.
- **İş örnekleri:** kısmen var; hangilerinin izinli ve yayın kalitesinde olduğu netleşmedi. Gelene kadar yer tutucu.
- **Yok, uydurulmaz:** müşteri logoları (izinli), rakamlar/istatistikler, ödüller, kurucu biyografisi, ek yorumlar, sosyal medya hesapları. Eksikler `docs/04_Icerik.md` tablosuna yazılır.

## Product Principles

1. **Göster, söyleme.** Prodüksiyon becerisi slogan yerine sitenin kendisiyle kanıtlanır; kamera sahnesi bunun ilk adımı.
2. **Her yol WhatsApp'a çıkar.** Hem acele eden KOBİ sahibi hem karşılaştıran pazarlama ekibi, aradığını bulduğu anda yazabilmeli.
3. **Yalnızca gerçek kanıt.** Gerçek yorumlar, gerçek işler; eksikse yer tutucu kalır, uydurulmaz.
4. **Hız güvenin parçası.** Yavaş açılan bir site "anında cevap veren ajans" iddiasını boşa çıkarır; mobil performans tasarım kadar önemlidir.
5. **Kullanıcıyla birlikte karar.** Bölüm ve özellikler önerilir, onaydan sonra yapılır.

## Accessibility & Inclusion

- `prefers-reduced-motion`: kamera sahnesi doğrudan son kare + metin, yapışkan alan yok.
- Kamera kareleri içerik görselidir; son kare için anlamlı `alt`.
- `<html lang="tr">`; Türkçe büyük harf dönüşümleri `tr-TR` yerel ayarıyla.
