"""Referans logolarını tek renkli alfa maskesine çevirir (K-23).

Her logo bir rozetin (daire ya da kart) içinde, saydam zeminde geliyor. Rozetin rengi bulunur,
logo = rozet renginden uzaklık (koyu zeminde açık yazı da aynı yoldan çıkar: renk tersine dönmüş olur).
Rozet kenarının kenar yumuşatması dışarıda kalsın diye opak bölge birkaç piksel daraltılır.
Çıktı: beyaz + alfa PNG (maske), sonra balance.py boyut ve ağırlığı dengeler.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

SRC = Path(sys.argv[1])
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)

# dosya → kısa ad (slug). Citroën (2116126368) ve Beyhan Özçelik (2845931603) alt sıraya girmez.
LOGOS = {
    "2116328525": "favs",
    "2194526764": "ozsut",
    "2203930949": "etsa",
    "2222624059": "miniopolis",
    "2223620984": "cma",
    "2376928596": "nefit",
    "2386725255": "doga-koleji",
    "2443031434": "ilosh",
    "2508430821": "gastco",
    "2641925626": "sevgi-sokagi",
    "2770631293": "matfiz",
    "2832329995": "ozbey",
    "2852031635": "fizyoloop",
    "2932331896": "anka",
    "2976722656": "nazik-home",
    "3053031153": "aylin-gumus",
}

LO, HI = 28.0, 120.0  # renk uzaklığı → alfa rampası


def badge_color(rgb, opaque):
    h, w = opaque.shape
    y0, y1, x0, x1 = int(h * .2), int(h * .8), int(w * .2), int(w * .8)
    sub = rgb[y0:y1, x0:x1][opaque[y0:y1, x0:x1]]
    if len(sub) < 0.3 * (y1 - y0) * (x1 - x0):
        return None  # rozet yok, logo doğrudan saydam zeminde
    q = (sub // 8).astype(np.int32)
    keys = q[:, 0] * 1024 + q[:, 1] * 32 + q[:, 2]
    vals, counts = np.unique(keys, return_counts=True)
    k = vals[counts.argmax()]
    m = keys == k
    return sub[m].mean(0)


for f in sorted(SRC.iterdir()):
    slug = LOGOS.get(f.stem)
    if not slug:
        continue
    im = Image.open(f).convert("RGBA")
    a = np.asarray(im).astype(np.float32)
    rgb, alpha = a[..., :3], a[..., 3]
    opaque = alpha > 250
    bc = badge_color(rgb, opaque)
    if bc is None:
        ink = alpha / 255.0
    else:
        dist = np.sqrt(((rgb - bc) ** 2).sum(-1))
        ink = np.clip((dist - LO) / (HI - LO), 0, 1)
        # rozetin içi: opak bölge 8 px daraltılır (kenar yumuşatması ve gölge dışarıda)
        inner = Image.fromarray((opaque * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(17))
        ink *= np.asarray(inner) > 127
    mask = Image.fromarray((ink * 255).astype(np.uint8))
    bbox = mask.point(lambda v: 255 if v > 40 else 0).getbbox()
    mask = mask.crop(bbox)
    out = Image.new("RGBA", mask.size, (255, 255, 255, 0))
    out.putalpha(mask)
    out.save(OUT / f"{slug}.png")
    print(slug, f.stem, mask.size, None if bc is None else bc.round())
