"""Generates the PLACEHOLDER app icon at snap/gui/sophion.png.

Replace the PNG with real artwork whenever you have it; nothing else needs to change.
Needs Pillow and `npm install` (it reuses the app's Merriweather font file):

    python3 scripts/make-placeholder-icon.py
"""
from PIL import Image, ImageDraw, ImageFont

SIZE = 512                 # snapcraft accepts 40x40..512x512; keep the file < 256 KB
SCALE = 4                  # draw big, then shrink, for smooth edges
S = SIZE * SCALE
BG, LINE, RED = (5, 5, 5, 255), (64, 64, 64, 255), (239, 68, 68, 255)  # app colours
FONT = "node_modules/@fontsource/merriweather/files/merriweather-latin-700-normal.woff"

img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# Rounded dark square.
d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=BG)

# The two guide lines from the reader view, with the focus letter between them.
y_top, y_bot = int(S * 0.27), int(S * 0.73)
for y in (y_top, y_bot):
    d.rectangle([int(S * 0.16), y - 3 * SCALE // 2, int(S * 0.84), y + 3 * SCALE // 2], fill=LINE)
cx = S // 2
tick = int(S * 0.06)
d.rectangle([cx - SCALE, y_top, cx + SCALE, y_top + tick], fill=LINE)   # top centre tick
d.rectangle([cx - SCALE, y_bot - tick, cx + SCALE, y_bot], fill=LINE)   # bottom centre tick

# Big red "S", centred between the lines.
font = ImageFont.truetype(FONT, int(S * 0.52))
l, t, r, b = d.textbbox((0, 0), "S", font=font)
d.text((cx - (l + r) / 2, S // 2 - (t + b) / 2), "S", font=font, fill=RED)

img.resize((SIZE, SIZE), Image.LANCZOS).save("snap/gui/sophion.png", optimize=True)
print("wrote snap/gui/sophion.png")
