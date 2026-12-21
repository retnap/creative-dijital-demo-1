# CLAUDE.md — Creative Dijital İstanbul Web Sitesi (v2)

## Her oturumda önce

1. **`impeccable` skill'ini çağır**, sonra **`frontend-design`**. Ön yüz kodu yazmadan önce, her oturumda, istisnasız. İlk oturumda `/impeccable init` (ya da `teach-impeccable`) ile projeyi tanıt; ortaya çıkan proje/tasarım dosyalarını önce kullanıcıya göster.
2. Türkçe metin yazacaksan ya da düzenleyeceksen **`turkce-imla`** skill'ini çağır.
3. Animasyon takılıyorsa **`fixing-motion-performance`** kullan.
4. Yapacağın işle ilgili `docs/` dosyalarını oku. Kilometre taşı sonunda **`site-kontrol`** skill'ini çalıştır.

## Proje

**Creative Dijital İstanbul** ajansının kendi sitesi (creativedijital.istanbul). İstanbul ve Aydın merkezli kreatif dijital ajans: kurumsal kimlik, sosyal medya, Meta ve Google reklamları, web tasarım ve SEO, e-ticaret, fotoğraf ve video prodüksiyon.

Bu, sitenin **ikinci denemesi**. İlk deneme (`~/creative-dijital-site/creative-dijital-site`) kullanıcının içine sinmedi; oradan yalnızca içerik (`site.ts`), altyapı ve güvenlik/performans ayarları alındı. Tasarımı **taşınmaz**, sıfırdan kurulur.

Ana fikir: **sinema kamerası**. Kling AI ile üretilmiş birleşme videosunun kare dizisi kaydırdıkça canvas'a çizilir; parçalar uçup birleşir (K-10). Ayrıntılar `docs/13_KameraDizisi.md`.

Tek sayfa, Türkçe. Veritabanı, admin paneli, üyelik yok. İletişim WhatsApp üzerinden.

## En önemli 7 kural

1. **Kullanıcının isteğinin dışına çıkma.** Bölümleri kullanıcıyla birlikte belirle (`docs/12_Kararlar.md`, açık sorular). Kendi başına bölüm ya da özellik ekleme; öner, onay bekle.
2. **Başka sitelerin kodunu, görselini, metnini kopyalama.** Referanslar yalnızca his için.
3. **Mobil de çalışmalı.** 360, 390, 768, 1024, 1440 px (yükseklik 800 ve 900) Playwright ile kontrol. `docs/07_Responsive.md`.
4. **Hızlı olmalı.** Hedefler `docs/08_Performans.md`.
5. **"AI slop" görünüm yasak.** `docs/02_TasarimSistemi.md` → "Yapma" listesi. impeccable'ın denetimlerini kullan.
6. **Gerçek bilgi uydurma.** Müşteri adı, yorum, rakam, ödül, biyografi, sosyal medya hesabı uydurulmaz. Eksikse yer tutucu kalır ve `docs/04_Icerik.md` tablosuna yazılır.
7. **Bütün metinler ve medya adresleri `src/content/site.ts` içinde.** Bileşenlerin içine metin yazma.

## Teknoloji (karar verildi; değiştirmeden önce sor)

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict), **statik çıktı** (`output: "export"` → `out/`)
- **CSS Modules** + `src/app/globals.css`. Tailwind ya da UI kütüphanesi yok.
- **Lenis** yumuşak kaydırma + tek `requestAnimationFrame` döngüsü (`src/lib/ticker.ts`)
- Fontlar kendi sunucumuzda: Archivo ve Manrope değişken fontlarının Türkçe alt kümesi (`src/fonts/`, `@font-face` `globals.css`'te, K-20). Google Fonts CDN yok.
- Animasyon kütüphanesi (GSAP/Motion vb.) **henüz seçilmedi** (K-04); gerekirse öner, onay al.
- Barındırma: statik (Hostinger), güvenlik ve önbellek başlıkları `public/.htaccess`.

## Çalışma şekli

- Uygulamaya başlamadan önce planını kısaca anlat.
- Onaylanmış bölümleri istenmedikçe değiştirme. Aynı işi yapan ikinci bileşen ya da ikinci kaydırma döngüsü yazma.
- Kilometre taşı sonunda: ne yapıldı, oluşturulan/değiştirilen dosyalar, gözden geçirilecekler. Sonra **onay bekle**. Kilometre taşı içinde rutin kararlar için durma.
- Doküman değişikliklerini önce öner, onaydan sonra yap. Yeni karar → `docs/12_Kararlar.md`'ye K-numarasıyla.
- Her commit'ten önce `npm run lint` ve `npm run build`.
- Bağlam dolmak üzereyse onaylanmış kararları ve kilometre taşı durumunu özetle, sonra devam et.

## Doküman öncelik sırası

1. CLAUDE.md · 2. docs/12_Kararlar.md · 3. docs/13_KameraDizisi.md · 4. docs/02_TasarimSistemi.md · 5. docs/04_Icerik.md · 6. diğerleri

## Sırlar

Bu projede sır yoktur ve olmamalıdır. Repoya şifre, token, FTP/hosting bilgisi yazma. `.env*` okunmaz ve `.gitignore` içindedir.

## Klasör yapısı

```
creative-dijital-site-2/
├── CLAUDE.md
├── docs/                  # numaralı proje dokümanları
├── kaynak/kamera/         # Claude Motion çıktısı orijinal PNG'ler (siteye girmez)
├── public/media/kamera-v2/       # siteye giren WebP kopyalar (açılış 1920 ve 960 px, kart görselleri)
├── public/media/kamera-dizi-v2/  # kaydırma kare dizisi (masaustu/, mobil/)
├── public/.htaccess       # güvenlik başlıkları, HTTPS, önbellek
└── src/
    ├── app/               # layout.tsx, page.tsx, globals.css
    ├── components/        # bölüm başına Bileşen.tsx + Bileşen.module.css
    ├── content/site.ts    # tek doğruluk kaynağı
    └── lib/               # ticker.ts, cover.ts (bölüm geçişi), useInView
```
