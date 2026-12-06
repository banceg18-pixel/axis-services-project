"""Extract the Kingsman logo from the box photo (orange print on a black box).

Nothing is redrawn or retouched: the printed pixels are kept as they are.
On a black background a printed pixel is   observed = colour × coverage,
so the coverage (alpha) is recovered from the brightness of each pixel and
the colour is un-premultiplied (observed / alpha). The result composites
back onto black identically to the photo, and onto any other background
with clean edges.

Usage:
    python scripts/extract-logo.py <photo> [x0 y0 x1 y1]
The optional box is the crop around the logo in photo pixels; without it the
script finds the orange print automatically on the box front.
Outputs (assets-src/generated/):
    logo-full.png   crown + shield + wordmark + rule + tagline
    logo-mark.png   crown + shield only
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets-src" / "generated"
OUT.mkdir(parents=True, exist_ok=True)


def find_logo_box(a: np.ndarray) -> tuple[int, int, int, int]:
    """Largest cluster of saturated orange pixels in the upper 2/3 of the photo."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    orange = (r > 150) & (r - b > 90) & (g < r * 0.75)
    h = a.shape[0]
    orange[int(h * 0.66):] = False
    grown = ndimage.binary_dilation(orange, iterations=12)
    lab, n = ndimage.label(grown)
    if n == 0:
        raise SystemExit("no orange print found: pass the crop box explicitly")
    sizes = ndimage.sum(orange, lab, range(1, n + 1))
    best = int(np.argmax(sizes)) + 1
    ys, xs = np.nonzero((lab == best) & orange)
    pad = 10
    return xs.min() - pad, ys.min() - pad, xs.max() + pad, ys.max() + pad


def extract(photo: Path, box: tuple[int, int, int, int] | None):
    img = Image.open(photo).convert("RGB")
    a = np.asarray(img).astype(np.float32)
    x0, y0, x1, y1 = box or find_logo_box(a)
    crop = a[y0:y1, x0:x1]

    # local black level of the box face (median of the darkest pixels)
    flat = crop.reshape(-1, 3)
    lum = flat.mean(1)
    black = np.median(flat[lum < np.percentile(lum, 30)], axis=0)

    lifted = np.clip(crop - black, 0, None)
    # reference print colour: median of the fully covered (brightest) pixels
    strength = lifted.max(-1)
    solid = strength > np.percentile(strength[strength > 20], 60)
    ink = np.median(lifted[solid], axis=0)
    alpha = np.clip(strength / max(ink.max(), 1), 0, 1)
    alpha[alpha < 0.04] = 0  # sensor noise on the black face

    colour = np.where(alpha[..., None] > 0, lifted / np.maximum(alpha[..., None], 1e-3) + black, 0)
    colour = np.clip(colour, 0, 255)
    rgba = np.dstack([colour, alpha * 255]).astype(np.uint8)
    full = Image.fromarray(rgba, "RGBA")
    full = full.crop(full.getbbox())
    full.save(OUT / "logo-full.png")

    # mark only: rows above the first fully empty band below the shield
    al = np.asarray(full)[..., 3] > 30
    rows = al.any(1)
    h = len(rows)
    gap = next((y for y in range(int(h * 0.35), h) if not rows[y]), None)
    if gap is not None:
        mark = full.crop((0, 0, full.width, gap))
        mark.crop(mark.getbbox()).save(OUT / "logo-mark.png")
    print(f"logo-full.png {full.size}  crop=({x0},{y0},{x1},{y1})  ink={ink.round()}  black={black.round()}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    box = tuple(int(v) for v in sys.argv[2:6]) if len(sys.argv) >= 6 else None
    extract(Path(sys.argv[1]), box)  # type: ignore[arg-type]
