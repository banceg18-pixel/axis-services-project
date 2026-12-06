/**
 * K16 — "Braises". Particles are emitted from the silhouette of the crest
 * (alpha of crest-113.webp) and rise slowly, so the lion appears as a glowing
 * cloud behind the last call to action. Canvas 2D, ≤ 220 particles, paused
 * off-screen and when the tab is hidden.
 */
type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number };

export type EmbersHandle = { destroy: () => void };

export async function createEmbers(canvas: HTMLCanvasElement, opts: { src: string; count: number; interactive: boolean }): Promise<EmbersHandle | null> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = new Image();
  img.src = opts.src;
  try {
    await img.decode();
  } catch {
    return null;
  }

  // emission points: opaque pixels of the crest, normalised to [-0.5, 0.5]
  const off = document.createElement("canvas");
  off.width = img.naturalWidth;
  off.height = img.naturalHeight;
  const octx = off.getContext("2d");
  if (!octx) return null;
  octx.drawImage(img, 0, 0);
  const data = octx.getImageData(0, 0, off.width, off.height).data;
  const pts: [number, number][] = [];
  for (let y = 0; y < off.height; y += 2) {
    for (let x = 0; x < off.width; x += 2) {
      if ((data[(y * off.width + x) * 4 + 3] ?? 0) > 140) pts.push([x / off.width - 0.5, y / off.height - 0.5]);
    }
  }
  if (!pts.length) return null;
  const aspect = off.width / off.height;

  let w = 0;
  let h = 0;
  let dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const crestH = () => Math.min(h * 0.62, 360);
  const spawn = (p: P, initial = false) => {
    const [nx, ny] = pts[(Math.random() * pts.length) | 0]!;
    const ch = crestH();
    p.x = w / 2 + nx * ch * aspect;
    p.y = h * 0.46 + ny * ch;
    p.vx = (Math.random() - 0.5) * 0.15;
    p.vy = -(0.15 + Math.random() * 0.45);
    p.max = 140 + Math.random() * 220;
    p.life = initial ? Math.random() * p.max : 0;
    p.r = 0.6 + Math.random() * 1.6;
  };
  const parts: P[] = Array.from({ length: opts.count }, () => {
    const p = { x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, r: 1 };
    spawn(p, true);
    return p;
  });

  const mouse = { x: -9999, y: -9999 };
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  };
  if (opts.interactive) canvas.parentElement?.addEventListener("pointermove", onMove);

  let raf = 0;
  let visible = false;
  const tick = () => {
    raf = 0;
    if (!visible) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (const p of parts) {
      p.life++;
      if (p.life > p.max) spawn(p);
      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 22000) {
        p.vx += dx * 0.00004;
        p.vy += dy * 0.00004;
      }
      p.vx += (Math.random() - 0.5) * 0.02;
      p.x += p.vx;
      p.y += p.vy;
      const t = p.life / p.max;
      const a = Math.sin(t * Math.PI) * (0.55 + Math.random() * 0.35);
      const g = 120 + ((1 - t) * 60) | 0;
      ctx.fillStyle = `rgba(255,${g},40,${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (1.2 - t * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(([e]) => {
    visible = !!e?.isIntersecting && !document.hidden;
    if (visible && !raf) raf = requestAnimationFrame(tick);
  });
  io.observe(canvas);
  const onVis = () => {
    if (document.hidden) visible = false;
  };
  document.addEventListener("visibilitychange", onVis);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.parentElement?.removeEventListener("pointermove", onMove);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
  };
}
