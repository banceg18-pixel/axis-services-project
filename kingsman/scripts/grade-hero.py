"""Colour grade of the hero background so it sits in the site palette.

Source:  assets-src/provided/hero-sachets-black-satin.png
         (client photo: Kingsman sachets on black satin, 1080×720)
Output:  assets-src/generated/hero-night.jpg (native size — never upscaled)

The photo is already in the brand colours (black satin, white sachets, orange
print), so the grade stays light:
  1. the satin's blacks are pulled towards the site's night black (#0B0A09)
     with a soft toe, so the photo melts into the page without crushing the
     folds;
  2. the sachets (bright, or orange print) are left untouched;
  3. a soft vignette darkens the frame edges.
Only colour is changed: the image is never cropped, warped or retouched.

Usage: python scripts/grade-hero.py
"""

from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "assets-src" / "provided" / "hero-sachets-black-satin.png"
OUT = ROOT / "assets-src" / "generated" / "hero-night.jpg"

NIGHT = np.array([11, 10, 9], np.float32) / 255


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def main():
    img = Image.open(SRC).convert("RGB")
    a = np.asarray(img).astype(np.float32) / 255
    val = a.max(-1)

    # 1. dark satin → night black (weight fades out above ~30 % brightness,
    #    so the sachets and their print keep their exact colours)
    dark = (1 - smoothstep(0.08, 0.32, val))[..., None]
    toned = NIGHT + (a - a.min(-1, keepdims=True) * 0.35) * 0.92
    a = a * (1 - 0.55 * dark) + np.clip(toned, 0, 1) * (0.55 * dark)

    # 3. soft vignette
    h, w = val.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx - w * 0.52) / (w * 0.7)) ** 2 + ((yy - h * 0.45) / (h * 0.7)) ** 2)
    vig = smoothstep(0.6, 1.25, r)[..., None]
    a = a * (1 - 0.55 * vig) + NIGHT * (0.55 * vig)

    out = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    out.save(OUT, quality=95, subsampling=0)
    print(f"{OUT.name} {out.size}")


if __name__ == "__main__":
    main()
