"""Subset the brand fonts (Latin + punctuation) and convert to WOFF2.
Run: python -I scripts/build-fonts.py  (from the site folder)"""
from pathlib import Path
from fontTools import subset

SRC = Path("../ASSETS/3 - TIPOGRAFIA")
OUT = Path("public/fonts")
OUT.mkdir(parents=True, exist_ok=True)

# Basic Latin, Latin-1, Latin Extended-A, typographic punctuation, arrows, degree, multiply.
UNICODES = "U+0020-007E,U+00A0-00FF,U+0100-017F,U+2010-2027,U+2030-203A,U+20AC,U+2122,U+2190-2193,U+2197,U+2198,U+21BA,U+21BB,U+00D7,U+2715,U+25CF,U+221E"

FILES = {
    "BebasNeue-Regular.ttf": SRC / "Bebas_Neue/BebasNeue-Regular.ttf",
}
for w in ["Thin", "ExtraLight", "Light", "Regular", "Medium", "SemiBold", "Bold", "ExtraBold", "Black",
          "Italic", "LightItalic", "MediumItalic", "BoldItalic", "BlackItalic"]:
    FILES[f"Gontserrat-{w}.ttf"] = SRC / f"gontserrat/Gontserrat-{w}.ttf"

for name, path in FILES.items():
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    font = subset.load_font(str(path), opts)
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=subset.parse_unicodes(UNICODES))
    sub.subset(font)
    dest = OUT / name.replace(".ttf", ".woff2")
    subset.save_font(font, str(dest), opts)
    print(f"{dest.name:36s} {path.stat().st_size//1024:5d} KB -> {dest.stat().st_size//1024:4d} KB")
