"""Product cut-outs from the client photos.

White sachets on black satin are isolated by luminance/saturation keying,
the black box by a measured polygon (its orange frame makes the corners
unambiguous), and the crest by colour-keying the orange print on the
flattest white sachet. Pixels are never warped or repainted: only alpha is
computed, so the products keep their exact silhouette and logo.

Usage: python scripts/cutouts.py
Outputs: assets-src/generated/*.png (RGBA) + masks used by the WebGL hero.
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "assets-src" / "provided"
OUT = ROOT / "assets-src" / "generated"
OUT.mkdir(parents=True, exist_ok=True)


def load(name):
    return Image.open(SRC / name).convert("RGB")


def feather(mask, radius=1.2):
    """Soft anti-aliased edge from a binary mask."""
    img = Image.fromarray((mask * 255).astype(np.uint8))
    return img.filter(ImageFilter.GaussianBlur(radius))


def key_white_on_black(rgb, lum_min=70, sat_max=0.38, close=5):
    a = np.asarray(rgb).astype(np.float32) / 255
    mx, mn = a.max(-1), a.min(-1)
    lum = (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]) * 255
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    # wrapper = bright & desaturated; the orange print is inside and gets filled
    m = (lum > lum_min) & (sat < sat_max)
    m = ndimage.binary_closing(m, structure=np.ones((close, close)), iterations=2)
    m = ndimage.binary_fill_holes(m)
    m = ndimage.binary_opening(m, structure=np.ones((3, 3)))
    return m


def components(m, min_area=4000):
    lab, n = ndimage.label(m)
    sizes = ndimage.sum(m, lab, range(1, n + 1))
    keep = [i + 1 for i, s in enumerate(sizes) if s >= min_area]
    return [(lab == k) for k in keep]


def save_cutout(rgb, mask, name, pad=12, edge=1.1):
    ys, xs = np.nonzero(mask)
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad, mask.shape[1] - 1)
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad, mask.shape[0] - 1)
    alpha = feather(mask, edge)
    rgba = rgb.copy()
    rgba.putalpha(alpha)
    crop = rgba.crop((x0, y0, x1 + 1, y1 + 1))
    crop.save(OUT / name)
    print(f"{name}: {crop.size}  bbox=({x0},{y0},{x1},{y1})")
    return (x0, y0, x1, y1)


def sachets_floating():
    rgb = load("sachets-floating-dark-portrait.jpg")
    m = key_white_on_black(rgb)
    parts = sorted(components(m, 20000), key=lambda c: np.nonzero(c)[0].mean())
    save_cutout(rgb, parts[0], "sachet-tilted.png")
    save_cutout(rgb, parts[1], "sachet-front-soft.png")
    # mask for the WebGL hero: 1 = satin (may ripple), 0 = product (never moves)
    prod = np.zeros_like(m)
    for p in parts[:2]:
        prod |= ndimage.binary_dilation(p, iterations=10)
    satin = Image.fromarray(((~prod) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(8))
    satin.save(OUT / "hero-satin-mask.png")


def sachet_on_satin():
    rgb = load("box-sachet-wide-dark.jpg")
    m = key_white_on_black(rgb, lum_min=95)
    parts = sorted(components(m, 8000), key=lambda c: -c.sum())
    save_cutout(rgb, parts[0], "sachet-on-satin.png")


def box_front():
    """Top box of boxes-stack-white.jpg (front view on a light backdrop).
    A measured polygon bounds the box (corners on the orange frame, see
    docs/assets.md) and the colour key snaps the edge to the real frame."""
    rgb = load("boxes-stack-white.jpg")
    w, h = rgb.size
    poly = [(358, 96), (772, 100), (756, 366), (363, 366)]
    bound = Image.new("L", (w, h), 0)
    ImageDraw.Draw(bound).polygon(poly, fill=255)
    a = np.asarray(rgb).astype(np.float32)
    lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    orange = (a[..., 0] - a[..., 2]) > 70
    m = ((lum < 150) | orange) & (np.asarray(bound) > 127)
    m = ndimage.binary_closing(m, structure=np.ones((5, 5)), iterations=2)
    m = ndimage.binary_fill_holes(m)
    m = max(components(m, 20000), key=lambda c: c.sum())
    save_cutout(rgb, m, "box-front.png", pad=8, edge=0.8)


def crest_from_wrapper():
    """Orange print isolated from the flattest white sachet. Alpha = 'orange-ness'
    so anti-aliasing of the print is preserved; colour is flattened to the
    measured print colour so the crest reads cleanly on dark backgrounds."""
    rgb = load("sachets-white-bg.jpg")
    a = np.asarray(rgb).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    orange = np.clip((r - (g + b) / 2 - 25) / 90, 0, 1)
    region = np.zeros_like(orange)
    region[60:300, 400:700] = 1  # front sachet print (crest + wordmark)
    alpha = orange * region
    ys, xs = np.nonzero(alpha > 0.15)
    x0, x1, y0, y1 = xs.min() - 4, xs.max() + 4, ys.min() - 4, ys.max() + 4
    col = np.zeros((*alpha.shape, 4), np.uint8)
    col[..., 0], col[..., 1], col[..., 2] = 242, 106, 27
    col[..., 3] = (alpha * 255).astype(np.uint8)
    im = Image.fromarray(col).crop((x0, y0, x1, y1))
    im.save(OUT / "crest-wordmark-extracted.png")
    print("crest-wordmark-extracted.png", im.size)
    # Provisional lockup: crest + wordmark + underline. The tagline below the
    # rule is creased on the wrapper and unreadable, so it is cropped off.
    a2 = np.asarray(im)[..., 3]
    prof = (a2 > 80).sum(1)
    lo = int(im.height * 0.86)
    underline = lo + int(np.argmax(prof[lo:]))
    lockup = im.crop((0, 0, im.width, underline + 2))
    lockup.crop(lockup.getbbox()).save(OUT / "logo-provisional.png")
    # crest alone: the shield tip reaches the wordmark's cap height, so the
    # crop is the band above the first letters, limited to the shield columns.
    body = np.nonzero(prof > 45)[0]
    letters_top = body[body > im.height * 0.6][0]
    cols = np.nonzero(a2[: int(letters_top * 0.85)].max(0) > 60)[0]
    crest = im.crop((cols.min() - 3, 0, cols.max() + 4, letters_top - 1))
    crest = crest.crop(crest.getbbox())
    crest.save(OUT / "crest-provisional.png")
    print("logo-provisional.png", lockup.size, "crest-provisional.png", crest.size)


def logo_from_box():
    """Complete, upright logo (crown + shield + wordmark + tagline) printed on
    the top box of boxes-stack-white.jpg. The carbon weave is dark and
    desaturated, so 'orange-ness' gives a clean alpha. Provisional until the
    client supplies the vector logo."""
    rgb = load("boxes-stack-white.jpg")
    a = np.asarray(rgb).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    alpha = np.clip((r - b - 45) / 85, 0, 1)
    region = np.zeros_like(alpha)
    region[140:300, 470:650] = 1
    alpha *= region
    ys, xs = np.nonzero(alpha > 0.2)
    x0, x1, y0, y1 = xs.min() - 3, xs.max() + 4, ys.min() - 3, ys.max() + 4
    col = np.zeros((*alpha.shape, 4), np.uint8)
    col[..., 0], col[..., 1], col[..., 2] = 242, 106, 27
    col[..., 3] = (alpha * 255).astype(np.uint8)
    im = Image.fromarray(col).crop((x0, y0, x1, y1))
    im.save(OUT / "logo-box-extracted.png")
    # crest only (crown + shield), above the wordmark
    a2 = np.asarray(im)[..., 3]
    rows = np.nonzero(a2.max(1) > 60)[0]
    gaps = np.nonzero(np.diff(rows) > 2)[0]
    cut = rows[gaps[0]] + 2 if len(gaps) else int(im.height * 0.62)
    crest = im.crop((0, 0, im.width, cut))
    bbox = crest.getbbox()
    crest.crop(bbox).save(OUT / "crest-box-extracted.png")
    print("logo-box-extracted.png", im.size, "crest", crest.crop(bbox).size)


if __name__ == "__main__":
    sachets_floating()
    sachet_on_satin()
    box_front()
    crest_from_wrapper()
    logo_from_box()
