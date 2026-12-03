"""Extract clean, minimal SVGs from the Illustrator exports (no ids, no styles, currentColor fills).
Run from the site folder: python scripts/build-svg.py"""
import re
from pathlib import Path

SRC = Path("../ASSETS/1 - LOGOS/SVG")
OUT = Path("src/assets/svg")
OUT.mkdir(parents=True, exist_ok=True)

def paths(name):
    txt = (SRC / name).read_text(encoding="utf-8")
    vb = re.search(r'viewBox="([^"]+)"', txt).group(1)
    ds = re.findall(r'<path[^>]*?\sd="([^"]+)"', txt)
    return vb, ds

def write(out, vb, body, label):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{label}">{body}</svg>\n'
    (OUT / out).write_text(svg, encoding="utf-8")
    print(f"{out:28s} {len(svg)//1024 or 1} KB  viewBox {vb}")

# Wordmark compacta: one compound path.
vb, ds = paths("Blick_Logo-Horizontal-Compacta_Preto.svg")
write("wordmark.svg", vb, f'<path fill="currentColor" d="{ds[0]}"/>', "Blick")

# Wordmark compacta split by subpath, so letters can be animated one by one (construction section).
subs = re.findall(r'M[^M]+', ds[0])
print("wordmark subpaths:", len(subs))
(OUT / "wordmark-subpaths.txt").write_text("\n".join(s.strip() for s in subs), encoding="utf-8")

# Wordmark larga (with slogan at the side) and com slogan: keep every path.
for src, out in [("Blick_Logo-Horizontal-Larga_Branco.svg", "wordmark-larga.svg"),
                 ("Blick_Logo-com-Slogan_Branco.svg", "wordmark-slogan.svg")]:
    vb, ds = paths(src)
    write(out, vb, "".join(f'<path fill="currentColor" d="{d}"/>' for d in ds), "Blick, marketplace criativo de foto e vídeo")

# Symbol: body + dot as separate paths (dot gets its own class for color/animation).
vb, ds = paths("Blick_Simbolo_Preto-com-Detalhe-VerdeLimao.svg")
write("symbol.svg", vb, f'<path class="sym-body" fill="currentColor" d="{ds[0]}"/><path class="sym-dot" fill="#8fff00" d="{ds[1]}"/>', "Símbolo Blick")

# Sprite with <symbol>s for <use>: paths carry no fill, so each <use> sets fill/color.
COMPONENTS = Path("src/components")
COMPONENTS.mkdir(parents=True, exist_ok=True)
vb_w, ds_w = paths("Blick_Logo-Horizontal-Compacta_Preto.svg")
vb_s, ds_s = paths("Blick_Simbolo_Preto-com-Detalhe-VerdeLimao.svg")
vb_l, ds_l = paths("Blick_Logo-Horizontal-Larga_Branco.svg")
vb_g, ds_g = paths("Blick_Logo-com-Slogan_Branco.svg")
sprite = f'''<!-- Sprite gerado por scripts/build-svg.py: não editar à mão -->
<svg class="sprite" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g-lime-white" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8fff00"/><stop offset=".71" stop-color="#fff"/></linearGradient>
    <linearGradient id="g-lime-black" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8fff00"/><stop offset=".71" stop-color="#000"/></linearGradient>
  </defs>
  <symbol id="wm" viewBox="{vb_w}"><path d="{ds_w[0]}"/></symbol>
  <symbol id="wm-larga" viewBox="{vb_l}">{"".join(f'<path d="{d}"/>' for d in ds_l)}</symbol>
  <symbol id="wm-slogan" viewBox="{vb_g}">{"".join(f'<path d="{d}"/>' for d in ds_g)}</symbol>
  <symbol id="sym" viewBox="{vb_s}"><path d="{ds_s[0]}"/><path class="sym-dot" d="{ds_s[1]}"/></symbol>
  <symbol id="sym-body" viewBox="{vb_s}"><path d="{ds_s[0]}"/></symbol>
</svg>
'''
(COMPONENTS / "sprite.html").write_text(sprite, encoding="utf-8")
print("sprite.html", len(sprite) // 1024, "KB")
# Raw symbol paths for inline use (loader DrawSVG needs real paths, not <use>).
(OUT / "symbol-paths.json").write_text(__import__("json").dumps({"viewBox": vb_s, "body": ds_s[0], "dot": ds_s[1]}), encoding="utf-8")
