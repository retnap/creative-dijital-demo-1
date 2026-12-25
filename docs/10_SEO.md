# 10 — SEO

## Mevcut

- `<html lang="tr">`, `metadataBase: https://creativedijital.istanbul`
- Başlık: "Creative Dijital Ajans | İstanbul ve Aydın'da 360° dijital ajans" (K-36; konum SEO için başlıkta kalır)
- Açıklama: hizmetler + İstanbul ve Aydın
- Open Graph: başlık, açıklama, `tr_TR`, `website`
- `robots.txt` (her şeye izin, sitemap adresi), `sitemap.xml` (anasayfa, `/hakkimizda/` ve üç paket sayfası, K-24, K-30)
- Tek `h1` (açılış başlığı), bölüm başlıkları `h2`
- Statik HTML: içerik JS çalışmadan da kaynakta var (yorumların metni dahil)

## Yapılacaklar

- [ ] OG görseli (1200×630) ve Twitter kartı
- [x] Favicon ve `apple-touch-icon` (göz simgesinden; `src/app/icon.svg`, `apple-icon.png`, K-22)
- [ ] JSON-LD: `ProfessionalService` / `LocalBusiness` (ad, adres, telefon, e-posta, hizmet bölgesi İstanbul ve Aydın, `sameAs` sosyal medya). Yalnızca gerçek bilgiler.
- [x] Kanonik URL (`alternates.canonical`, K-22; Hakkımızda sayfasının ve paket sayfalarının kendi başlığı, açıklaması ve kanonik adresi var, K-24, K-30). Eski `/paketler/yukselis/` → `/paketler/premium/` 301 (`.htaccess`, `vercel.json`)
- [ ] Görseller yerele taşınınca anlamlı dosya adları
- [ ] Google Search Console'a sitemap gönderimi (yayından sonra)
- [ ] Eski sitedeki sayfa adresleri (`/hizmet-sosyal-medya-14`, `/resim-galerisi` vb.) için `.htaccess` 301 yönlendirmeleri → ana sayfadaki ilgili bölüme. Eski adreslerin listesi yayından önce çıkarılmalı.

## Kurallar

- Başlık ≤ 60 karakter, açıklama ≤ 155 karakter.
- Anahtar kelimeler doğal metinde: "dijital ajans İstanbul", "sosyal medya yönetimi", "Meta reklam", "Google Ads", "web tasarım", "Aydın".
- WebGL ya da canvas içinde kalan metin arama motoru tarafından okunmaz; önemli her metin HTML'de de bulunmalı.
