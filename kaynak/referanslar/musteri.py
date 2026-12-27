"""Ajansın gönderdiği referans logolarını işler (K-45).

Kaynak: musteri/ (ajansın dosyaları, siteye girmez). PDF varsa o kullanılır (pdftocairo, şeffaf zemin).
Nazik Home PDF'inin sayfası boş (çizim yalnızca Illustrator verisinde), şeffaf PNG'si kullanılır.

Her logo için iki dosya, aynı kırpım ve aynı 2x boyut:
  {slug}.webp       tek renkli maske (beyaz + alfa, kayıpsız); sitede CSS maskesi, rengi CSS verir (#4f4a45)
  {slug}-renk.webp  logonun kendi renkleri, şeffaf zemin; /referanslar/ sayfasında üzerine gelince
Boyut ve ağırlık balance.py ile aynı kurallarla (aynı alan, yoğun mürekkepte alfa azaltılır).
Çok geniş yazı logoları (Dolcevita, Marblebeyond) için alt yükseklik sınırı 44 → 34 px.

Mürekkep modları:
  alpha    mürekkep = alfa (saydam zeminde tek ya da çok renkli logo, beyaz logo dahil)
  nowhite  mürekkep = alfa × beyazdan uzaklık (logonun içinde beyaz zemin ya da beyaz boşluk var)
  badge    dolu renkli rozet: maske rozetin içindeki beyaz çizgiler (rozet tersine döner, eski Gast.co gibi);
           renkli sürüm rozetin kendisi; ikisi de rozetin sınırına göre kırpılır, üst üste oturur
Mevcut dört logo (Özsüt, Doğa Koleji, Anka, Ninova) maskeleri değişmez; renkli sürümleri eski
kaynaklardan aynı yöntemle (extract.py, extract_resmi.py) çıkarılır ve maskenin boyutuna getirilir.

Kullanım: python3 musteri.py <çıktı klasörü>   (public/media/referanslar)
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

Image.MAX_IMAGE_PIXELS = None
HERE = Path(__file__).parent
SRC = HERE / "musteri"
OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)

AREA = 8400
H_MIN, H_MAX = 34, 84
D0 = 0.25
WHITE_LOGO = (43, 39, 36)  # beyaz logoların "kendi rengi" açık zeminde görünmez; koyu baskı

# slug: (dosya, mod, kalınlaştırma 2x px)
LOGOS = {
    "ilter-antrepo": ("ilter-antrepo.png", "alpha", 0),
    "dolcevita": ("dolcevita.pdf", "alpha", 3),
    "dekart": ("dekart-akademi.png", "alpha", 0),
    "miniopolis": ("miniopolis.pdf", "nowhite", 0),
    "tacev": ("tacev-teknoloji.pdf", "nowhite", 3),
    "otokoc-2el": ("otokoc-2el.pdf", "nowhite", 0),
    "eurorepar": ("eurorepar.png", "nowhite", 0),
    "gul-oner": ("gul-oner.png", "alpha", 3),
    "elif-tahmaz": ("elif-tahmaz.png", "alpha", 0),
    "emlak-noktasi": ("emlak-noktasi.pdf", "nowhite", 0),
    "simge-dogru": ("simge-dogru.png", "alpha", 0),
    "gastco": ("gastco.pdf", "nowhite", 0),
    "nefit": ("nefit.png", "alpha", 0),
    "nazik-home": ("nazik-home.png", "alpha", 0),
    "beyhan-ozcelik": ("beyhan-ozcelik.png", "alpha", 0),
    "marblebeyond": ("marblebeyond.png", "alpha", 0),
}


def load(name: str) -> np.ndarray:
    p = SRC / name
    if p.suffix == ".pdf":
        with tempfile.TemporaryDirectory() as tmp:
            base = Path(tmp) / "x"
            subprocess.run(["pdftocairo", "-png", "-transp", "-singlefile", "-f", "1", "-l", "1",
                            "-scale-to", "3000", str(p), str(base)], check=True)
            im = Image.open(f"{base}.png").convert("RGBA")
    else:
        im = Image.open(p).convert("RGBA")
        if max(im.size) > 4000:
            im.thumbnail((4000, 4000), Image.LANCZOS)
    return np.asarray(im).astype(np.float32)


def from_white(rgb: np.ndarray) -> np.ndarray:
    d = np.sqrt(((255 - rgb) ** 2).sum(-1))
    return np.clip((d - 24) / (90 - 24), 0, 1)


def inks(a: np.ndarray, mode: str):
    """(maske mürekkebi 0–1, renkli sürümün alfası 0–1, kırpım kutusu)"""
    rgb, alpha = a[..., :3], a[..., 3] / 255
    if mode == "alpha":
        ink = alpha
        col = alpha
    elif mode == "nowhite":
        ink = alpha * from_white(rgb)
        col = ink
    else:  # badge
        solid = Image.fromarray(((alpha > 0.98) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9))
        ink = (1 - from_white(rgb)) * (np.asarray(solid) > 127)
        col = alpha
    box = Image.fromarray((col * 255).astype(np.uint8)).point(lambda v: 255 if v > 40 else 0).getbbox()
    return ink, col, box


def size_for(r: float):
    h1 = min(H_MAX, max(H_MIN, (AREA / r) ** 0.5))
    return h1 * r, h1


def save_mask(ink: np.ndarray, slug: str, thin: int):
    m = Image.fromarray((ink * 255).round().astype(np.uint8))
    if thin:
        m = m.filter(ImageFilter.MaxFilter(thin))
    a = np.asarray(m).astype(np.float32) / 255
    d = a.mean()
    s = min(1.0, max(0.7, (D0 / d) ** 0.6)) if d > D0 else 1.0
    img = Image.new("RGBA", m.size, (255, 255, 255, 0))
    img.putalpha(Image.fromarray((a * s * 255).round().astype(np.uint8)))
    webp(img, OUT / f"{slug}.webp", lossless=True)
    return d, s


def save_color(rgb: np.ndarray, col: np.ndarray, slug: str, size):
    """rgb, col tam çözünürlükte ve kırpılmış; size 2x hedef."""
    lum = (rgb * col[..., None]).sum((0, 1)) / max(col.sum(), 1)
    if lum.min() > 225:  # beyaz logo
        rgb = np.broadcast_to(np.array(WHITE_LOGO, np.float32), rgb.shape)
    # renkler alfaya göre önceden çarpılıp küçültülür (kenarda beyaz hale kalmasın)
    pm = np.dstack([rgb * col[..., None], col * 255]).round().astype(np.uint8)
    im = Image.fromarray(pm, "RGBA").resize(size, Image.LANCZOS)
    p = np.asarray(im).astype(np.float32)
    al = p[..., 3:4] / 255
    rgb2 = np.where(al > 0, p[..., :3] / np.maximum(al, 1e-6), 0).clip(0, 255)
    out = Image.fromarray(np.dstack([rgb2, p[..., 3]]).round().astype(np.uint8), "RGBA")
    webp(out, OUT / f"{slug}-renk.webp", lossless=False)


def webp(img: Image.Image, path: Path, lossless: bool):
    with tempfile.TemporaryDirectory() as tmp:
        png = Path(tmp) / "x.png"
        img.save(png)
        args = ["-lossless", "-z", "9"] if lossless else ["-q", "82", "-alpha_q", "90", "-m", "6", "-sharp_yuv"]
        subprocess.run(["cwebp", "-quiet", *args, str(png), "-o", str(path)], check=True)


meta = {}
for slug, (name, mode, thin) in LOGOS.items():
    a = load(name)
    ink, col, box = inks(a, mode)
    x0, y0, x1, y1 = box
    ink, col, rgb = ink[y0:y1, x0:x1], col[y0:y1, x0:x1], a[y0:y1, x0:x1, :3]
    w1, h1 = size_for((x1 - x0) / (y1 - y0))
    W, H = round(w1 * 2), round(h1 * 2)
    small = np.asarray(Image.fromarray((ink * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)) / 255
    d, s = save_mask(small, slug, thin)
    save_color(rgb, col, slug, (W, H))
    meta[slug] = {"width": round(w1), "height": round(h1)}
    print(f"{slug:15s} {mode:8s} 1x {round(w1)}×{round(h1)}  kaynak {x1 - x0}×{y1 - y0}  dens {d:.3f}  alfa×{s:.2f}")

# Mevcut dört logo: yalnızca renkli sürüm
OLD = HERE  # eski site rozetleri (extract.py) ve resmi/ (extract_resmi.py)
KEPT = {"ozsut": "2194526764.png", "doga-koleji": "2386725255.png", "anka": "2932331896.png",
        "ninova": "resmi/ninova-premium.png"}
for slug, name in KEPT.items():
    a = np.asarray(Image.open(OLD / name).convert("RGBA")).astype(np.float32)
    rgb, alpha = a[..., :3], a[..., 3]
    if name.startswith("resmi/"):
        col = alpha / 255
    else:  # beyaz rozet: extract.py ile aynı (rozet renginden uzaklık, rozet içi 8 px daraltılmış)
        opaque = alpha > 250
        h, w = opaque.shape
        sub = rgb[int(h * .2):int(h * .8), int(w * .2):int(w * .8)][opaque[int(h * .2):int(h * .8), int(w * .2):int(w * .8)]]
        q = (sub // 8).astype(np.int32)
        keys = q[:, 0] * 1024 + q[:, 1] * 32 + q[:, 2]
        vals, counts = np.unique(keys, return_counts=True)
        bc = sub[keys == vals[counts.argmax()]].mean(0)
        dist = np.sqrt(((rgb - bc) ** 2).sum(-1))
        col = np.clip((dist - 28) / (120 - 28), 0, 1)
        inner = Image.fromarray((opaque * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(17))
        col *= np.asarray(inner) > 127
    box = Image.fromarray((col * 255).astype(np.uint8)).point(lambda v: 255 if v > 40 else 0).getbbox()
    x0, y0, x1, y1 = box
    size = Image.open(OUT / f"{slug}.webp").size
    save_color(rgb[y0:y1, x0:x1], col[y0:y1, x0:x1], slug, size)
    print(f"{slug:15s} renkli sürüm {size}")

(OUT / "_musteri_meta.json").write_text(json.dumps(meta, indent=1))
