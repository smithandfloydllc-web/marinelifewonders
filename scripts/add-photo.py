# Makes the site's photo files from one original.
#
#   python scripts/add-photo.py ORIGINAL SLUG [--pos "50% 50%"] [--wide] [--wide-kb 350]
#
# Writes into src/img/animals/ (run from the repo root; needs Pillow):
#   {slug}-240.webp  {slug}-600.webp  {slug}-800.webp  {slug}-1200.webp
#   {slug}-600.jpg   {slug}-1200.jpg
#   {slug}-2400.webp                    only with --wide, kept under --wide-kb
#
# Every file is 3:2. --pos says which part of the original to keep when it has to be
# cropped to 3:2: "0% 50%" keeps the left edge, "50% 100%" keeps the bottom, and so on.
# It is the crop only. The focal point used on the page is `pos` in src/_data/photos.json.
# The script never enlarges: a size wider than the cropped original is skipped with a warning.
# Keep originals out of the repo.
import argparse
import io
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps

RATIO = 3 / 2
WEBP_SIZES = (240, 600, 800, 1200)
JPG_SIZES = (600, 1200)
WIDE = 2400


def parse_pos(text):
    m = re.fullmatch(r"\s*(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%\s*", text)
    if not m or not all(0 <= float(v) <= 100 for v in m.groups()):
        raise argparse.ArgumentTypeError('use two percentages, such as "50% 40%"')
    return float(m.group(1)) / 100, float(m.group(2)) / 100


def crop_3x2(im, pos):
    w, h = im.size
    if w / h > RATIO:
        cw, ch = round(h * RATIO), h
    else:
        cw, ch = w, round(w / RATIO)
    left, top = round((w - cw) * pos[0]), round((h - ch) * pos[1])
    return im.crop((left, top, left + cw, top + ch))


def resized(im, width):
    return im.resize((width, round(width / RATIO)), Image.LANCZOS)


def webp_bytes(im, quality):
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=quality, method=6)
    return buf.getvalue()


def main():
    ap = argparse.ArgumentParser(description="Make the 3:2 site photo files from one original.")
    ap.add_argument("original", type=Path)
    ap.add_argument("slug")
    ap.add_argument("--pos", type=parse_pos, default=(0.5, 0.5), help='part of the original to keep, default "50%% 50%%"')
    ap.add_argument("--wide", action="store_true", help=f"also write a {WIDE} px WebP for full-width use")
    ap.add_argument("--wide-kb", type=int, default=350, help="size limit for the wide file, in KB")
    ap.add_argument("--out", type=Path, default=Path("src/img/animals"))
    args = ap.parse_args()

    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", args.slug):
        sys.exit("slug must be lower-case words joined by hyphens")
    if not args.out.is_dir():
        sys.exit(f"{args.out} not found: run this from the repo root")

    im = ImageOps.exif_transpose(Image.open(args.original)).convert("RGB")
    crop = crop_3x2(im, args.pos)
    print(f"original {im.size[0]} x {im.size[1]}, cropped to {crop.size[0]} x {crop.size[1]}")

    def report(path):
        print(f"  {path.name}  {path.stat().st_size / 1024:.0f} KB")

    for width in WEBP_SIZES:
        if width > crop.size[0]:
            print(f"  skipped {width}: the cropped original is only {crop.size[0]} px wide")
            continue
        path = args.out / f"{args.slug}-{width}.webp"
        path.write_bytes(webp_bytes(resized(crop, width), 80))
        report(path)
    for width in JPG_SIZES:
        if width > crop.size[0]:
            continue
        path = args.out / f"{args.slug}-{width}.jpg"
        resized(crop, width).save(path, "JPEG", quality=82, optimize=True, progressive=True)
        report(path)

    if args.wide:
        if crop.size[0] < WIDE:
            print(f"  skipped {WIDE}: the cropped original is only {crop.size[0]} px wide")
        else:
            big = resized(crop, WIDE)
            for quality in range(80, 39, -4):
                data = webp_bytes(big, quality)
                if len(data) <= args.wide_kb * 1024:
                    break
            path = args.out / f"{args.slug}-{WIDE}.webp"
            path.write_bytes(data)
            report(path)
            print(f"    quality {quality}" + ("" if len(data) <= args.wide_kb * 1024 else f", still over {args.wide_kb} KB"))


if __name__ == "__main__":
    main()
