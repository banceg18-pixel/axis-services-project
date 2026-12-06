"""HD sachet cut-out from the client's white-background render.

Source:  assets-src/provided/sachet-single-white-hd.jpg (1264×842, the
         sachet alone on white, sent by the client)
Output:  assets-src/generated/sachet-hd.png (RGBA, ~810 px wide: displayed
         at ≤ 400 CSS px, so it stays sharp on retina screens without any
         upscaling)

White wrapper on a white background cannot be keyed by colour, so:
  1. the background is flood-filled from the image border through smooth,
     unsaturated pixels; the wrapper's outline and crimped edges (ridges,
     shading) stop the fill, so the silhouette — teeth included — is kept;
  2. the soft contact shadow caught along the outline (smooth and greyer
     than the wrapper) fades to transparent, while the textured crimps stay
     opaque; the site draws its own shadow under the product;
  3. semi-transparent edge pixels take the colour of the nearest opaque
     wrapper pixel, so no grey ring shows on the dark hero.
The wrapper itself is never repainted: only alpha and the edge fringe change.

Usage: python scripts/cutout-sachet-hd.py
"""

from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "assets-src" / "provided" / "sachet-single-white-hd.jpg"
OUT = ROOT / "assets-src" / "generated" / "sachet-hd.png"

GRAD_MAX = 1.0  # flood fill stops at stronger edges
SHADOW_BAND = 18  # px from the outline where the contact shadow can sit
SHADOW_LUM = (232, 247)  # grey → transparent … white → opaque
PAD = 14


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def largest(mask):
    lab, n = ndimage.label(mask)
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    return lab == (np.argmax(sizes) + 1)


def main():
    rgb = Image.open(SRC).convert("RGB")
    a = np.asarray(rgb).astype(np.float32)
    lum = a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    mx, mn = a.max(-1), a.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)

    # 1. background = smooth white region connected to the border
    grad = ndimage.gaussian_gradient_magnitude(lum, sigma=1.0)
    passable = (grad < GRAD_MAX) & (sat < 0.12)
    lab, _ = ndimage.label(passable)
    border = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])
    obj = ~np.isin(lab, border[border > 0])
    obj = largest(ndimage.binary_fill_holes(ndimage.binary_opening(obj, np.ones((3, 3)))))

    # 2. contact shadow → transparent (smooth grey pixels near the outline)
    dist = ndimage.distance_transform_edt(obj)
    mean = ndimage.uniform_filter(lum, 5)
    std = np.sqrt(np.maximum(ndimage.uniform_filter(lum**2, 5) - mean**2, 0))
    # the shadow falls below the sachet: only edges whose outward normal
    # points down may fade, so the crimped teeth on the sides stay whole
    gy, _ = np.gradient(ndimage.gaussian_filter(dist, 4.0))
    gx = np.gradient(ndimage.gaussian_filter(dist, 4.0), axis=1)
    norm = np.maximum(np.hypot(gx, gy), 1e-6)
    down = smoothstep(0.25, 0.65, -gy / norm)
    fade = smoothstep(*SHADOW_LUM, lum)
    soft = np.where((dist <= SHADOW_BAND) & (std < 5.0), fade * down + (1 - down), 1.0)
    inner = smoothstep(SHADOW_BAND * 0.55, SHADOW_BAND, dist)
    alpha = smoothstep(0.5, 1.6, dist) * (soft * (1 - inner) + inner)
    alpha = np.clip(ndimage.gaussian_filter(alpha, 0.5), 0, 1)

    # 3. edge decontamination: semi-transparent edge pixels still carry the
    #    grey of the white background's shadow, which would read as a dark
    #    ring on the site's black hero. They take the colour of the nearest
    #    opaque wrapper pixel instead (alpha unchanged).
    core = alpha > 0.97
    _, (iy, ix) = ndimage.distance_transform_edt(~core, return_indices=True)
    colours = np.asarray(rgb).copy()
    edge = ~core
    colours[edge] = colours[iy[edge], ix[edge]]

    ys, xs = np.nonzero(alpha > 0.02)
    x0, x1 = max(xs.min() - PAD, 0), min(xs.max() + PAD, alpha.shape[1] - 1)
    y0, y1 = max(ys.min() - PAD, 0), min(ys.max() + PAD, alpha.shape[0] - 1)
    rgba = Image.fromarray(colours)
    rgba.putalpha(Image.fromarray((alpha * 255 + 0.5).astype(np.uint8)))
    rgba = rgba.crop((x0, y0, x1 + 1, y1 + 1))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    rgba.save(OUT)
    print(f"{OUT.name} {rgba.size}")


if __name__ == "__main__":
    main()
