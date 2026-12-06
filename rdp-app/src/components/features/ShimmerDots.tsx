"use client";

import { useInView } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";

type ShimmerDotsProps = {
  /** Square size in px. */
  size?: number;
  gap?: number;
  /** rgb() color of the dots (alpha is randomised). */
  color?: string;
  /** Pushes alpha values toward transparent (>0) or opaque (<0). */
  contrast?: number;
  /** Speed of the drifting noise mask. */
  speed?: number;
  className?: string;
  style?: CSSProperties;
};

/* ---------- small gradient-noise implementation (for the drifting mask) ---------- */
function createNoise() {
  const perm = new Uint8Array(512);
  const p = Array.from({ length: 256 }, (_, i) => i).sort(() => Math.random() - 0.5);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a: number, b: number, t: number) => a + t * (b - a);
  const grad = (h: number, x: number, y: number) => {
    const g = h & 3;
    return (g & 1 ? -x : x) + (g & 2 ? -y : y);
  };
  return (x: number, y: number) => {
    const xi = Math.floor(x) & 255;
    const yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = fade(xf);
    const v = fade(yf);
    const aa = perm[perm[xi] + yi];
    const ab = perm[perm[xi] + yi + 1];
    const ba = perm[perm[xi + 1] + yi];
    const bb = perm[perm[xi + 1] + yi + 1];
    return lerp(lerp(grad(aa, xf, yf), grad(ba, xf - 1, yf), u), lerp(grad(ab, xf, yf - 1), grad(bb, xf - 1, yf - 1), u), v);
  };
}

/**
 * Noise texture mirrored four times horizontally so it can scroll seamlessly.
 * Computed at a quarter of the size (the noise is smooth, the browser scales
 * the mask up): 16 times fewer samples.
 */
function noiseMask(fullW: number, fullH: number, fullScale: number) {
  const w = Math.max(1, Math.ceil(fullW / 4));
  const h = Math.max(1, Math.ceil(fullH / 4));
  const scale = fullScale / 4;
  const noise = createNoise();
  const tile = document.createElement("canvas");
  tile.width = w;
  tile.height = h;
  const ctx = tile.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const v = ((noise(x / scale, y / scale) + 1) / 2) * 255;
      const i = (x + y * w) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  const strip = document.createElement("canvas");
  strip.width = w * 4;
  strip.height = h;
  const s = strip.getContext("2d");
  if (!s) return "";
  s.drawImage(tile, 0, 0);
  s.save();
  s.translate(w * 2, 0);
  s.scale(-1, 1);
  s.drawImage(tile, 0, 0);
  s.restore();
  s.drawImage(tile, w * 2, 0);
  s.save();
  s.translate(w * 4, 0);
  s.scale(-1, 1);
  s.drawImage(tile, 0, 0);
  s.restore();
  return strip.toDataURL();
}

/**
 * Grid of tiny squares with random opacity, revealed through a slowly
 * drifting noise mask — gives the graph its "live data" sparkle.
 */
export function ShimmerDots({ size = 3, gap = 4, color = "rgb(247, 247, 247)", contrast = 1, speed = 15, className, style }: ShimmerDotsProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0, mask: "" });
  // Drawn the first time it nears the screen, not during the page load.
  const near = useInView(boxRef, { once: true, margin: "300px 0px" });

  useEffect(() => {
    const el = boxRef.current;
    const canvas = canvasRef.current;
    if (!near || !el || !canvas) return;
    // Runs from the ResizeObserver callback (initial observation included).
    const draw = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      for (let y = 0; y < h; y += size + gap)
        for (let x = 0; x < w; x += size + gap) {
          let a = Math.random();
          if (contrast > 0) a **= 1 + contrast / 5;
          else if (contrast < 0) a = 1 - (1 - a) ** (1 - contrast / 5);
          ctx.fillStyle = color.replace(")", `, ${a})`).replace("rgb(", "rgba(");
          ctx.fillRect(x, y, size, size);
        }
      setBox((b) => (b.w === w && b.h === h ? b : { w, h, mask: w && h ? noiseMask(w, h, Math.max(25, size * 2)) : "" }));
    };
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [near, size, gap, color, contrast]);

  const duration = Math.round((box.w * 2250) / speed);
  const maskStyle: CSSProperties = box.mask
    ? ({
        maskImage: `url(${box.mask})`,
        WebkitMaskImage: `url(${box.mask})`,
        maskMode: "luminance",
        maskSize: "300% 100%",
        WebkitMaskSize: "300% 100%",
        maskRepeat: "repeat-x",
        WebkitMaskRepeat: "repeat-x",
        "--shimmer-to": `${-(size / 10) * 300}%`,
        animation: `shimmer-mask ${duration}ms linear infinite`,
      } as CSSProperties)
    : { opacity: 0 };

  return (
    <div ref={boxRef} className={className} style={{ width: "100%", height: "100%", overflow: "hidden", ...style }}>
      <canvas ref={canvasRef} aria-hidden style={{ width: "100%", height: "100%", display: "block", ...maskStyle }} />
    </div>
  );
}
