# 04 — İçerik

Bütün metinler `src/content/site.ts` içinde. İlk denemeden taşınanlar:

| Blok | Durum |
|---|---|
| `contact` (telefon, e-posta, adresler, sosyal hesaplar), `whatsappLink()` | Gerçek, taşındı |
| `services` (hizmetler) | K-39: 8 hizmet, başlık ve metinler patrondan, kelimesi değiştirilmeden ("hikâye" → "hikaye"). Sekme adları kısa: Marka Kimliği, Sosyal Medya, Dijital Reklam, Web & SEO, E-Ticaret, Prodüksiyon, PR & İletişim, Yapay Zekâ |
| `testimonials` (eski siteden 7 gerçek yorum) | Gerçek, taşındı. Müşteri yorumları bölümünde (K-18); metin, isim ve unvan değiştirilmez |
| `reviews` (Müşteri yorumları bölümü) | Başlık seçimi kullanıcıda (K-18): "Bizi bir de onlardan dinle." (şimdilik), "Söz müşterilerimizde.", "Birlikte çalıştıklarımız anlatsın." |
| `references`, `referencesPage` (Referanslar, K-23, liste K-29, logolar ve sayfa K-45) | 26 marka (`references.brands`), 20 logolu. Anasayfa şeridinde yalnızca 20 logo kayar; `/referanslar/` sayfasında 26 marka: logolu kart ya da ad kartı. Logosu olmayanlar, yalnızca adla: Citroën, Toyota, Ford, Bahçeşehir Koleji (bayi ilişkisi, logo kullanılmayacak), Aymira Otel, Haga Burger (logo bekleniyor). Çıkanlar (K-29): Sevgi Sokağı, Aylin Gümüş, Matfiz, Favs, ET-SA, CMA Mühendislik, İlosh Tour, Özbey İnşaat, FizyoLoop. Aşağıdaki "Referans logoları" bölümü. Başlık: "Kadrajımızdan geçen markalar." (K-25); sayfanın son başlığı "Bir sonraki kare sizin markanız olsun." |
| `aboutPage` (Hakkımızda sayfası, K-24) | Eski sitenin Hakkımızda sayfasından yeniden yazıldı, "siz" diline çevrildi (K-37); anlam değişmedi, bilgi eklenmedi. Açılış başlığı kullanıcıdan. "Nasıl çalışıyoruz?" adımları K-41'den beri anasayfayla aynı 5 adım (patrondan, metinler aynen) |
| `camera` (3 aşama) | 1. aşama başlık ve açıklama patrondan (aynen). 2. ve 3. aşama Claude taslağı, 360° dijital ajans konumlandırması ve "siz" diliyle (K-37); 3. aşama "Teklif al" butonuyla biter. Onay bekliyor |
| `nav` (menü bağlantıları) | K-38: Hizmetler · Hizmet Paketleri · Referanslar · Stüdyo · Hakkımızda · [Teklif al]; masaüstü kapsül ve mobil tam ekran menü aynı liste (`nav.links`). Referanslar `/referanslar/` sayfasına gider (K-45). Başka sayfada `#` bağlantılarının önüne `/` eklenir. Mobil kapsülde kısa "Teklif al" butonu (WhatsApp ikonu) |
| `about` ("Peki biz kimiz?") | Metinler kullanıcıdan (K-15); fotoğraflar geçici |
| `products` (Hizmet Paketleri, eski adı Ürünlerimiz, K-38; 3 paket), `packagePage` (paket sayfaları) | K-30: Starter, Premium (eski adı Yükseliş), Dijital 360°. Sloganlar, çekim rozetleri, "kimler için" cümleleri ve hizmet maddeleri kullanıcıdan; maddeler ajansın listesinden kelimesi değiştirilmeden. Gruplama, kart maddeleri (5'er) ve boş grup notları kullanıcı onaylı. Başlık seçimi kullanıcıda. Kısa açıklama (`intro`) Claude taslağı, onay bekliyor (K-17). Paket sayfasının sonundaki başlık ve açıklama onaylı metinlerden (`camera.steps`, `footer.cta`); "Bu pakette neler var?", "Bu pakette eklenenler", "Üç paket yan yana." ve tablo açıklaması Claude taslağı, onay bekliyor. Meta açıklamaları Claude taslağı (yalnızca paket maddelerinden) |
| Paketler, K-40 | Sloganlar patrondan: Starter "Profesyonel dijital başlangıç.", Premium "Markanıza özel kreatif üretim.", Dijital 360° "Bütünsel marka ve büyüme yönetimi.". Paket sayfaları ve karşılaştırma tablosu her paketin tam içeriğini listeler (`fullServices()`; Premium = Starter + Premium, Dijital 360° = üçü; tekrar yok, madde metinleri aynı); "… ek olarak" bandı kalktı. Premium'un "kimler için" cümlesi kalktı, yerine vurgulu çekim bloğu (`highlight`, patrondan) ve Stüdyo sayfasına bağlantı "Stüdyomuzu görün"; çekim rozeti "Ayda 1 gün profesyonel çekim" (Claude, bloğa uygun kısaltma). Dijital 360°'ın boş grup notu kalktı |
| Çalışma adımları (`workSteps`, K-41) | 5 adım patrondan, metinler aynen: Keşif ve Analiz, Strateji, Kreatif Üretim, Onay ve Yayın, Analiz ve Optimizasyon. Anasayfadaki "Nasıl çalışıyoruz?" ve Hakkımızda sayfası aynı listeyi kullanır |
| `studio` (Stüdyo sayfası `/studyo/`, K-42) | Metinler Claude taslağı ("siz" dili, onay bekliyor). **Fotoğraflar yok:** koyu, ışıklı yer tutucular. Fotoğraf eklemek için yalnızca dosya konur, kod değişmez: `public/media/studyo/acilis.webp` (açılış, yatay, ≥ 1920 px) ve `konsept-01.webp` … `konsept-06.webp` (galeri, ≤ 1600 px; `.jpg`/`.avif` da olur). Derleme klasörü okur. **Konsept adları ve alt metinleri uydurulmadı:** `studio.concepts[].name` / `alt` boş, etikette yalnızca "Konsept 01" yazar; ajanstan gelince doldurulur |
| `services.title`, `services.label` | "Fikirden yayına / aynı ekip." kullanıcı seçti (K-12) |
| `footer` (CTA kartı + panel, K-22) | CTA başlık seçimi kullanıcıda: "Anlat bakalım, / nereden başlıyoruz?" (şimdilik), "Fikrin hazırsa, / ekip de hazır.", "Bir sonraki kare / senin markan olsun.". Açıklama ve tanıtım cümlesi onaylı metinlerden (`camera.steps`, PRODUCT.md) |

## Yazım tercihleri

- **Hitap "siz"** (K-37): sitenin bütün metinleri ziyaretçiye "siz" diye hitap eder. Patronun isteği; önceki "sen" dili bırakıldı. Buton etiketlerinden "Teklif al" patronun yazdığı haliyle kalır.

- **"Hikaye" şapkasız yazılır** (hikaye, Hikayemizi oku, hikayesi). Kullanıcının tercihi (K-28): TDK ve `turkce-imla` şapkalı "hikâye" önerse de sitede her yerde şapkasız kalır. Bu kelime için imla denetiminde düzeltme önerme.

## Eksikler (uydurma, yer tutucu bırak)

| Eksik | Kimden |
|---|---|
| Açılış başlığı ve kısa cümle | Kullanıcı ile birlikte |
| Gerçek iş örnekleri / portfolyo görselleri (Hizmetler kartları şimdilik Pexels, aşağıdaki tablo) | Ajans |
| Gerçek ekip fotoğrafları (Hakkımızda şimdilik Pexels, aşağıdaki tablo) | Ajans |
| Müşteri logoları: 20 logo (ajansın gönderdiği 16 dosya + eski siteden Özsüt, Doğa Koleji, Anka ve resmî siteden Ninova Premium; K-45). Kullanım izni ajansta | Ajans |
| **Haga Burger ve Aymira Otel logoları bekleniyor.** Şimdilik yalnızca adla (ad kartı, K-45). Citroën, Toyota, Ford ve Bahçeşehir Koleji bayi ilişkisi; logo kullanılmayacak | Ajans |
| **Aymira Otel: hangi otel olduğu teyit edilecek.** İki aday var: Hotel Aymira Suit & Residence (aymirahotel.com) ve Aymira Hotel & Spa, Aydın (aymirahotel.com.tr). Şimdilik yalnızca adla "Aymira Otel" (K-29) | Ajans |
| **Eurorepar logosu bayi adıyla geliyor** ("Zihni Sadegönül Mot. Arc. Ltd." yazısı logonun içinde, `eurorepar siyah.png`). Yalnızca Eurorepar logosu istenirse ayrı dosya gerekir (K-45) | Ajans |
| **Stüdyo fotoğrafları ve konsept adları** (`/studyo/`, yukarıdaki `studio` satırı) | Ajans |
| OG görseli | Tasarım aşamasında (favicon yapıldı, K-22) |
| **İstanbul ofisinin tam adresi teyit edilecek.** Footer'da şimdilik yalnızca "Nişantaşı, İstanbul" (K-36; önceki "Sosko İş Hanı" kaldırıldı) | Ajans |
| Aydın ofisinin açık adresi (`contact.offices`, footer'da şimdilik yalnızca "Aydın") | Ajans |
| Instagram ve LinkedIn adresleri (`contact.instagram`, `contact.linkedin` hâlâ `#`; footer'da ikon gösterilmiyor) | Ajans |

## Lisanslı fotoğraflar (Pexels)

Hepsi [Pexels lisansı](https://www.pexels.com/license/) ile ücretsiz; atıf zorunlu değil ama kayıt burada tutulur. Orijinaller `kaynak/hizmetler/` ve `kaynak/hakkimizda/` içinde (siteye girmez), WebP kopyalar `public/media/hizmetler/` ve `public/media/hakkimizda/`.

| Dosya | Kullanım | Fotoğraf | Fotoğrafçı | Durum |
|---|---|---|---|---|
| `hizmetler-bg-960.webp`, `hizmetler-bg-1600.webp`, `hizmetler-bg-2400.webp` | Hizmetler arka planı (K-13) | [Pexels 29256713](https://www.pexels.com/photo/29256713/) | suju | Kullanıcı seçti. `srcset` ile ekrana göre seçilir |
| `kurumsal-kimlik(-400).webp` | Kart: Marka Kimliği | [Notepad and Memo Cards on Gray Background](https://www.pexels.com/photo/notepad-and-memo-cards-on-gray-background-7598021/) | [Leeloo The First](https://www.pexels.com/@leeloothefirst/) | **Geçici: gerçek iş örneğiyle değiştirilecek** |
| `sosyal-medya(-400).webp` | Kart: Sosyal Medya Yönetimi | [A Man Filming Himself Using His Mobile Phone](https://www.pexels.com/photo/a-man-filming-himself-using-his-mobile-phone-8359955/) | [Ron Lach](https://www.pexels.com/@ron-lach/) | **Geçici: gerçek iş örneğiyle değiştirilecek** |
| `reklam(-400).webp` | Kart: Dijital Reklam Yönetimi | [Person Using Her Smartphone](https://www.pexels.com/photo/person-using-her-smartphone-7616841/) | [Los Muertos Crew](https://www.pexels.com/@cristian-rojas/) | **Geçici: gerçek iş örneğiyle değiştirilecek** |
| `web-tasarim(-400).webp` | Kart: Web & SEO | [Person Working with Graphic](https://www.pexels.com/photo/person-working-with-graphic-12902944/) | [Mizuno K](https://www.pexels.com/@mizunokozuki/) | **Geçici: gerçek iş örneğiyle değiştirilecek** |
| `e-ticaret(-400).webp` | Kart: E-Ticaret | [A Woman Holding Cardboard Boxes](https://www.pexels.com/photo/a-woman-holding-cardboard-boxes-7552575/) | [Hanna Pad](https://www.pexels.com/@anna-nekrashevich/) | **Geçici: gerçek iş örneğiyle değiştirilecek** |
| `produksiyon(-400).webp` | Kart: Prodüksiyon | [Preview on Camera Screen](https://www.pexels.com/photo/preview-on-camera-screen-8089248/) | [Ron Lach](https://www.pexels.com/@ron-lach/) | **Geçici: gerçek iş örneğiyle değiştirilecek** |
| `pr-iletisim(-400).webp` | Kart: PR & Marka İletişimi (K-39) | [A Man in Black Suit Having an Interview](https://www.pexels.com/photo/a-man-in-black-suit-having-an-interview-6950232/) | [Werner Pfennig](https://www.pexels.com/@werner-pfennig/) | **Geçici: gerçek iş örneğiyle değiştirilecek.** Orijinal `kaynak/hizmetler/pr-6950232.jpg`, 4:5 kırpım. Kanal logolu mikrofonlar olan aday (33317197) bu yüzden seçilmedi |
| `yapay-zeka(-400).webp` | Kart: Yapay Zekâ & Kreatif Üretim (K-39) | [An artist's illustration of artificial intelligence (AI) … Wes Cockx, Visualising AI](https://www.pexels.com/photo/an-artist-s-illustration-of-artificial-intelligence-ai-this-illustration-depicts-language-models-which-generate-text-it-was-created-by-wes-cockx-as-part-of-the-visualising-ai-project-l-18069694/) | Wes Cockx, yükleyen [Google DeepMind](https://www.pexels.com/@googledeepmind/) | **Geçici: gerçek iş örneğiyle değiştirilecek.** Çizim (fotoğraf değil). Orijinal `kaynak/hizmetler/yapay-zeka-18069694.png`, ortadaki kapsülden 4:5 kırpım |
| `hakkimizda-bg-1200.webp`, `hakkimizda-bg-2400.webp`, `hakkimizda-bg-mobil.webp` | Hakkımızda arka planı (K-15) | [Pexels 29256713](https://www.pexels.com/photo/29256713/) | suju | Hizmetler arka planının alt kısmından kırpıldı, bulanıklaştırıldı |
| `gunbatimi-960.webp`, `gunbatimi-1600.webp`, `gunbatimi-2400.webp` | Ürünlerimiz arka planı (K-17) | [Pexels 3580629](https://www.pexels.com/photo/3580629/) | jplenio | Kullanıcı seçti. `srcset` ile seçilir; renk azaltma ve sıcak koyu katman CSS'te |
| `ekip-800.webp`, `ekip-480.webp` | Hakkımızda: arkadaki fotoğraf | [Top View Photo Of People Near Wooden Table](https://www.pexels.com/photo/3183150/) | [fauxels](https://www.pexels.com/@fauxels/) | **Geçici: ajansın gerçek ekip fotoğraflarıyla değiştirilecek** |
| `set-640.webp`, `set-400.webp` | Hakkımızda: öndeki eğik fotoğraf | [A Person in Black Shirt Holding a Clapperboard during the Filming](https://www.pexels.com/photo/8088386/) | [Ron Lach](https://www.pexels.com/@ron-lach/) | **Geçici: ajansın gerçek ekip fotoğraflarıyla değiştirilecek** |
| `cayir-net-1600.webp`, `cayir-net-2400.webp`, `cayir-net-mobil-720.webp`, `cayir-net-mobil-1080.webp`; küçük sürümler `cayir-kucuk-640.webp`, `cayir-kucuk-mobil-360.webp` | Hakkımızda sayfası (`/hakkimizda/`) arka planı, sabit katman (K-26, K-27) | [Serene Golden Field at Sunset with Trees](https://www.pexels.com/photo/serene-golden-field-at-sunset-with-trees-35962839/) | [Stephen Leonardi](https://www.pexels.com/@stephen-leonardi-587681991/) | Kullanıcı seçti (3 aday arasından). Orijinal `kaynak/hakkimizda/altin-cayir-35962839.jpg`. Masaüstü tam kare, mobil dikey kırpım (üstten %28 kesildi, yatayda %30 merkez; çiçekler ortada, ışık sol üstte). Kırık beyaza %58 karıştırıldı (K-26). Yumuşatma yok; net sürümler WebP kalite 82, çok hafif keskinleştirildi; küçük sürümler kalite 50 (K-27) |

## Referans logoları (K-23, K-45)

**Ajansın gönderdiği dosyalar (K-45).** Orijinaller `kaynak/referanslar/musteri/` (siteye girmez), işleme `kaynak/referanslar/musteri.py`. PDF varsa o kullanıldı (şeffaf zeminle çizildi). Her logo için iki dosya, aynı kırpım ve 2x boyut: `{slug}.webp` tek renkli maske (beyaz + alfa, kayıpsız; sitede rengi CSS verir, `#4f4a45`) ve `{slug}-renk.webp` logonun kendi renkleri (şeffaf zemin; `/referanslar/` sayfasında üzerine gelince). Boyut ve ağırlık `balance.py` ile aynı kurallarla (aynı alan, yoğun mürekkepte alfa azaltılır); çok geniş yazı logolarında alt yükseklik 34 px. İnce çizgili Dolcevita, Tacev, Gül Öner 2x ölçekte biraz kalınlaştırıldı.

| Marka | Dosya (ajansın klasöründe) | Not |
|---|---|---|
| İlter Antrepo | `eski/Asset 9@2x.png` | Beyaz logo, 651 px; en düşük çözünürlüklü kaynak. Renkli sürümde koyu baskı |
| Dolcevita | `eski/dolcevita(beyaz)[45920].pdf` | PDF siyah çiziliyor |
| Dekart Akademi | `dekart logo.png` | |
| Miniopolis | `eski/miniopolis (2).pdf` | Beyaz zemin ayıklandı |
| Tacev Teknoloji | `TACEV LOGOLAR/TACEV Teknoloji/TACEV Teknoloji - PDF.pdf` | Beyaz daire ayıklandı |
| Otokoç 2. El | `eski/O2_Logo_RGB.pdf` (1. sayfa) | Turuncu rozet: maskede yazısı oyulmuş dolu daire |
| Eurorepar | `eurorepar siyah.png` | Bayi adı logonun içinde (Eksikler tablosu) |
| Gül Öner | `gül öner logo.png` | |
| Elif Tahmaz | `elif tahmaz logo.png` | |
| Emlak Noktası | `eski/EMLAK NOKTASI.pdf` | Beyaz kutu ayıklandı |
| Simge Doğru | `simge doğru logo.png` | |
| Gast.co | `eski/gast.co emblem2.pdf` | Turuncu rozet: maskede yazısı oyulmuş dolu daire |
| Nefit | `eski/LOGO RENK.png` | |
| Nazik Home | `eski/Nazik_Home_Logo_Transparent.png` | PDF'in sayfası boş (çizim yalnızca Illustrator verisinde), şeffaf PNG kullanıldı. Beyaz logo, renkli sürümde koyu baskı |
| Beyhan Özçelik | `eski/Asset 12@2x.png` | Beyaz logo, net. Renkli sürümde koyu baskı |
| Marblebeyond | `eski/Marblebeyond logo.png` | |

**Değişmeyenler:** Özsüt, Doğa Koleji, Anka (eski sitenin anasayfasındaki logolar; `extract.py`: rozet zemini ayıklanır, logo rozet renginden uzaklıkla tek renkli maskeye çevrilir) ve Ninova Premium (ninovapremium.com, `extract_resmi.py`). Maskeleri aynı; renkli sürümleri aynı kaynaklardan `musteri.py` ile çıkarıldı. Eski sitenin öbür logoları ve ilk resmî site logoları (Dekart, Emlak Noktası, Tacev) `kaynak/referanslar/` içinde kaldı, sitede ajansın dosyalarından üretilenler var.

Ürünlerimiz kart görselleri ve paket sayfalarının görselleri (`public/media/kamera-v2/{parcali,yari,birlesik}-{480,800}.webp`: Starter parçalı, Premium yarı birleşik, Dijital 360° birleşik) lisanslı fotoğraf değil; sitenin kendi kamera videosunun (Veo) ilk, orta ve son karesi (K-33).

## Teklif butonları (K-38)

Bütün WhatsApp butonları "Teklif al" (`site.ts` → `quote`). Mesaj: "Merhaba, teklif almak istiyorum." Paket sayfalarında: "Merhaba, {paket} paketi için teklif almak istiyorum."
