# 10 — SEO

## Mevcut

- `<html lang="tr">`, `metadataBase: https://creativedijital.istanbul`
- Başlık: "Creative Dijital İstanbul — Kreatif Dijital Ajans"
- Açıklama: hizmetler + İstanbul ve Aydın
- Open Graph: başlık, açıklama, `tr_TR`, `website`
- `robots.txt` (her şeye izin, sitemap adresi), `sitemap.xml` (tek URL)
- Tek `h1` (açılış başlığı), bölüm başlıkları `h2`
- Statik HTML: içerik JS çalışmadan da kaynakta var (yorumların metni dahil)

## Yapılacaklar

- [ ] OG görseli (1200×630) ve Twitter kartı
- [ ] Favicon ve `apple-touch-icon` (göz simgesinden)
- [ ] JSON-LD: `ProfessionalService` / `LocalBusiness` (ad, adres, telefon, e-posta, hizmet bölgesi İstanbul ve Aydın, `sameAs` sosyal medya). Yalnızca gerçek bilgiler.
- [ ] Kanonik URL (`alternates.canonical`)
- [ ] Görseller yerele taşınınca anlamlı dosya adları
- [ ] Google Search Console'a sitemap gönderimi (yayından sonra)
- [ ] Eski sitedeki sayfa adresleri (`/hizmet-sosyal-medya-14`, `/resim-galerisi` vb.) için `.htaccess` 301 yönlendirmeleri → ana sayfadaki ilgili bölüme. Eski adreslerin listesi yayından önce çıkarılmalı.

## Kurallar

- Başlık ≤ 60 karakter, açıklama ≤ 155 karakter.
- Anahtar kelimeler doğal metinde: "dijital ajans İstanbul", "sosyal medya yönetimi", "Meta reklam", "Google Ads", "web tasarım", "Aydın".
- WebGL ya da canvas içinde kalan metin arama motoru tarafından okunmaz; önemli her metin HTML'de de bulunmalı.
