---
name: turkce-imla
description: Sitedeki her Türkçe metni (başlık, buton, kart metni, yorum, alt metni, meta açıklama) yazarken, düzenlerken ya da gözden geçirirken kullan. TDK yazım kurallarına göre denetler.
---

# Türkçe İmla Denetimi

Ajansın kendi sitesi olduğu için yazım hatası kabul edilmez. Her metni yayına girmeden önce bu listeye göre kontrol et.

## Önce

- Bütün metinler tek dosyada durur: `src/content/site.ts`. Metni bileşenin içine yazma, oraya ekle.
- Ajans adının sitedeki yazımı: **Creative Dijital İstanbul** (kısa hali: Creative Dijital). Logoda küçük harfle "creative." yazılır, metinlerde yazılmaz.
- Müşteri yorumları eski siteden alınmıştır. Anlamı değiştirme, yalnızca kısaltma ve bariz yazım düzeltmesi yapılabilir (bkz. `docs/04_Icerik.md`).

## Kontrol listesi

### Karakterler
- Türkçe karakterler doğru olmalı: ı/i, İ/I, ğ, ş, ç, ö, ü. ASCII yazım yalnızca URL ve dosya adlarında kabul edilir.
- `<html lang="tr">` olmalı. Büyük harfe çevirmek için JS'te `toLocaleUpperCase("tr-TR")` kullan; `toUpperCase()` "i" harfini "I" yapar. CSS `text-transform: uppercase` doğru çalışır çünkü sayfa dili `tr`.
- Canvas'a (WebGL dokuları, jetonlar) yazılan metinlerde de Türkçe karakterleri kontrol et; font yüklenmeden çizilirse karakterler bozulur.

### Sık hatalar
- **de/da, ki, mi ayrı yazılır**: "Biz de", "Reklam da", "Değil mi?". Bitişik olanlar: "oysaki, belki, sanki, çünkü, halbuki".
- **Kurum adlarına gelen ekler kesmeyle ayrılmaz**: "Ajansımıza". Özel adlara gelen ekler ayrılır: "İstanbul'da", "Aydın'dan", "Citroën'le".
- Bitişik/ayrı: iş birliği, her şey, bir şey, hiçbir, birçok, herhangi, kurumsal kimlik, sosyal medya.
- Doğru yazımlar: "WhatsApp", "e-posta", "e-ticaret", "Instagram", "Meta", "Google Ads", "SEO".
- Telefon: "0530 047 68 95". Aralıklarda kısa çizgi (–).
- Kısaltmalara gelen ekler okunuşa göre eklenir: "SEO'ya", "KVKK'ye".

### Noktalama
- Virgülden ve noktadan sonra bir boşluk, önce boşluk yok.
- Buton metinlerinin sonunda nokta olmaz ("Projeni konuşalım"). Hero ve menüdeki "menü.", "iletişime geç." gibi noktalı küçük harfli etiketler Awake tarzı bilinçli bir tasarım tercihidir, korunur.
- Madde listelerinde tutarlılık: ya hepsi noktayla biter ya da hiçbiri.

### Ton
- Ziyaretçiye "sen" diye hitap edilir (ajansın sesi: samimi, kendinden emin). Bir bölümde "siz", diğerinde "sen" olmaz.
- Olmayan bir şeyi iddia etme: rakam, ödül, müşteri adı, sonuç uydurulmaz (bkz. `docs/04_Icerik.md`).
- İçi boş pazarlama cümlesi yazma (bkz. `docs/02_TasarimSistemi.md`, "Yapma" listesi).

## Çıktı

Gözden geçirme yaptığında şunu raporla: dosya, satır, mevcut metin, önerilen metin, gerekçe (TDK kuralı).
