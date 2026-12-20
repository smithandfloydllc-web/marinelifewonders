# Draws src/og.png, the 1200x630 image used when a page is shared (og:image).
# Run from the repo root: python scripts/make-og.py   (needs Pillow and the Windows Georgia fonts)
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
stops = [(0, (22, 125, 141)), (0.45, (16, 59, 80)), (1, (7, 29, 43))]
img = Image.new("RGB", (W, H))
px = img.load()
for y in range(H):
    t = y / (H - 1)
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        if a <= t <= b:
            k = (t - a) / (b - a)
            c = tuple(round(ca[i] + (cb[i] - ca[i]) * k) for i in range(3))
    for x in range(W):
        px[x, y] = c

# Light rays from the surface, fading with depth.
rays = Image.new("RGBA", (W, H), (0, 0, 0, 0))
rd = ImageDraw.Draw(rays)
for pts in ([(700, 0), (770, 0), (930, H), (790, H)], [(840, 0), (880, 0), (1080, H), (990, H)],
            [(950, 0), (1010, 0), (1240, H), (1140, H)], [(600, 0), (630, 0), (700, H), (650, H)]):
    rd.polygon(pts, fill=(231, 243, 242, 26))
fade = Image.linear_gradient("L").resize((W, H)).point(lambda v: 255 - v)
rays.putalpha(Image.composite(rays.getchannel("A"), Image.new("L", (W, H), 0), fade))
img = Image.alpha_composite(img.convert("RGBA"), rays)
d = ImageDraw.Draw(img)

serif_b = lambda s: ImageFont.truetype("C:/Windows/Fonts/georgiab.ttf", s)
sans = lambda s: ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", s)
sans_b = lambda s: ImageFont.truetype("C:/Windows/Fonts/seguisb.ttf", s)

# Emblem: ring and waves.
cx, cy, r = 118, 112, 40
d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(131, 197, 190), width=4)
for dy, a in ((6, 255), (20, 150)):
    pts = [(cx - 24 + i, cy + dy + 5 * __import__("math").sin(i / 48 * 6.283 * 2)) for i in range(49)]
    d.line(pts, fill=(131, 197, 190, a), width=4)
d.polygon([(cx, cy - 2), (cx - 26, cy - 20), (cx - 8, cy - 22)], fill=(131, 197, 190))
d.polygon([(cx, cy - 2), (cx + 26, cy - 20), (cx + 8, cy - 22)], fill=(131, 197, 190))
d.text((178, 78), "MARINE LIFE", font=serif_b(28), fill="white")
d.text((178, 112), "WONDERS", font=serif_b(28), fill="white")

d.text((78, 236), "DISCOVER THE WORLD BENEATH THE WAVES", font=sans_b(22), fill=(131, 197, 190))
d.text((74, 276), "Marine Life,", font=serif_b(104), fill="white")
d.text((74, 388), "Explained.", font=serif_b(104), fill="white")
d.text((78, 528), "Clear, carefully sourced guides to the animals,", font=sans(30), fill=(220, 234, 236))
d.text((78, 566), "ecosystems and science of the ocean.", font=sans(30), fill=(220, 234, 236))
d.text((W - 78, 566), "marinelifewonders.com", font=sans_b(26), fill=(131, 197, 190), anchor="ra")
img.convert("RGB").save("src/og.png", optimize=True)
