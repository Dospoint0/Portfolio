"""Render site/og-image.png, the 1200x630 social preview card.

Uses the site's own palette, vendored fonts and hero poster so the preview
matches the homepage. Requires Pillow with WebP and FreeType support:

    python3 scripts/og-image.py
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent / "site"
W, H = 1200, 630
PAPER, LIGHT, INK, RUST, GOLD = "#f6ead1", "#fff3dd", "#351f1a", "#9c3d2a", "#edb753"
STRIPES = ["#811638", "#0b7978", "#fcb632", "#f27238", "#c32327"]


def inter(size, weight):
    font = ImageFont.truetype(str(ROOT / "vendor/inter.woff2"), size)
    font.set_variation_by_axes([weight])
    return font


serif = ImageFont.truetype(str(ROOT / "vendor/instrument-serif.ttf"), 178)
serif_italic = ImageFont.truetype(str(ROOT / "vendor/instrument-serif-italic.ttf"), 178)

card = Image.new("RGB", (W, H), PAPER)
draw = ImageDraw.Draw(card)

# Five-colour ribbon down the left edge, echoing the homepage trail.
for i, colour in enumerate(STRIPES):
    draw.rectangle([i * 12, 0, i * 12 + 10, H], fill=colour)

left = 104
draw.line([left, 92, left + 34, 92], fill=INK, width=3)
draw.text((left + 46, 92), "SOFTWARE ENGINEER", font=inter(22, 700), fill=INK, anchor="lm")
draw.text((left, 128), "Backend, Systems & AI", font=inter(28, 600), fill=RUST, anchor="lm")

draw.text((left - 6, 168), "Naif", font=serif, fill=INK, anchor="la")
draw.text((left - 6, 300), "Lohani", font=serif_italic, fill=RUST, anchor="la")

draw.text((left, 530), "RIYADH, SAUDI ARABIA", font=inter(21, 700), fill=INK, anchor="lm")
draw.text((left, 564), "github.com/Dospoint0", font=inter(21, 500), fill=INK, anchor="lm")

# Poster in a gold mat with the hero's hard ink shadow.
poster = Image.open(ROOT / "vintage-computers.webp").convert("RGB")
pw = 430
poster = poster.resize((pw, round(poster.height * pw / poster.width)), Image.LANCZOS)
x, y, pad = 676, (H - poster.height) // 2 - 6, 14
frame = [x - pad, y - pad, x + pw + pad, y + poster.height + pad]
draw.rectangle([c + 12 for c in frame], fill=INK)
draw.rectangle(frame, fill=GOLD, outline=INK, width=2)
card.paste(poster, (x, y))

card.save(ROOT / "og-image.png", optimize=True)
print(f"Wrote {ROOT / 'og-image.png'}")
