// Pure game logic of "Break the 404", ported 1:1 from reference/framer-code/extracted/404-page.pretty.mjs
// (Ge, Ke, qe, Je, Ye, Xe, Ze, Qe, $e and the ball step Re, l.350-460 and l.1119-1187).
import { COLS, DIGITS, POWER_TILES, ROWS, TUNING, WORD } from "./config";

export type Kind = "base" | "armor" | "wide" | "life" | "slow";
export type Brick = { col: number; row: number; kind: Kind; hp: number; alive: boolean; x: number; y: number; s: number };
export type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; color: string; rot: number; vr: number };
export type Popup = { x: number; y: number; text: string; extra: string; life: number };
export type Drop = { x: number; y: number; t: number; kind: Kind };
export type Ball = { x: number; y: number; vx: number; vy: number; r: number; speed: number; stuck: boolean; trail: { x: number; y: number }[] };
export type Paddle = { x: number; y: number; w: number; h: number; target: number; baseW: number; squash: number };
export type GameState = ReturnType<typeof createState>;

/** Ge (l.350): the "404" wall, 3 digits of 3×5 cells, one column gap between digits. */
export function createBricks(): Brick[] {
  const out: Brick[] = [];
  WORD.split("").forEach((digit, d) => {
    DIGITS[digit].forEach((line, row) => {
      line.split("").forEach((cell, c) => {
        if (cell !== "1") return;
        const kind: Kind = POWER_TILES[`${d}-${row}-${c}`] ?? (digit === "0" ? "armor" : "base");
        out.push({ col: d * 4 + c, row, kind, hp: kind === "armor" ? 2 : 1, alive: true, x: 0, y: 0, s: 0 });
      });
    });
  });
  return out;
}

/** Ke (l.374). */
export function createState() {
  return {
    fw: 0,
    fh: 0,
    compact: false,
    bricks: createBricks(),
    block: { x: 0, y: 0, w: 0, h: 0 },
    paddle: { x: 0, y: 0, w: 0, h: 12, target: 0, baseW: 120, squash: 0 } as Paddle,
    ball: { x: 0, y: 0, vx: 0, vy: 0, r: 7, speed: 0, stuck: true, trail: [] } as Ball,
    drops: [] as Drop[],
    particles: [] as Particle[],
    popups: [] as Popup[],
    keys: { left: false, right: false },
    combo: 0,
    score: 0,
    lives: TUNING.startLives,
    elapsed: 0,
    clock: 0,
    flawless: true,
    wideUntil: 0,
    slowUntil: 0,
    launchAt: 0,
    baseSpeed: TUNING.initialBaseSpeed,
    inView: true,
  };
}

/** qe */
export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** Je (l.403): lay the field out for a w×h play area (CSS px), rescaling paddle and moving ball. */
export function layout(st: GameState, w: number, h: number) {
  const pw = st.fw || w,
    ph = st.fh || h;
  st.fw = w;
  st.fh = h;
  st.compact = w < TUNING.compactWidth;
  const byW = (w - (st.compact ? 28 : 72)) / 13,
    byH = (h * 0.48) / 5.8,
    s = Math.max(14, Math.floor(Math.min(56, byW, byH))),
    gap = Math.round(s * 0.2),
    bw = COLS * s + 10 * gap,
    bh = ROWS * s + 4 * gap,
    bx = Math.round((w - bw) / 2),
    by = Math.round(Math.max(st.compact ? 48 : 56, h * 0.11));
  st.block = { x: bx, y: by, w: bw, h: bh };
  for (const b of st.bricks) {
    b.s = s;
    b.x = bx + b.col * (s + gap);
    b.y = by + b.row * (s + gap);
  }
  const p = st.paddle;
  p.baseW = Math.round(clamp(w * 0.16, st.compact ? 76 : 100, 150));
  p.w ||= p.baseW;
  p.h = st.compact ? 10 : 12;
  p.y = h - (st.compact ? 36 : 46);
  p.x = p.x ? (p.x * w) / pw : w / 2;
  p.target = p.target ? (p.target * w) / pw : w / 2;
  st.ball.r = st.compact ? 6 : 7;
  st.baseSpeed = Math.max(TUNING.minBaseSpeed, h * TUNING.baseSpeedPerHeight);
  if (!st.ball.stuck) {
    st.ball.x = (st.ball.x * w) / pw;
    st.ball.y = (st.ball.y * h) / ph;
    st.ball.trail = [];
  }
}

