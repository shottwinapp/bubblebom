"""Uygulama ikonlarini uretir: python tools/make_icons.py"""
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "icons")
S = 1024


def draw(k):
    """k: icerik olcegi (maskable ikonda kenar payi icin kucuk)"""
    im = Image.new("RGB", (S, S), "#36a9e1")
    def e(x, y, rx, ry, col, layer=None):
        d = ImageDraw.Draw(layer or im)
        d.ellipse([S/2+(x-rx)*k, S/2+(y-ry)*k, S/2+(x+rx)*k, S/2+(y+ry)*k], fill=col)
    e(0, 240, 290, 100, "#ff6b6b")
    e(0, 205, 200, 50, "#c94c4c")
    e(0, -10, 235, 235, "#ffd43b")
    e(30, -260, 45, 60, "#ffd43b")
    for s in (-1, 1):
        e(s*95, -70, 36, 36, "#3b2f3a"); e(s*95+12, -84, 13, 13, "#ffffff")
    e(0, 55, 115, 58, "#ff922b")
    e(0, 38, 90, 18, "#d9660f")
    glass = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    e(0, 0, 430, 430, (255, 255, 255, 235), glass)
    e(0, 0, 402, 402, (190, 236, 255, 60), glass)
    e(-215, -250, 75, 50, (255, 255, 255, 235), glass)
    e(255, 235, 32, 32, (255, 255, 255, 200), glass)
    return Image.alpha_composite(im.convert("RGBA"), glass).convert("RGB")


os.makedirs(OUT, exist_ok=True)
for name, size, k in [("icon-180", 180, 1.08), ("icon-192", 192, 1.08), ("icon-512", 512, 1.08), ("icon-maskable-512", 512, 0.88)]:
    draw(k).resize((size, size), Image.Resampling.LANCZOS).save(os.path.join(OUT, name + ".png"), optimize=True)
