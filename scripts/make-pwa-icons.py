"""Generuje ikony PWA (pełny kwadrat bez przezroczystości – iOS sam zaokrągla rogi).

Uruchomienie: python scripts/make-pwa-icons.py  (wymaga Pillow)
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
HIVIS, INK, STRIPE = "#ffb800", "#1e2938", "#ebebeb"
FONTS = ["/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf", "arialbd.ttf", "DejaVuSans-Bold.ttf"]


def font(size):
    for f in FONTS:
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    raise SystemExit("brak pogrubionego fontu")


def icon(size, safe=1.0):
    """safe < 1 zmniejsza treść (ikona „maskable” Androida przycina brzegi)."""
    s = 1024
    im = Image.new("RGB", (s, s), HIVIS)
    d = ImageDraw.Draw(im)
    k = safe
    cy = s / 2
    d.text((s / 2, cy - 90 * k), "DE", font=font(int(440 * k)), fill=INK, anchor="mm")
    for top in (cy + 190 * k, cy + 290 * k):
        d.rectangle((0, top, s, top + 62 * k), fill=STRIPE)
    return im.resize((size, size), Image.LANCZOS)


out = ROOT / "public" / "icons"
out.mkdir(parents=True, exist_ok=True)
icon(180).save(out / "apple-touch-icon.png", optimize=True)
icon(192).save(out / "icon-192.png", optimize=True)
icon(512).save(out / "icon-512.png", optimize=True)
icon(512, safe=0.78).save(out / "maskable-512.png", optimize=True)
print("ok:", sorted(p.name for p in out.iterdir()))
