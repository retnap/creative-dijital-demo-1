# 03 — Kamera Sahnesi (açılış)

> **Geçersiz (K-10).** Yerine `13_KameraDizisi.md` geçerli. Bu dosya yalnızca geçmiş kayıt.

## Malzeme

Claude Motion ile hazırlanmış 3 kare, 1920×1080, aynı kadraj ve ışık, siyah zemin:

| # | Dosya (`public/media/kamera/`) | İçerik |
|---|---|---|
| 1 | `01-daginik.webp` | Parçalar havada dağınık: lens (35 T1.5), adaptör halkaları, kafes, üst tutamak, monitör, batarya, rod'lar, vidalar |
| 2 | `02-yari-birlesik.webp` | Parçalar yaklaşmış, kısmen birleşik |
| 3 | `03-birlesik.webp` | Tam birleşik sinema kamerası, hafif açılı, zeminde ışık yansıması |

Her birinin 960 px mobil sürümü var (`-960.webp`). Orijinal PNG'ler `kaynak/kamera/` içinde (siteye girmez). Metin/adres `src/content/site.ts` → `camera`.

**Not:** Karelerde kamera konumu ve açısı aynı değil (1'de yatay sıralı ve önden, 3'te sola kaymış ve açılı). Bu yüzden düz çapraz geçiş (crossfade) "hayalet" görüntü verebilir — çözüm önerisi aşağıda.

## İstek

- Kaydırdıkça 1 → 2 → 3. Toplam **en fazla 2–3 kaydırma** (yaklaşık 200–250 svh yapışkan alan).
- Hızlı açılış, mobilde hafif. Hazır 3D model, WebGL zorunlu değil.
- Gerçekçi; geçişte kamera "birleşiyormuş" hissi.

## Önerilen yaklaşım (uygulamadan önce kullanıcıya sun)

1. **Yapışkan (sticky) sahne:** `section` ~240svh, içinde `position: sticky; top:0; height:100svh` sahne. İlerleme `ticker.ts` → `sectionProgress()` ile 0–1.
2. **Geçiş:** 3 `<img>` üst üste. Kareler arası geçişte opaklık + hafif ölçek/kaydırma (bir sonraki karenin kamera konumuna doğru `translate`/`scale`), böylece hayalet görüntü yerine "yaklaşma" hissi. Geçiş aralıkları kısa tutulur (ör. 0.25–0.4 ve 0.6–0.75), aralarda kare sabit durur.
3. **İsteğe bağlı güçlendirme:** geçiş anında ince hareket bulanıklığı (`filter: blur()` yalnızca geçişte, düşük değer) ya da maskeli açılma. Performansı ölç; mobilde kapat.
4. **Metin:** kare 1'de kısa giriş (ajans adı/tek cümle), kare 3'te ana mesaj + "iletişime geç". Metinler `site.ts`'te; kullanıcıyla birlikte yazılır.
5. **Erişilebilirlik:** `prefers-reduced-motion` → doğrudan kare 3 + metin, yapışkan alan yok. Görseller dekoratif değil; kare 3 için anlamlı `alt`.
6. **Performans:** kare 1 `fetchpriority="high"`, diğer ikisi `decode()` ile önceden hazır; geçiş yalnızca `transform`/`opacity`. Mobilde `srcset` ile 960 px.

### Alternatif (gerekirse)

Kareler arası daha akıcı hareket istenirse: Claude Motion'dan aynı kadrajda 24–48 karelik görüntü dizisi (image sequence) alınıp `<canvas>` üzerinde kaydırmaya bağlı oynatılır. Ağırlık artar (~0,6–1,5 MB); yalnızca kullanıcı onaylarsa.

## Kabul ölçütleri

- 1440×900, 1440×800, 390×844, 360×740'ta 3 kare de net, kamera kadrajın içinde.
- 2–3 tekerlek/kaydırma hareketiyle kare 3'e ulaşılıyor; geri kaydırınca ters çalışıyor.
- Takılma yok (Chrome Performance: kare süresi < 16 ms), CLS 0.
- Reduced-motion'da doğrudan son hal.
