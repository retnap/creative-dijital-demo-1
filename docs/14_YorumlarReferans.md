# 14 — Yorumlar sahnesi: Grail referansı

grail-app.com'un açılış sahnesi (kart halkası), Playwright ile 1440×900 ve 390×844'te incelendi (2026-12-01). Bu belge yalnızca **ölçü ve davranış** kaydıdır. Grail'in kodu, görselleri, dokuları, fontları ve metinleri kullanılmadı (CLAUDE.md kural 2). Bizim sahne kendi kodumuzla yazıldı (`src/components/reviewScene.ts`, K-21).

Yöntem: sayfa her 150 px'te bir kaydırılıp görüntü alındı. Zamanla dönen halkayı kaydırmanın etkisinden ayırmak için tarayıcı saati donduruldu (Playwright `clock`); fare tepkisi de donmuş saatle dört köşede ölçüldü. Ölçümler ekran görüntülerinden okundu.

## Yer

- Sahne sayfanın açılışı (hero). Canvas `position: fixed`, 1440×900'de ekranın üst 130 px'inin altında, 1440×770. Sayfa içeriği onun üstünden kayar.
- Başlık ("RECLAIM YOUR LIFE") ekranın üst kısmında, tam genişlikte, tek satır (1440'ta ~145 px serif). Halka başlığın hemen altından başlar; üst sıradaki karolar başlığın arkasından geçer, başlık önde.
- Mobilde (390) başlık iki satır, üstte; halka altında.

## Dizilim

- **Silindir (halka), sarmal değil.** Dikey eksen etrafında üç kat: ortadaki bantta beyaz kartlar, üstünde ve altında desenli karolar. Bantta da kartların arasında karo var. Karolar kartlarla yarım adım kaydırılmış, hafif rastgele yükseklik ve eğimle; yer yer kartlarla üst üste biner.
- **Eğim:** silindir sağa doğru aşağı eğik (~8–10°), üst kenarı geride: alt sıradaki karolar daha büyük ve ekranın altına kadar iner.
- **Bükülme:** kartlar ve karolar silindirin yüzeyine göre hafifçe bükülü.
- **Arka yarı:** kameradan uzaklaşan yüzler koyulaşır; arkaya dönük yüzler koyu ama seçilir.
- **Boyutlar (1440×900):** öndeki kart ~190×285 px (oran ~0,67, uzun); karo ~115×150 px (oran ~0,77). Halkanın ekrandaki genişliği ~950 px (ekranın ~%66'sı), merkezi yatayda ~%53, dikeyde ~%55.
- **Aralar:** öndeki iki kartın merkezleri arası ~1,6 kart genişliği; önde aynı anda ~3–4 kart görünür (bir turda ~8–9 kart yeri).
- **Mobil (390×844):** halka ekrandan geniş; öndeki kart ekran genişliğinin ~%56'sı (~218 px), yanlardakiler kenardan taşar.
- **Perspektif:** dar açılı kamera, halkaya hafif yukarıdan bakar.

## Kaydırmaya tepki

- Kaydırma konumuna **anında** bağlı: hızlı kaydırmadan 30 ms sonra sahne zaten yerinde (gecikme/yumuşatma yok; yumuşaklık Lenis'ten gelir).
- Halka **zamanla** döner (saat durunca durur): ~3 sn'de bir kart yeri, bir tur ~27 sn. Kaydırma halkayı belirgin döndürmez.
- Zaman çizelgesi (H = ekran yüksekliği):
  - **0 – 0,33 H:** başlık söner (0,33 H'de görünmez) ve kaydırmadan ~1,18 kat hızlı yukarı kayar.
  - **0 – 0,25 H:** halka biraz yükselir.
  - **0,25 – 0,6 H:** halka daralır; kartlar önce yan yana bir yelpaze, sonra sıkı bir deste olur; karolar dışarı dağılıp söner.
  - **0,5 – 0,7 H:** deste sıkışır, bir sonraki bölümün metninin arkasında alttan söner.
  - **1,15 – 1,5 H:** tek kart ekranın ortasında yeniden belirir ve bir sonraki bölümde telefonun ekranına dönüşür (bizde bu kısım yok).
- Toplam: halkadan desteye ~0,7 ekran, yani bir trackpad hareketi kadar. Eğri: başta yavaş, ortada hızlı, sonda yavaş (yumuşak başlangıç ve bitiş).
- Mobilde aynı sıra; deste ekranın üst-ortasında kalır, metin üstüne biner.

## Fareye tepki

- Var. Halka imlece doğru eğilir: sol üstte sol taraf aşağı, halka yukarıdan görünür; sağ altta sağ taraf daha aşağı, alt sıra öne gelir. Kenarda yaklaşık ±10–12°. Hareket ~0,5–1 sn'de yumuşakça oturur. Dokunmatikte yok.

## Bizim sahne (K-21) ve bilinçli farklar

| Konu | Grail | Bizim |
|---|---|---|
| Yer | Açılış, sabit canvas | Ürünlerimiz'den sonra; kart `cover.ts` ile biner, 200svh yapışık |
| Kartlar | Görev kartları | 7 yorum kartı (canvas dokusu: yanık turuncu tırnak, Manrope yorum, Archivo ad) |
| Karolar | Kendi desenleri | Kendi desenlerimiz: göz simgesi, dama, nokta, çizgi, halka, dalga, yarım daire, artı (turuncu, `--forest`, beyaz); üst + alt + bant, 21 karo |
| Kart oranı | ~0,67 | 0,69 (720×1040 doku) |
| Öndeki kart | ~190×285 px | ~230×333 px (ekran yüksekliğinin %37'si); yorum metni okunsun diye biraz büyük. Mobilde genişliğin %56'sı |
| Halka genişliği | ekranın ~%66'sı | ~%62–66 (yarıçap 2,6 kart) |
| Eğim | sağ aşağı, üst geride | aynı: x 0,16 rad, z −0,13 rad |
| Fare | ±10–12° | ±~12° (x 0,22, z 0,20 rad, kenarda yarısı), yalnızca ince işaretçi |
| Boşta dönüş | ~27 sn/tur | 36 sn/tur (yorum okunsun diye biraz yavaş) |
| Kaydırmada dönüş | yok | var: yapışmanın ilk ekranında halka 6/7 tur dönerek 7 yorumu öne getirir (Grail'de okunacak metin yok, bizde var) |
| Toplanma | 0–0,7 H | aynı oranlar, yapışmanın 1,0–1,7 ekranında: başlık 0,25 H'de söner (Grail 0,33 H; bizde navbar'a binmesin), halka 0,35 H'ye kadar yükselir, daralma 0,25–0,6 H, sıkışma 0,5–0,7 H |
| Son | Deste söner, kart telefona döner | Deste ekranın ortasında durur, 0,3 ekran sonra bölüm biter, footer normal akışla gelir |
| Okunurluk | — | Kameraya dönük kartlar karoların hep üstünde çizilir |

Kaldırılanlar (K-19'dan): yatay trackpad ve parmak hareketi, ← → tuşları, alttaki 7 çizgilik gösterge, `aria-live` duyurusu, `html { overscroll-behavior-x: none }`. Kalanlar: ekran okuyucu listesi (HTML `figure` + `blockquote`), hareketi azalt / WebGL yok → düz ızgara.

Karşılaştırma görüntüleri: `docs/ekran/k21-karsilastirma-1440.jpg`, `docs/ekran/k21-karsilastirma-390.jpg` (solda Grail, sağda bizim, aynı kaydırma anları).
