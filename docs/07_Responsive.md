# 07 — Responsive Tasarım ve Erişilebilirlik

## Kırılma noktaları

| Ad | Genişlik | Not |
|---|---|---|
| Mobil | < 860 px | Tek sütun, mobil kuralları (`@media (max-width: 860px)`) |
| Masaüstü | ≥ 860 px | |

Kontrol edilen genişlikler: **360, 390, 768, 1024, 1440 px**. Yükseklik de önemlidir: yapışkan bölümler **1440×800** ve **1440×900**'de ayrıca kontrol edilir (MacBook ekranları ~800 px yüksekliktedir).

Mobil yükseklikler için `100svh` kullanılır (adres çubuğu açılıp kapanınca zıplamaz). `100vh` yalnızca yedek olarak yazılır.

## Bölüm bazında mobil davranış

| Bölüm | Mobilde |
|---|---|
| Kamera sahnesi | 960 px kareler, kamera kadrajda kalacak şekilde ölçek; yapışkan alan masaüstüyle aynı oranda (2–3 kaydırma) |
| Diğer bölümler | Tasarlandıkça eklenecek |

## Kurallar

- 360 px'te yatay kaydırma olmaz (`overflow-x: clip` gövdede var, ama taşmayı gizlemek yerine düzelt).
- Font boyutları `clamp()` ile akışkan.
- Dokunma hedefleri en az 44×44 px.
- Hover'a bağlı bilgi yok; dokunmatik ekranda her şey hover olmadan da görülür.

## Erişilebilirlik

- `<html lang="tr">`, tek `h1` (açılış), bölüm başlıkları `h2`.
- Parçalara bölünmüş başlıkların tam metni `aria-label` ile verilir, parçalar `aria-hidden`.
- Dekoratif görsel/canvas `aria-hidden`; taşıdığı bilgi HTML metin olarak da var.
- Kamera sahnesi: 3 kare de mobilde görünür; mobilde 960 px WebP kullanılır, kamera yatay kadrajda kalacak şekilde ölçeklenir (gerekirse `object-fit: cover` + odak noktası).
- Menü butonunda `aria-expanded` / `aria-controls`; menü kapalıyken bağlantılar `tabIndex={-1}`. Esc menüyü kapatır.
- Odak halkası görünür (`:focus-visible` turuncu çerçeve).
- Form alanlarında görünmez ama ekran okuyucuya açık `label` var; hata mesajı `role="status"` ile okunur.
- Renk kontrastı: turuncu zeminde küçük beyaz metin kullanılmaz (bkz. `02_TasarimSistemi.md`).
- "Hareketi azalt" ayarına uyulur (bkz. `06_Animasyon.md`).