/** Ye (l.432): rounded-rect path. */
export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Xe: 00000 score format. */
export const pad = (v: number, n = 5) => String(Math.max(0, Math.floor(v))).padStart(n, "0");
/** Ze: mm:ss. */
export function fmtTime(sec: number) {
  const t = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/** Qe / $e: localStorage guarded against SSR and privacy-mode exceptions. */
export function readStore(key: string): string | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function writeStore(key: string, value: string) {
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(key, value);
  } catch {}
}

/** l.1049: points for breaking a brick at the given (already incremented) combo. */
export const brickPoints = (kind: Kind, combo: number) => (kind === "armor" ? TUNING.pointsArmor : TUNING.pointsBase) * combo;
/** l.1001-1002: end-of-level bonus. */
export const winBonus = (elapsed: number, lives: number) =>
  Math.max(0, Math.round(TUNING.timeBonusSeconds - elapsed)) * TUNING.timeBonusPerSecond + lives * TUNING.lifeBonus;

/** Ball vs one brick (l.1153-1171): resolves along the smaller overlap axis; true if hit. */
export function collideBrick(ball: Ball, b: Brick) {
  const half = b.s / 2,
    dx = ball.x - (b.x + half),
    dy = ball.y - (b.y + half),
    ox = half + ball.r - Math.abs(dx),
    oy = half + ball.r - Math.abs(dy);
  if (ox <= 0 || oy <= 0) return false;
  const cx = clamp(ball.x, b.x, b.x + b.s),
    cy = clamp(ball.y, b.y, b.y + b.s);
  if ((ball.x - cx) ** 2 + (ball.y - cy) ** 2 > ball.r * ball.r) return false;
  if (ox < oy) {
    const sign = dx >= 0 ? 1 : -1;
    ball.vx = sign * Math.abs(ball.vx);
    ball.x += sign * ox;
  } else {
    const sign = dy >= 0 ? 1 : -1;
    ball.vy = sign * Math.abs(ball.vy);
    ball.y += sign * oy;
  }
  return true;
}

export type StepHooks = {
  hit: (b: Brick, i: number) => void;
  lost: () => void;
  comboReset: () => void;
  playing: () => boolean;
};

/** Re (l.1119): sub-stepped ball move (step ≤ 0.75 r), walls, paddle, bricks (one per substep), floor. */
export function stepBall(st: GameState, dt: number, on: StepHooks) {
  const ball = st.ball,
    p = st.paddle,
    dist = Math.hypot(ball.vx, ball.vy) * dt,
    n = Math.max(1, Math.ceil(dist / (ball.r * TUNING.substepRadius))),
    h = dt / n;
  for (let s = 0; s < n; s++) {
    ball.x += ball.vx * h;
    ball.y += ball.vy * h;
    if (ball.x < ball.r) {
      ball.x = ball.r;
      ball.vx = Math.abs(ball.vx);
    } else if (ball.x > st.fw - ball.r) {
      ball.x = st.fw - ball.r;
      ball.vx = -Math.abs(ball.vx);
    }
    if (ball.y < ball.r) {
      ball.y = ball.r;
      ball.vy = Math.abs(ball.vy);
    }
    if (
      ball.vy > 0 &&
      ball.y + ball.r >= p.y &&
      ball.y - ball.r <= p.y + p.h &&
      ball.x >= p.x - p.w / 2 - ball.r &&
      ball.x <= p.x + p.w / 2 + ball.r
    ) {
      const a = clamp((ball.x - p.x) / (p.w / 2), -1, 1) * TUNING.maxBounceAngle;
      ball.speed = Math.min(st.baseSpeed * TUNING.maxSpeedFactor, ball.speed * TUNING.paddleSpeedup);
      ball.vx = Math.sin(a) * ball.speed;
      ball.vy = -Math.cos(a) * ball.speed;
      ball.y = p.y - ball.r - 0.5;
      p.squash = 1;
      if (st.combo > 0) {
        st.combo = 0;
        on.comboReset();
      }
    }
    for (let i = 0; i < st.bricks.length; i++) {
      const b = st.bricks[i];
      if (!b.alive || !collideBrick(ball, b)) continue;
      on.hit(b, i);
      break;
    }
    if (!on.playing()) return;
    if (ball.y - ball.r > st.fh) {
      on.lost();
      return;
    }
  }
  // Keep a minimum vertical speed so the ball never travels (almost) horizontally.
  const minVy = ball.speed * TUNING.minVyRatio;
  if (Math.abs(ball.vy) < minVy) {
    ball.vy = (ball.vy >= 0 ? 1 : -1) * minVy;
    ball.vx = (ball.vx >= 0 ? 1 : -1) * Math.sqrt(Math.max(0, ball.speed * ball.speed - minVy * minVy));
  }
}
