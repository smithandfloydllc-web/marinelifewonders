# Makes the 1200 x 630 sharing images (og:image) from the site's own photo files.
#
#   python scripts/make-og.py
#
# Run from the repo root after adding or changing a photo (needs Pillow). It writes:
#   src/img/og/{slug}.jpg            one per photo in src/_data/photos.json
#   src/img/og/{slugA}--{slugB}.jpg  one per comparison that shows two animals side by side
#   src/og.jpg                       the default, from the loggerhead photo with the site name
#
# eleventy.config.js gives each page the image that matches its header photo, and the
# default to pages without one. Each crop keeps the part of the photo named by `pos`.
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ANIMALS = ROOT / "src" / "img" / "animals"
OUT = ROOT / "src" / "img" / "og"
FONTS = ROOT / "src" / "fonts"
W, H = 1200, 630
NAVY = (7, 29, 43)


def pos_of(ph):
    x, y = (ph.get("pos") or "50% 50%").replace("%", "").split()
    return float(x) / 100, float(y) / 100


def cover(im, w, h, px, py):
    """Scale and crop `im` to exactly w x h, keeping the part at (px, py)."""
    scale = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    left = round((im.width - w) * px)
    top = round((im.height - h) * py)
    return im.crop((left, top, left + w, top + h))


def source(slug):
    wide = ANIMALS / f"{slug}-2400.webp"
    return Image.open(wide if wide.exists() else ANIMALS / f"{slug}-1200.jpg").convert("RGB")


def save(im, path):
    im.save(path, "JPEG", quality=84, optimize=True, progressive=True)
    print(f"{path.relative_to(ROOT).as_posix()}  {path.stat().st_size // 1024} KB")


def fraunces(size, weight=500):
    f = ImageFont.truetype(str(FONTS / "fraunces-latin.woff2"), size)
    f.set_variation_by_axes([min(size, 144), weight])
    return f


def default_image(photos):
    """The loggerhead photo, darkened toward the bottom, with the site logo and line."""
    im = cover(source("loggerhead-sea-turtle"), W, H, 0.5, 0.62)
    shade = Image.new("L", (1, H))
    for y in range(H):
        t = max(0.0, (y - 250) / (H - 250))
        shade.putpixel((0, y), round(235 * t ** 1.25))
    im.paste(Image.new("RGB", (W, H), NAVY), (0, 0), shade.resize((W, H)))
    d = ImageDraw.Draw(im)
    logo = Image.open(ROOT / "src" / "img" / "brand" / "logo-on-dark.webp").convert("RGBA")
    logo = logo.resize((round(logo.width * 104 / logo.height), 104), Image.LANCZOS)
    im.paste(logo, (66, 44), logo)
    d.text((66, 430), "Marine Life, Explained.", font=fraunces(98), fill="white")
    small = ImageFont.truetype(str(FONTS / "source-sans-3-latin-400.woff2"), 25)
    d.text((70, 566), "marinelifewonders.com", font=small, fill=(220, 234, 236))
    save(im, ROOT / "src" / "og.jpg")


def main():
    photos = json.loads((ROOT / "src" / "_data" / "photos.json").read_text(encoding="utf-8"))
    comparisons = json.loads((ROOT / "src" / "_data" / "comparisons.json").read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)

    for slug, ph in photos.items():
        if ph.get("small"):  # too small for a sharing image
            continue
        save(cover(source(slug), W, H, *pos_of(ph)), OUT / f"{slug}.jpg")

    gap = 8
    half = (W - gap) // 2
    for c in comparisons:
        pair = c.get("photos")
        if not pair:
            continue
        im = Image.new("RGB", (W, H), NAVY)
        # Each half is much narrower than the photo, so a comparison can say which part
        # to keep with "ogPos" in comparisons.json. Without it the photo's own `pos` is used.
        og_pos = c.get("ogPos") or [None, None]
        for i, slug in enumerate(pair):
            where = pos_of({"pos": og_pos[i]}) if og_pos[i] else pos_of(photos[slug])
            im.paste(cover(source(slug), half, H, *where), (i * (half + gap), 0))
        save(im, OUT / f"{pair[0]}--{pair[1]}.jpg")

    default_image(photos)


if __name__ == "__main__":
    main()
