# Revize raporu — 2026-12-25

Patronun 8 maddelik revizesi uygulandı. Her madde ayrı commit, **push edilmedi**. Kararlar `docs/12_Kararlar.md` → K-36 … K-43.

## Önce: sabah bakman gerekenler

1. **Hero'nun 2. ve 3. aşama metinleri** benim taslağım (aşağıda). Onay ya da düzeltme lazım.
2. **"Siz" diline çevrilen metinler** (aşağıdaki tablo). Özellikle footer başlığı "Anlat bakalım," → "Anlatın," oldu; "Anlatın bakalım," kulağa tuhaf geldi.
3. **Stüdyo sayfası metinleri** taslak: "Farklı konseptler, tek stüdyo.", "Konseptler", "Çekim gününüzü birlikte planlayalım.". **Konsept sayısını 6 aldım**, gerçek sayı ve konsept adları ajanstan gelmeli. Adları uydurmadım, etikette şimdilik yalnızca "Konsept 01" yazıyor.
4. **Premium çekim rozeti** "Ayda 1 gün profesyonel çekim" oldu. Rozet kısa olmalıydı, uzun cümle hemen altındaki büyük blokta duruyor. Bu kısaltma benim.
5. **Footer tanıtım cümlesi**: "kreatif dijital ajans" yerine "360° dijital ajans" yazdım, hero'daki konumlandırmayla uyumlu olsun diye. İstenmezse tek kelimelik değişiklik.
6. **"Yapay Zekâ" şapkalı** kaldı, patron öyle yazmış. Sitedeki şapkasız yazım tercihi yalnızca "hikaye" için kayıtlı. "Zeka" istenirse `site.ts` içinde iki yer değişir.
7. **Yeni iki hizmet görseli** (PR, Yapay Zekâ) geçici, Pexels'tan: `docs/04_Icerik.md`. Kanal logolu mikrofonların göründüğü bir aday vardı, onu seçmedim.
8. **İstanbul adresi** "Nişantaşı" oldu. Tam adres teyit edilecek (04'teki eksikler tablosunda).
9. **Hero h1** patronun yazdığı gibi her kelime büyük harfle başlıyor ("Dijital Dünyada Markanıza Yön Veriyoruz"). Sitedeki diğer başlıklar cümle düzeninde, ama metne dokunmadım.
10. **CLAUDE.md** başlığında ve proje tanımında hâlâ "Creative Dijital İstanbul" yazıyor. CLAUDE.md'yi onaysız değiştirmedim. PRODUCT.md, `turkce-imla` skill'i ve `docs/10_SEO.md` güncellendi.
11. **Lighthouse 100 → 95** görünüyor ama bu ortamdan kaynaklanıyor. Yedek sürümü aynı makinede aynı yöntemle ölçtüm, o da 95 çıktı (aşağıda). Yayına alınınca gerçek sunucuda yeniden ölçülmeli.

## Commit listesi

Eskiden yeniye:

| Commit | Madde |
|---|---|
| `ef91a2a` | 1. Kurumsal ad Creative Dijital Ajans, İstanbul adresi Nişantaşı; başlıkta konum kalır (K-36) |
| `fa84c97` | 2. Hero: sol üst marka satırı, yeni üç aşama metni ve Teklif al butonu; site "siz" diline çevrildi (K-37) |
| `56de6d6` | 3. Menü sırası ve Hizmet Paketleri adı; bütün WhatsApp butonları Teklif al, paket adı mesajda (K-38) |
| `b9a2ebd` | 4. Hizmetler 8 hizmet: patronun metinleri, iki yeni geçici görsel, 8 sekme; footer'da Marka Kimliği ve Dijital Reklam (K-39) |
| `03383d2` | 5. Hizmet paketleri: yeni sloganlar, sayfalarda ve tabloda tam içerik, Premium çekim bloğu Stüdyo'ya bağlı (K-40) |
| `daa9d34` | 6. Çalışma adımları 5 adım; geniş ekranda tek sıra, dar ekranda 3 + 2, telefonda alt alta (K-41) |
| `808f6f1` | 7. Stüdyo sayfası; menüde Stüdyo, sitemap (K-42) |
| `7635cb1` | 8. Referanslar planı kararlara yazıldı (K-43) |
| `da4ea51` | Kararlar K-36–K-42 |
| `c81a16f` | Düzeltme: ölçülü yedek fontlar (Hakkımızda ve Premium'da CLS 0,07 → 0,005) |
| `074b4e8` | Düzeltme: 641–760 px'teki menü sıkıştırması mobildeki göz bağlantısını 42 px'e düşürmüştü, yeniden 48×44 |
| (bu commit) | Rapor ve ekran görüntüleri |

## Yedek ve geri dönüş

İşe başlamadan önce (çalışma ağacı temizdi, ek commit gerekmedi):

- Etiket: `yedek-revize-oncesi-2026-12-25` → `b9a67a8`
- Dal: `yedek/revize-oncesi`
- Tek dosya: `../creative-dijital-yedek-2026-12-25.bundle` (bütün dallar ve etiketler, ~40 MB)

Hepsini geri almak için (push edilmediği için güvenli; commit edilmemiş değişiklikleri siler):

```sh
git reset --hard yedek-revize-oncesi-2026-12-25
```

Yalnızca bir maddeyi geri almak için: `git revert <commit>`.

Bundle'dan geri yüklemek için (repo kaybolursa):

```sh
git clone ../creative-dijital-yedek-2026-12-25.bundle creative-dijital-site-2-geri
cd creative-dijital-site-2-geri && git checkout yedek-revize-oncesi-2026-12-25
```

## Yeniden yazdığım metinler

### Hero

| Aşama | Başlık | Açıklama |
|---|---|---|
| 1 (patrondan, aynen) | Dijital Dünyada Markanıza Yön Veriyoruz | Strateji, kreatif üretim, teknoloji ve dijital pazarlamayı tek çatı altında buluşturan 360° dijital ajans. |
| 2 (benim) | Her parça aynı çatı altında. | Marka kimliğinden sosyal medyaya, dijital reklamdan web sitesine ve e-ticarete kadar markanızın bütün dijital süreçlerini tek ekiple, veriye dayanarak yönetiyoruz. |
| 3 (benim) | Sıra sizin markanızda. | Hedeflerinizi bize anlatın; markanıza özel stratejiyi ve teklifimizi hazırlayalım. **[Teklif al]** |

2. aşamadaki "Her parça" ifadesi, aynı anda ekranda dağılan kamera parçalarına gönderme. "Fikirden kareye, tek ekip" sitenin hiçbir yerinde kalmadı.

### "Siz" diline çevrilenler

| Yer | Önce | Sonra |
|---|---|---|
| Anasayfa, "Peki biz kimiz?" 2. paragraf | Kurumsal kimliğinden sosyal medyana, reklamlarından sitene ve çekimine kadar yanındayız. | Marka kimliğinizden sosyal medyanıza, reklamlarınızdan web sitenize ve çekiminize kadar yanınızdayız. |
| Hizmet Paketleri başlığı | Nereden başlayacağını seç. | Nereden başlayacağınızı seçin. |
| Hizmet Paketleri açıklaması | … Bugünkü ihtiyacına uyanla başla, markan büyüdükçe bir üst pakete geç. | … Bugünkü ihtiyacınıza uyanla başlayın, markanız büyüdükçe bir üst pakete geçin. |
| Paket kartı butonu | Detayları gör | Detayları inceleyin |
| Paket sayfası sonu, başlık | Sıra senin markanda. | Sıra sizin markanızda. |
| Paket sayfası sonu ve footer, açıklama | WhatsApp'tan yaz, hızlıca dönelim. | WhatsApp'tan yazın, size hızlıca dönelim. |
| Yorumlar başlığı | Bizi bir de onlardan dinle. | Bizi bir de onlardan dinleyin. |
| Footer CTA başlığı | Anlat bakalım, / nereden başlıyoruz? | Anlatın, / nereden başlıyoruz? |
| Hakkımızda meta açıklaması | Creative Dijital İstanbul'u tanı: … | Creative Dijital Ajans'ı tanıyın: … |
| Anasayfa → Hakkımızda bağlantısı | Hikayemizi oku | Hikayemizi okuyun |
| Hakkımızda sloganı | Dijital dokunuşla markana değer katıyoruz. | Dijital dokunuşla markanıza değer katıyoruz. |
| Hakkımızda, "Biz kimiz?" 2. paragraf | … sürecin her aşamasında yanındayız. | … sürecin her aşamasında yanınızdayız. |
| `site.ts` yorumlarındaki başlık seçenekleri | "Markan büyüdükçe …", "Fikrin hazırsa …", "… senin markan olsun." | "Markanız büyüdükçe paketiniz de büyür.", "Fikriniz hazırsa, / ekip de hazır.", "Bir sonraki kare / sizin markanız olsun." |

Çevrilmeyip **yerine patronun metni gelenler**: hero 1. aşama, 8 hizmet metni, 5 çalışma adımı, paket sloganları, bütün butonlar ("Teklif al").

Ad değişikliği yüzünden yeniden kurulan cümleler ("Ajans … ajans" tekrarı olmasın diye):
- "Creative Dijital, İstanbul ve Aydın'da ekipleri olan bir kreatif dijital ajans." → "Creative Dijital Ajans olarak İstanbul ve Aydın'da ekiplerimizle çalışıyoruz."
- "Creative Dijital İstanbul, İstanbul ve Aydın merkezli bir kreatif dijital ajans." → "Creative Dijital Ajans olarak İstanbul ve Aydın merkezli çalışıyoruz."

Diğer yeni metinler (benim):
- Paket karşılaştırma açıklaması: "Her paket bir öncekinin bütün hizmetlerini içerir; tabloda her paketin bütün hizmetleri tek tek yazıyor."
- Stüdyo: başlık "Farklı konseptler, tek stüdyo.", açıklama "Farklı konseptlerle hazırlanmış stüdyomuzda markanızın fotoğraf ve video içeriklerini üretiyoruz.", galeri "Konseptler" / "Her konsept ayrı bir set. Markanıza ve içeriğinize uyanı birlikte seçelim.", son "Çekim gününüzü birlikte planlayalım.", buton "Stüdyo çekimi için teklif al".
- Hizmet sekme adları: Marka Kimliği, Sosyal Medya, Dijital Reklam, Web & SEO, E-Ticaret, Prodüksiyon, PR & İletişim, Yapay Zekâ.

Bütün metinler `turkce-imla` listesine göre kontrol edildi (de/da, ekler, kısaltmalar, buton sonunda nokta yok, "hikaye" şapkasız).

## Belirsizlikler ve seçtiklerim

- **Sol üst logo, orta genişlikler:** 5 bağlantılı kapsül ~750 px. Kapsülün yanına sığdığı ≥ 1300 px'te logo solda, kapsülle aynı hizada duruyor ve kapsül beyaza dönünce sönüyor. Daha dar ekranda (tablet ve mobil) kapsülün altında ortalı küçük bir satır, yalnızca ilk anda görünüyor (ekran yüksekliğinin %8'i kadar kaydırınca söner).
- **Premium bloğu anasayfa kartında:** patron detay sayfasını tarif etmişti. Kartta da aynı cümle küçük vurgulu bir kutuda duruyor; bağlantı yalnızca detay sayfasında.
- **"Bu paketi konuşalım" mesajı:** artık "Merhaba, {paket} paketi için teklif almak istiyorum."
- **Mobil kapsüldeki "Yaz"** da "Teklif al" oldu (WhatsApp ikonu duruyor).
- **"Ürünlerimiz" → "Hizmet Paketleri":** görünen her yerde değişti; bölüm id'si `urunler` ve `/paketler/…` adresleri aynı kaldı.
- **Footer'daki "Kimlik" ve "Reklam":** footer tanıtım cümlesi "Marka kimliği … dijital reklam" oldu; paket grubu "Reklam, web ve performans" → "Dijital reklam, web ve performans".
- **Hakkımızda adımları:** eskiden anasayfadakilerin açıklamalı haliydi. Patron iki yer için aynı metni verdi, ikisi de aynı listeyi kullanıyor.
- **Menü sıkışması:** ≤ 1100 px ve 641–760 px'te bağlantı dolguları küçülüyor. 641 px'te kapsül taşmıyor.

## Stüdyo için düşündüğüm yerleşimler

1. **Uygulanan: "set turu".** Çerçeveli tam ekran açılış fotoğrafı ve satır satır gelen başlık. Ardından yapışkan bir sahne: dikey kaydırma kareleri yatayda ilerletiyor (kamera kaydırması gibi). Kareler kontakt baskısındaki gibi farklı oran ve hizada; altlarında "Konsept 01 — …" yazıyor, en altta turuncu bir ilerleme çizgisi var. Son bölümde büyük başlık ve teklif butonu. Seçme nedenim: sitenin kamera ve kaydırma diline en yakın yerleşim bu, az fotoğrafla da dolu görünüyor. Hareketi azalt açıksa yapışma yok, şerit parmakla yatay kaydırılıyor.
2. **Kontakt baskısı ızgarası.** Koyu zeminde film şeridi kenar işaretleri, kare numaraları ve grease kalemiyle daire içine alınmış "seçilmiş kareler". Farklı boyutlu kareler dikey akışta duruyor, tıklanınca büyük gösteriliyor. Fotoğraf çok gelirse daha iyi çalışır; şu an yer tutucularla boş bir ızgara gibi görünürdü.
3. **Konsept başına tam ekran panel.** Her konsept bir ekran: fotoğraf ekranı kaplıyor, konsept adı ve kısa açıklaması yapışkan kalıyor, hero'daki aşamalar gibi değişiyor. Her konsept için açıklama metni gerektiriyor (şu an yok) ve 6 konseptte sayfa çok uzuyor.

**Fotoğraf eklemek:** dosyayı `public/media/studyo/` içine koymak yeterli: `acilis.webp` (yatay, ≥ 1920 px) ve `konsept-01.webp` … `konsept-06.webp` (≤ 1600 px; `.jpg`/`.avif` da olur). Derleme klasörü okuyor, kod değişmiyor. Adlar ve alt metinler `site.ts` → `studio.concepts` içinde.

## Kontroller

- `npm run lint` ve `npm run build`: hatasız. `out/.htaccess` ve `out/studyo/index.html` var.
- **Responsive** (Playwright; 6 sayfa × 360, 390, 768, 1024, 1440 × 800/900 = 60 ölçüm, her ölçümde sayfa sonuna kadar kaydırıldı): yatay taşma yok, her sayfada tek h1. 44 px altında dokunma hedefi yok (bulunan tek sorun `074b4e8` ile düzeltildi).
- **CLS:** Hakkımızda 0,07 ve Premium 0,021'e çıkmıştı. Nedeni yeni metinlerin yedek fontta farklı satıra kırılmasıydı. Ölçülü yedek fontlarla 0,005 ve 0,000'a indi.
- **Güvenlik:** `npm audit --omit=dev` 0 açık. Repoda sır yok. `.htaccess` başlıkları `public/` ile `out/` arasında aynı.
- **Erişilebilirlik:** Lighthouse'un bulduğu kontrast ve "erişilebilir ad" uyarıları revizeden önce de vardı: animasyonun başındaki geçici yazı opaklıkları (Yorumlar ve manifesto) ve paket sayfasındaki "{paket} paketine geç" bağlantıları. Yedek sürümde de aynılar, dokunmadım.

### Lighthouse (mobil, 3 ölçümün ortancası)

Ölçüm yerelde, `npx serve` ile yapıldı. Önbellek başlıkları yok ve ölçüm yöntemi K-33'tekinden farklı. Karşılaştırma için yedek sürüm aynı makinede aynı yöntemle ölçüldü.

| Sayfa | Performans | LCP | CLS | TBT | Toplam | Erişilebilirlik | En iyi uygulamalar | SEO | Yedek sürüm (performans / LCP) |
|---|---|---|---|---|---|---|---|---|---|
| Anasayfa | 95 | 2,85 sn | 0,001 | 13 ms | 1.386 KB | 96 | 100 | 100 | 95 / 2,9 sn |
| Hakkımızda | 96 | 2,68 sn | 0,005 | 28 ms | 410 KB | 96 | 100 | 100 | 96 / 2,6 sn |
| Premium | 95 | 2,79 sn | 0,000 | 32 ms | 282 KB | 100 | 100 | 100 | 95 / 2,8 sn |
| Stüdyo | 96 | 2,64 sn | 0,002 | 32 ms | 259 KB | 100 | 100 | 100 | (yeni) |

## Ekran görüntüleri

`docs/ekran/revize-{1440x900,390x844}-{acilis,hizmetler,premium,studyo,studyo-galeri}.jpeg`. Açılış görüntüsünde sol üstteki logo görünüyor: masaüstünde kapsülün solunda, mobilde altında.

## Değişen dokümanlar

`docs/12_Kararlar.md` (K-36 … K-43), `docs/04_Icerik.md` (hizmetler, paketler, adımlar, stüdyo, teklif butonları, yeni görseller, eksikler), `docs/10_SEO.md` (başlık), `PRODUCT.md` (ad, adres), `.claude/skills/turkce-imla/SKILL.md` (ad, "siz" hitabı).
