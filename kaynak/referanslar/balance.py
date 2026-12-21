"""Logoları aynı görsel büyüklük ve ağırlığa dengeler, 2x WebP üretir (K-23).

Büyüklük: her logo aynı alanı kaplar (genişlik × yükseklik = AREA, 1x px), yükseklik sınırlı.
Kare ve yuvarlak logolar böylece geniş yazı logolarından daha uzun ama daha dar olur.
Ağırlık: mürekkep yoğunluğu (alfa ortalaması) hedefin üstündeyse alfa azaltılır (koyu değil açık gri
görünür), çok ince çizgili logolar (halkalı Favs ve Gast.co) 2x ölçekte biraz kalınlaştırılır.
Çıktı: 2x boyutlu beyaz + alfa WebP; sitede CSS maskesi olarak kullanılır, rengi CSS verir.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

RAW = Path(sys.argv[1])
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)

AREA = 8400          # 1x px²
H_MIN, H_MAX = 44, 84
D0 = 0.25            # hedef mürekkep yoğunluğu
THIN = {"favs": 3, "gastco": 3, "tacev": 3}  # MaxFilter boyutu (2x px)

meta = {}
for f in sorted(RAW.glob("*.png")):
    slug = f.stem
    m = Image.open(f).split()[3]
    w, h = m.size
    r = w / h
    h1 = min(H_MAX, max(H_MIN, (AREA / r) ** 0.5))
    w1 = h1 * r
    W, H = round(w1 * 2), round(h1 * 2)
    m = m.resize((W, H), Image.LANCZOS)
    if slug in THIN:
        m = m.filter(ImageFilter.MaxFilter(THIN[slug]))
    a = np.asarray(m).astype(np.float32) / 255
    d = a.mean()
    s = min(1.0, max(0.7, (D0 / d) ** 0.6)) if d > D0 else 1.0
    a = a * s
    img = Image.new("RGBA", (W, H), (255, 255, 255, 0))
    img.putalpha(Image.fromarray((a * 255).round().astype(np.uint8)))
    png = OUT / f"{slug}.png"
    img.save(png)
    webp = OUT / f"{slug}.webp"
    subprocess.run(["cwebp", "-quiet", "-lossless", "-z", "9", str(png), "-o", str(webp)], check=True)
    png.unlink()
    meta[slug] = {"width": round(w1), "height": round(h1)}
    print(f"{slug:14s} 1x {round(w1)}×{round(h1)}  dens {d:.3f}  alfa×{s:.2f}  {webp.stat().st_size} B")

(OUT / "_meta.json").write_text(json.dumps(meta, indent=1))
