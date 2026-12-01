"""
Fontların Türkçe alt kümesi (K-20). Çıktı: src/fonts/*.woff2

Kaynak TTF'ler (OFL) bu klasöre indirilir:
  curl -sSLfo archivo.ttf "https://github.com/google/fonts/raw/main/ofl/archivo/Archivo%5Bwdth,wght%5D.ttf"
  curl -sSLfo manrope.ttf "https://github.com/google/fonts/raw/main/ofl/manrope/Manrope%5Bwght%5D.ttf"
Çalıştırma (geçici bir sanal ortamda):
  python3 -m venv /tmp/ft && /tmp/ft/bin/pip install fonttools brotli
  cd kaynak/fontlar && /tmp/ft/bin/python subset.py
Sitede yeni bir karakter (ör. başka bir dilin harfi) gerekirse U listesine eklenip yeniden üretilir.
"""
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

# Temel Latin, Latin-1 (Ç Ö Ü ë …), ğĞ ıİ şŞ, tireler, tırnaklar, madde imi, üç nokta, ‹ ›, ₺, oklar, eksi
U = "U+0020-007E,U+00A0-00FF,U+011E-011F,U+0130-0131,U+015E-015F,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+2039-203A,U+20BA,U+2190-2192,U+2212"


def run(src, out, limits):
    f = TTFont(src)
    if limits:
        f = instancer.instantiateVariableFont(f, limits)
    f.save("_tmp.ttf")
    o = subset.Options()
    o.flavor = "woff2"
    o.layout_features = ["*"]
    o.name_IDs = ["*"]
    o.notdef_outline = True
    font = subset.load_font("_tmp.ttf", o)
    s = subset.Subsetter(o)
    s.populate(unicodes=subset.parse_unicodes(U))
    s.subset(font)
    subset.save_font(font, out, o)


# Archivo: genişlik ekseni sitede kullanılan 72–100 aralığına daraltılır (font-stretch 72–80 %, canvas "condensed" 75 %)
run("archivo.ttf", "../../src/fonts/archivo-tr-var.woff2", {"wdth": (72, 100)})
run("manrope.ttf", "../../src/fonts/manrope-tr-var.woff2", None)
