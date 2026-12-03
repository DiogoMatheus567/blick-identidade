"""Optimize brand images for the web: AVIF + WebP at responsive widths, plus a JSON manifest.
Run from the site folder: python scripts/build-images.py"""
import json, re, unicodedata
from pathlib import Path
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
ROOT = Path("..")
OUT = Path("public/img")
OUT.mkdir(parents=True, exist_ok=True)
WIDTHS = [800, 1600, 2400]

SOURCES = (
    sorted((ROOT / "ASSETS/5 - MOCKUPS").glob("*.png"))
    + [ROOT / "ASSETS/2 - PALETA DE CORES/Prancheta 3.png"]
    + sorted(p for p in (ROOT / "ASSETS/4 - FUNDOS").iterdir() if p.suffix.lower() in {".png", ".jpg", ".webp"})
    + sorted(ROOT.glob("*.png"))
)

def slug(p):
    s = unicodedata.normalize("NFKD", p.stem).encode("ascii", "ignore").decode().lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:48].rstrip("-")

manifest = {}
for src in SOURCES:
    name = slug(src)
    im = Image.open(src)
    alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    im = im.convert("RGBA" if alpha else "RGB")
    if alpha and im.getextrema()[3][0] == 255:   # fully opaque: drop the alpha channel
        im, alpha = im.convert("RGB"), False
    entry = {"w": im.width, "h": im.height, "alpha": alpha, "src": str(src), "sizes": []}
    targets = sorted({min(w, im.width) for w in WIDTHS})   # a largura nativa entra quando fica abaixo de 2400
    for tw in targets:
        th = round(im.height * tw / im.width)
        r = im.resize((tw, th), Image.LANCZOS)
        r.save(OUT / f"{name}-{tw}.webp", "WEBP", quality=80, method=6)
        r.save(OUT / f"{name}-{tw}.avif", "AVIF", quality=58, speed=6)
        entry["sizes"].append(tw)
    manifest[name] = entry
    kb = sum((OUT / f"{name}-{w}.avif").stat().st_size for w in entry["sizes"]) // 1024
    print(f"{name:50s} {im.width}x{im.height} -> {entry['sizes']} avif {kb} KB", flush=True)

Path("src/assets/images.json").write_text(json.dumps(manifest, indent=1), encoding="utf-8")
print("done", len(manifest))
