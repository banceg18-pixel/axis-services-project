'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

/** land dots as flat [lat, lon, lat, lon, …] degrees — generated from Natural Earth */
const DOTS_URL = '/data/globe-dots.json';
/** degrees of longitude turned per second: one full turn every 90s */
const SPEED = 4;
/** the north pole leans this many degrees towards the viewer */
const TILT = 20;
/** longitude facing the viewer at first: the Americas, as on the old static globe */
const START_LON = -75;
/** opacity steps the dots are batched into, so a frame is ~a dozen fills */
const SHADES = 12;

/**
 * The dotted world globe, drawn on a canvas and turning slowly on its axis:
 * square grey dots on the land of the facing hemisphere, dimmer towards the
 * rim and fading out over the horizon. Loads its dot data only once it is
 * actually displayed, pauses off-screen and in background tabs, and stays
 * still for reduced motion.
 */
export default function RotatingGlobe({ size = 300, className }: { size?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    /* hidden (e.g. below desktop width): nothing to draw, nothing to fetch */
    if (!canvas || !ctx || canvas.offsetParent === null) return;

    let cancelled = false;
    let raf = 0;
    let onScreen = true;
    let elapsed = 0;
    let last = 0;
    let sinLat = new Float32Array(0);
    let cosLat = new Float32Array(0);
    let lon = new Float32Array(0);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const r = size / 2 - 2;
    const sinTilt = Math.sin((TILT * Math.PI) / 180);
    const cosTilt = Math.cos((TILT * Math.PI) / 180);
    let dot = 3;
    const buckets: number[][] = Array.from({ length: SHADES }, () => []);

    const draw = () => {
      const lon0 = ((START_LON - elapsed * SPEED) * Math.PI) / 180;
      buckets.forEach((b) => (b.length = 0));
      for (let i = 0; i < lon.length; i++) {
        const dl = lon[i] - lon0;
        const cosDl = Math.cos(dl);
        /* orthographic projection; z > 0 on the hemisphere facing us */
        const z = sinTilt * sinLat[i] + cosTilt * cosLat[i] * cosDl;
        if (z <= 0) continue;
        const x = cosLat[i] * Math.sin(dl);
        const y = cosTilt * sinLat[i] - sinTilt * cosLat[i] * cosDl;
        const alpha = Math.min(1, z / 0.2) * (0.35 + 0.65 * z);
        buckets[Math.min(SHADES - 1, Math.floor(alpha * SHADES))].push(size / 2 + r * x, size / 2 - r * y);
      }
      ctx.clearRect(0, 0, size, size);
      buckets.forEach((points, s) => {
        if (!points.length) return;
        ctx.fillStyle = `rgba(150, 150, 150, ${(s + 0.5) / SHADES})`;
        ctx.beginPath();
        for (let p = 0; p < points.length; p += 2) ctx.rect(points[p] - dot / 2, points[p + 1] - dot / 2, dot, dot);
        ctx.fill();
      });
    };

    const loop = (now: number) => {
      /* clamp the step so a stalled frame doesn't make the globe jump */
      elapsed += Math.min(now - last, 100) / 1000;
      last = now;
      draw();
      raf = requestAnimationFrame(loop);
    };

    const sync = () => {
      cancelAnimationFrame(raf);
      if (!lon.length || reduceMotion.matches || !onScreen || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });

    fetch(DOTS_URL)
      .then((res) => res.json() as Promise<{ step: number; latLon: number[] }>)
      .then(({ step, latLon }) => {
        if (cancelled) return;
        const n = latLon.length / 2;
        sinLat = new Float32Array(n);
        cosLat = new Float32Array(n);
        lon = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const lat = (latLon[2 * i] * Math.PI) / 180;
          sinLat[i] = Math.sin(lat);
          cosLat[i] = Math.cos(lat);
          lon[i] = (latLon[2 * i + 1] * Math.PI) / 180;
        }
        /* dots cover 60% of the grid spacing, measured at the centre of the disc */
        dot = r * ((step * Math.PI) / 180) * 0.6;
        draw();
        setReady(true);
        sync();
      })
      .catch(() => {
        /* decorative: without its data the globe simply doesn't appear */
      });

    observer.observe(canvas);
    document.addEventListener('visibilitychange', sync);
    reduceMotion.addEventListener('change', sync);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reduceMotion.removeEventListener('change', sync);
    };
  }, [size]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ width: size, height: size }}
      className={cn('transition-opacity duration-1000 ease-strata', ready ? 'opacity-100' : 'opacity-0', className)}
    />
  );
}
