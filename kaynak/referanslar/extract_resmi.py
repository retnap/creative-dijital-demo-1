"""Markaların resmî sitelerinden alınan logoları tek renkli alfa maskesine çevirir (K-29).

Kaynaklar (resmi/ klasöründe, siteye girmez):
  ninova-premium.png   ninovapremium.com
  dekart-akademi.webp  dekartakademi.com
  emlak-noktasi.png    emlaknoktasi.com
  tacev-teknoloji.svg  tacevteknoloji.com (beyaz çizgi; macOS qlmanage ile 1600 px'e çizilir)
Saydam zeminli dosyada mürekkep = alfa (renkler tek tona iner). Çıktı: beyaz + alfa PNG, sonra
balance.py boyut ve ağırlığı dengeler (Tacev ince çizgili, orada kalınlaştırılır).
Kullanım: python3 extract_resmi.py resmi/ <maske klasörü>
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

SRC = Path(sys.argv[1])
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)

LOGOS = {
    "ninova-premium.png": "ninova",
    "dekart-akademi.webp": "dekart",
    "emlak-noktasi.png": "emlak-noktasi",
    "tacev-teknoloji.svg": "tacev",
}


def load(path: Path) -> np.ndarray:
    """Alfa kanalı (0–1). SVG: beyaz çizgi koyuya çevrilip beyaz zeminde çizilir, koyuluk = alfa."""
    if path.suffix != ".svg":
        return np.asarray(Image.open(path).convert("RGBA").split()[3]).astype(np.float32) / 255
    with tempfile.TemporaryDirectory() as tmp:
        dark = Path(tmp) / path.name
        dark.write_text(path.read_text().replace('"#fff"', '"#000"'))
        subprocess.run(["qlmanage", "-t", "-s", "1600", "-o", tmp, str(dark)], check=True, capture_output=True)
        g = np.asarray(Image.open(Path(tmp) / f"{path.name}.png").convert("L")).astype(np.float32)
    return np.clip((255 - g - 18) / 72, 0, 1)


for name, slug in LOGOS.items():
    ink = load(SRC / name)
    mask = Image.fromarray((ink * 255).astype(np.uint8))
    mask = mask.crop(mask.point(lambda v: 255 if v > 40 else 0).getbbox())
    out = Image.new("RGBA", mask.size, (255, 255, 255, 0))
    out.putalpha(mask)
    out.save(OUT / f"{slug}.png")
    print(slug, mask.size)
