"use client";
// Port of the "Break the 404" code component (Viyako) — reference/framer-code/extracted/404-page.pretty.mjs, lt() l.808-2304.
// Same DOM, canvas drawing, rAF loop, physics, storage and texts; only the Framer runtime glue was removed
// (property controls, RenderTarget/static-renderer check, Framer's React/motion bundles → react + motion/react).
// The component <style> (l.1548-1569) is not rendered: Framer's SSR hoisted it and it already lives in src/styles/framer.css.
/* React Compiler lint off for this file: it keeps the original component's own structure (manual memoization,
   refs read while rendering, state set from the canvas effect). Rewriting it would change the ported behaviour,
   which is validated against the original by scripts/compare-code-components.mjs. */
/* eslint-disable react-hooks/preserve-manual-memoization, react-hooks/set-state-in-effect, react-hooks/refs, react-hooks/immutability */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { BADGES, BADGES_KEY, BEST_KEY, FONT_MONO, FONT_SANS, MAX_LIVES, PHONE_QUERY, PHONE_RADIUS, PROPS, TUNING } from "./config";
import {
  brickPoints,
  clamp,
  createState,
  fmtTime,
  layout,
  pad,
  readStore,
  roundRect,
  stepBall,
  winBonus,
  writeStore,
  type Brick,
  type Kind,
} from "./engine";

type Phase = "idle" | "playing" | "paused" | "over" | "won";
type Props = typeof PROPS & { style?: CSSProperties };
type Colors = Record<"accent" | "ink" | "inkMuted" | "text" | "textSecondary" | "border" | "lime" | "green" | "orange" | "onAccent", string>;

/** Y (l.461): icon set. */
function Icon({ name, size = 16, color = "currentColor", hole }: { name: string; size?: number; color?: string; hole?: string }) {
  const line = {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: color,
      strokeWidth: 2.2,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
      "aria-hidden": true,
      style: { display: "block", flexShrink: 0 },
    },
    solid = { ...line, fill: color, stroke: "none" };
  switch (name) {
    case "wide":
      return <svg {...line}><path d="M3 12h18M7 7.5 2.5 12 7 16.5M17 7.5l4.5 4.5-4.5 4.5" /></svg>;
    case "life":
      return <svg {...line}><path d="M12 5v14M5 12h14" /></svg>;
    case "slow":
      return (
        <svg {...line}>
          <circle cx="12" cy="13.5" r="7.5" />
          <path d="M12 10v3.5l2.5 1.8M9.5 3h5" />
        </svg>
      );
    case "asterisk":
      return <svg {...line} strokeWidth={2.6}><path d="M12 4v16M5.1 8l13.8 8M5.1 16l13.8-8" /></svg>;
    case "spark":
      return <svg {...solid}><path d="M12 2.5l2.5 6.9 6.9 2.6-6.9 2.6L12 21.5l-2.5-6.9L2.6 12l6.9-2.6z" /></svg>;
    case "bolt":
      return <svg {...solid}><path d="M13.8 2 4.5 13.6h6.3L9.6 22l9.4-11.7h-6.4z" /></svg>;
    case "pill":
      return <svg {...solid}><path d="M8.6 21a5.6 5.6 0 0 1-4-9.6l6.8-6.8a5.6 5.6 0 1 1 8 8l-6.8 6.8a5.6 5.6 0 0 1-4 1.6z" /></svg>;
    case "shield":
      return <svg {...solid}><path d="M12 2.5 4 5.6v6.1c0 5 3.4 8.6 8 9.8 4.6-1.2 8-4.8 8-9.8V5.6z" /></svg>;
    case "clock":
      return (
        <svg {...solid}>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 7v5.2l3.2 2" fill="none" stroke={hole ?? "#fff"} strokeWidth={2.4} strokeLinecap="round" />
        </svg>
      );
    case "play":
      return <svg {...solid}><path d="M7.5 4.8c0-.8.9-1.3 1.6-.9l10.6 6.6c.6.4.6 1.3 0 1.7L9.1 18.8c-.7.4-1.6 0-1.6-.9z" /></svg>;
    case "pause":
      return <svg {...line} strokeWidth={2.6}><path d="M8.5 5.5v13M15.5 5.5v13" /></svg>;
    case "caret":
      return <svg {...line}><path d="M9.5 6l6 6-6 6" /></svg>;
    case "retry":
      return <svg {...line}><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4" /></svg>;
    case "seal":
      return (
        <svg {...solid}>
          <path d="M12 2l2.4 1.9 3-.4 1.1 2.9 2.9 1.1-.4 3L22 12l-1.9 2.4.4 3-2.9 1.1-1.1 2.9-3-.4L12 22l-2.4-1.9-3 .4-1.1-2.9-2.9-1.1.4-3L2 12l1.9-2.4-.4-3 2.9-1.1 1.1-2.9 3 .4z" />
        </svg>
      );
    default:
      return null;
  }
}

/** et: label rolling up on button hover. */
const Roll = ({ text }: { text: string }) => (
  <span className="s404-roll">
    <span>{text}</span>
    <span aria-hidden="true">{text}</span>
  </span>
);
/** tt: icon sliding on button hover. */
const IconRoll = ({ name, size }: { name: string; size: number }) => (
  <span className="s404-iroll" style={{ width: size, height: size }}>
    <span><Icon name={name} size={size} /></span>
    <span aria-hidden="true"><Icon name={name} size={size} /></span>
  </span>
);

/** X (l.606): mono label style. */
const mono = (size: number, color = "var(--s404-text3)"): CSSProperties => ({
  fontFamily: FONT_MONO,
  fontWeight: 500,
  fontSize: size,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  color,
  fontVariantNumeric: "tabular-nums",
  lineHeight: 1,
  whiteSpace: "nowrap",
});

/** nt (l.619) */
function Stat({ label, value, big, compact }: { label: string; value: string; big?: boolean; compact?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: big ? 8 : 6, alignItems: big ? "center" : "flex-start" }}>
      <span style={mono(10.5)}>{label}</span>
      <span
        style={
          big
            ? {
                fontFamily: FONT_SANS,
                fontWeight: 600,
                fontSize: compact ? 20 : 24,
                letterSpacing: "-0.03em",
                color: "var(--s404-text)",
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
              }
            : { ...mono(compact ? 16 : 18, "var(--s404-text)"), letterSpacing: "0.02em" }
        }
      >
        {value}
      </span>
    </div>
  );
}

/** rt (l.646) */
function Chip({ icon, label, lime, accent }: { icon: string; label: string; lime: string; accent: string }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "stretch", gap: 4, height: 30 }}>
      <span style={{ width: 30, borderRadius: 8, background: "var(--s404-accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name={icon} size={16} color={lime} hole={accent} />
      </span>
      <span
        style={{
          display: "flex",
          alignItems: "center",
          padding: "0 10px",
          borderRadius: 8,
          border: "1px solid var(--s404-border)",
          background: "var(--s404-panel)",
          fontSize: 14,
          fontWeight: 500,
          letterSpacing: "-0.01em",
          color: "var(--s404-text)",
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </span>
    </div>
  );
}

/** it (l.685): modal card over a blurred backdrop. */
function Overlay({ children, compact }: { children: ReactNode; compact: boolean }) {
  return (
    <motion.div
      key="backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 5,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        background: "color-mix(in srgb, var(--s404-panel) 62%, transparent)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ type: "spring", duration: 0.6, bounce: 0.25 }}
        role="dialog"
        aria-live="polite"
        style={{
          width: "100%",
          maxWidth: 420,
          background: "var(--s404-panel)",
          border: "1px solid var(--s404-border)",
          borderRadius: 24,
          boxShadow: "0 1px 2px rgba(20,20,20,.04), 0 30px 60px -30px rgba(20,20,20,.35)",
          padding: compact ? "24px 20px 20px" : "30px 28px 26px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 14,
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** at (l.732) */
const Title = ({ children, compact }: { children: ReactNode; compact: boolean }) => (
  <h3
    style={{
      margin: 0,
      fontFamily: FONT_SANS,
      fontWeight: 600,
      fontSize: compact ? 26 : 32,
      letterSpacing: "-0.035em",
      lineHeight: 1.05,
      color: "var(--s404-text)",
      textWrap: "balance",
    }}
  >
    {children}
  </h3>
);
/** ot (l.747) */
const Body = ({ children }: { children: ReactNode; compact: boolean }) => (
  <p
    style={{
      margin: 0,
      fontFamily: FONT_SANS,
      fontWeight: 400,
      fontSize: 15,
      lineHeight: 1.45,
      letterSpacing: "-0.01em",
      color: "var(--s404-text2)",
      maxWidth: 320,
      textWrap: "pretty",
    }}
  >
    {children}
  </p>
);
/** st (l.763) */
const Stats = ({ items, compact }: { items: [string, string][]; compact: boolean }) => (
  <div style={{ display: "flex", width: "100%", margin: "4px 0 2px", borderRadius: 16, background: "var(--s404-surface)", padding: "14px 6px" }}>
    {items.map(([label, value], i) => (
      <div key={label} style={{ flex: 1, display: "flex", justifyContent: "center", borderLeft: i ? "1px solid var(--s404-border)" : "none" }}>
        <Stat label={label} value={value} big compact={compact} />
      </div>
    ))}
  </div>
);
/** ct (l.795) */
const Actions = ({ children, compact }: { children: ReactNode; compact: boolean }) => (
  <div style={{ display: "flex", gap: 8, width: "100%", flexDirection: compact ? "column" : "row", justifyContent: "center", marginTop: 4 }}>
    {children}
  </div>
);

/** lt (l.808): the game. */
export default function Break404(props: Props) {
  const {
    homeLink,
    homeLabel,
    startLabel,
    winTitle,
    overTitle,
    accent,
    ink,
    inkMuted,
    panel,
    surface,
    surfaceHover,
    text,
    textSecondary,
    textTertiary,
    border,
    lime,
    green,
    orange,
    onAccent,
    radius,
    style,
  } = props;
  const rootRef = useRef<HTMLDivElement>(null),
    playRef = useRef<HTMLDivElement>(null),
    canvasRef = useRef<HTMLCanvasElement>(null),
    probeRef = useRef<HTMLSpanElement>(null),
    brickEls = useRef<(HTMLDivElement | null)[]>([]),
    game = useRef(createState()),
    colors = useRef({} as Colors),
    phaseRef = useRef<Phase>("idle"),
    stuckRef = useRef(true),
    [phase, setPhaseState] = useState<Phase>("idle"),
    [stuck, setStuckState] = useState(true),
    [score, setScore] = useState(0),
    [best, setBest] = useState(0),
    [newBest, setNewBest] = useState(false),
    [lives, setLives] = useState(TUNING.startLives),
    [combo, setCombo] = useState(0),
    [elapsed, setElapsed] = useState(0),
    [power, setPower] = useState({ wide: false, slow: false }),
    [savedBadges, setSavedBadges] = useState<string[]>([]),
    [runBadges, setRunBadges] = useState<string[]>([]),
    [toast, setToast] = useState<{ id: number; label: string } | null>(null),
    [, setTick] = useState(0),
    [view, setView] = useState({ ready: false, compact: false, startY: 0 }),
    savedRef = useRef<string[]>([]),
    runRef = useRef<string[]>([]),
    setPhase = useCallback((p: Phase) => {
      phaseRef.current = p;
      setPhaseState(p);
    }, []),
    setStuck = useCallback((s: boolean) => {
      stuckRef.current = s;
      setStuckState(s);
    }, []);

  useEffect(() => {
    const b = Number(readStore(BEST_KEY) || 0);
    if (b > 0) setBest(b);
    try {
      const saved = JSON.parse(readStore(BADGES_KEY) || "[]");
      if (Array.isArray(saved)) {
        savedRef.current = saved;
        setSavedBadges(saved);
      }
    } catch {}
  }, []);
  // Canvas needs concrete colors: var(--token) props are resolved through a hidden probe span.
  useEffect(() => {
    const el = probeRef.current,
      resolve = (c: string) => (!el || typeof window === "undefined" || !c.includes("var(") ? c : ((el.style.color = c), getComputedStyle(el).color || c));
    colors.current = {
      accent: resolve(accent),
      ink: resolve(ink),
      inkMuted: resolve(inkMuted),
      text: resolve(text),
      textSecondary: resolve(textSecondary),
      border: resolve(border),
      lime: resolve(lime),
      green: resolve(green),
      orange: resolve(orange),
      onAccent: resolve(onAccent),
    };
  }, [accent, ink, inkMuted, text, textSecondary, border, lime, green, orange, onAccent]);

  const kindColor = useCallback((k: Kind) => {
      const c = colors.current;
      return k === "armor" ? c.ink : k === "wide" ? c.lime : k === "life" ? c.green : k === "slow" ? c.orange : c.accent;
    }, []),
    unlock = useCallback((id: string) => {
      if (runRef.current.includes(id)) return;
      runRef.current = [...runRef.current, id];
      setRunBadges(runRef.current);
      if (!savedRef.current.includes(id)) {
        savedRef.current = [...savedRef.current, id];
        setSavedBadges(savedRef.current);
        writeStore(BADGES_KEY, JSON.stringify(savedRef.current));
      }
      const badge = BADGES.find((b) => b.id === id);
      if (badge) setToast({ id: Date.now(), label: badge.label });
    }, []);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), TUNING.toastMs);
    return () => window.clearTimeout(t);
  }, [toast]);

  const burst = useCallback((x: number, y: number, color: string, count: number, force = 1) => {
      const st = game.current;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2,
          v = (120 + Math.random() * 260) * force;
        st.particles.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 120 * force,
          life: 0,
          max: 0.55 + Math.random() * 0.5,
          size: 3 + Math.random() * 4,
          color,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 12,
        });
      }
      if (st.particles.length > TUNING.maxParticles) st.particles.splice(0, st.particles.length - TUNING.maxParticles);
    }, []),
    serve = useCallback(() => {
      const st = game.current;
      st.ball.stuck = true;
      st.ball.trail = [];
      st.ball.x = st.paddle.x;
      st.ball.y = st.paddle.y - st.ball.r - 1;
      setStuck(true);
    }, [setStuck]),
    launch = useCallback(() => {
      const st = game.current;
      if (!st.ball.stuck) return;
      const a = (Math.random() - 0.5) * TUNING.launchSpread;
      st.ball.stuck = false;
      st.ball.speed = st.baseSpeed;
      st.ball.vx = Math.sin(a) * st.ball.speed;
      st.ball.vy = -Math.cos(a) * st.ball.speed;
      st.launchAt = 0;
      setStuck(false);
    }, [setStuck]),
    reset = useCallback(() => {
      const st = game.current;
      for (const b of st.bricks) {
        b.alive = true;
        b.hp = b.kind === "armor" ? 2 : 1;
      }
      st.drops = [];
      st.popups = [];
      st.combo = 0;
      st.score = 0;
      st.lives = TUNING.startLives;
      st.elapsed = 0;
      st.flawless = true;
      st.wideUntil = 0;
      st.slowUntil = 0;
      st.paddle.w = st.paddle.baseW;
      runRef.current = [];
      setRunBadges([]);
      setScore(0);
      setLives(TUNING.startLives);
      setCombo(0);
      setElapsed(0);
      setNewBest(false);
      setPower({ wide: false, slow: false });
      setTick((t) => t + 1);
      serve();
    }, [serve]),
    start = useCallback(() => {
      reset();
      const st = game.current;
      st.launchAt = st.clock + TUNING.launchDelay;
      setPhase("playing");
      playRef.current?.focus({ preventScroll: true });
    }, [reset, setPhase]),
    togglePause = useCallback(() => {
      const p = phaseRef.current;
      if (p === "playing") setPhase("paused");
      else if (p === "paused") setPhase("playing");
    }, [setPhase]),
    finish = useCallback(
      (result: "won" | "over") => {
        const st = game.current;
        if (result === "won") {
          if (st.flawless) unlock("flawless");
          if (st.elapsed < TUNING.speedBadgeSeconds) unlock("speed");
          st.score += winBonus(st.elapsed, st.lives);
          setScore(st.score);
          const c = colors.current,
            palette = [c.accent, c.lime, c.orange, c.green, c.ink];
          for (let i = 0; i < TUNING.winConfetti; i++)
            st.particles.push({
              x: Math.random() * st.fw,
              y: -10 - Math.random() * st.fh * 0.3,
              vx: (Math.random() - 0.5) * 160,
              vy: 60 + Math.random() * 220,
              life: 0,
              max: 1.6 + Math.random() * 1.2,
              size: 4 + Math.random() * 5,
              color: palette[i % palette.length],
              rot: Math.random() * Math.PI,
              vr: (Math.random() - 0.5) * 10,
            });
        }
        const prev = Number(readStore(BEST_KEY) || 0);
        if (st.score > prev && st.score > 0) {
          writeStore(BEST_KEY, String(st.score));
          setBest(st.score);
          setNewBest(true);
        }
        setPhase(result);
      },
      [setPhase, unlock],
    ),
    hitBrick = useCallback(
      (b: Brick, i: number) => {
        const st = game.current,
          cx = b.x + b.s / 2,
          cy = b.y + b.s / 2;
        --b.hp;
        const el = brickEls.current[i];
        if (b.hp > 0) {
          el?.animate?.(
            [{ transform: "scale(1)" }, { transform: "scale(0.86) rotate(-4deg)" }, { transform: "scale(1)" }],
            { duration: 220, easing: "ease-out" },
          );
          burst(cx, cy, colors.current.inkMuted, 6, 0.6);
          setTick((t) => t + 1);
          return;
        }
        b.alive = false;
        st.combo += 1;
        const pts = brickPoints(b.kind, st.combo);
        st.score += pts;
        st.popups.push({ x: cx, y: cy, text: `+${pts}`, extra: st.combo > 1 ? ` ×${st.combo}` : "", life: 0 });
        burst(cx, cy, kindColor(b.kind), 16);
        if (b.kind === "wide" || b.kind === "life" || b.kind === "slow") st.drops.push({ x: cx, y: cy, t: 0, kind: b.kind });
        unlock("first");
        if (st.combo >= TUNING.comboBadge) unlock("combo");
        setScore(st.score);
        setCombo(st.combo);
        setTick((t) => t + 1);
        if (st.bricks.every((x) => !x.alive)) finish("won");
      },
      [burst, finish, kindColor, unlock],
    ),
    loseBall = useCallback(() => {
      const st = game.current;
      --st.lives;
      st.flawless = false;
      st.combo = 0;
      st.drops = [];
      st.wideUntil = 0;
      st.slowUntil = 0;
      setCombo(0);
      setLives(Math.max(0, st.lives));
      burst(st.ball.x, st.fh - 4, colors.current.accent, 14, 0.8);
      playRef.current?.animate?.(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(-7px)" },
          { transform: "translateX(6px)" },
          { transform: "translateX(-3px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 360, easing: "ease-out" },
      );
      if (st.lives <= 0) {
        st.ball.stuck = true;
        st.ball.trail = [];
        finish("over");
      } else {
        serve();
        st.launchAt = st.clock + TUNING.relaunchDelay;
      }
    }, [burst, finish, serve]),
    catchDrop = useCallback(
      (d: { x: number; kind: Kind }) => {
        const st = game.current;
        if (d.kind === "wide") st.wideUntil = st.clock + TUNING.wideDuration;
        if (d.kind === "slow") st.slowUntil = st.clock + TUNING.slowDuration;
        if (d.kind === "life") {
          st.lives = Math.min(MAX_LIVES, st.lives + 1);
          setLives(st.lives);
        }
        st.popups.push({
          x: d.x,
          y: st.paddle.y - 16,
          text: d.kind === "life" ? "+1 life" : d.kind === "wide" ? "Wide" : "Slow mo",
          extra: "",
          life: 0,
        });
        burst(d.x, st.paddle.y, kindColor(d.kind), 12, 0.7);
        unlock("power");
      },
      [burst, kindColor, unlock],
    ),
    moveBall = useCallback(
      (dt: number) =>
        stepBall(game.current, dt, {
          hit: hitBrick,
          lost: loseBall,
          comboReset: () => setCombo(0),
          playing: () => phaseRef.current === "playing",
        }),
      [hitBrick, loseBall],
    ),
    /** ze (l.1188): one simulation step of dt seconds. */
    update = useCallback(
      (dt: number) => {
        const st = game.current,
          p = phaseRef.current,
          pd = st.paddle;
        if (p === "playing" || p === "idle") {
          if (p === "playing") st.clock += dt;
          const keySpeed = Math.max(TUNING.keySpeedMin, st.fw * TUNING.keySpeedPerWidth);
          if (st.keys.left) pd.target -= keySpeed * dt;
          if (st.keys.right) pd.target += keySpeed * dt;
          const wide = p === "playing" && st.clock < st.wideUntil,
            slow = p === "playing" && st.clock < st.slowUntil;
          pd.w += (pd.baseW * (wide ? TUNING.wideFactor : 1) - pd.w) * Math.min(1, dt * TUNING.paddleWidthEase);
          pd.target = clamp(pd.target, pd.w / 2 + 4, st.fw - pd.w / 2 - 4);
          pd.x += (pd.target - pd.x) * Math.min(1, dt * TUNING.paddleFollow);
          pd.squash = Math.max(0, pd.squash - dt * 5);
          if (p === "playing") {
            const sec = Math.floor(st.elapsed);
            if (!st.ball.stuck) st.elapsed += dt;
            if (Math.floor(st.elapsed) !== sec) setElapsed(Math.floor(st.elapsed));
            setPower((s) => (s.wide === wide && s.slow === slow ? s : { wide, slow }));
          }
          if (st.ball.stuck) {
            st.ball.x = pd.x;
            st.ball.y = pd.y - st.ball.r - 1;
            if (p === "playing" && st.launchAt && st.clock >= st.launchAt) launch();
          } else if (p === "playing") {
            moveBall(dt * (slow ? TUNING.slowFactor : 1));
            st.ball.trail.push({ x: st.ball.x, y: st.ball.y });
            if (st.ball.trail.length > TUNING.trailLength) st.ball.trail.shift();
          }
          if (p === "playing")
            for (let i = st.drops.length - 1; i >= 0; i--) {
              const d = st.drops[i];
              d.t += dt;
              d.y += TUNING.dropSpeed * dt;
              if (d.y + 10 >= pd.y && d.y - 10 <= pd.y + pd.h && Math.abs(d.x - pd.x) <= pd.w / 2 + 20) {
                st.drops.splice(i, 1);
                catchDrop(d);
              } else if (d.y > st.fh + 20) st.drops.splice(i, 1);
            }
        }
        for (let i = st.particles.length - 1; i >= 0; i--) {
          const q = st.particles[i];
          q.life += dt;
          if (q.life >= q.max) st.particles.splice(i, 1);
          else {
            q.vy += TUNING.gravity * dt * (p === "won" ? 0.25 : 1);
            q.vx *= 1 - dt * 1.5;
            q.x += q.vx * dt;
            q.y += q.vy * dt;
            q.rot += q.vr * dt;
          }
        }
        for (let i = st.popups.length - 1; i >= 0; i--) {
          const q = st.popups[i];
          q.life += dt;
          q.y -= 42 * dt;
          if (q.life > 0.9) st.popups.splice(i, 1);
        }
      },
      [catchDrop, launch, moveBall],
    ),
    /** q (l.1256): canvas frame (bricks are DOM, everything else is drawn here). */
    draw = useCallback(() => {
      const canvas = canvasRef.current,
        st = game.current;
      if (!canvas || !st.fw) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const c = colors.current,
        k = canvas.width / st.fw;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, st.fw, st.fh);
      const p = st.paddle,
        ball = st.ball,
        ph = phaseRef.current;
      ctx.save();
      ctx.strokeStyle = c.border;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([2, 7]);
      ctx.beginPath();
      ctx.moveTo(14, p.y + p.h + 14);
      ctx.lineTo(st.fw - 14, p.y + p.h + 14);
      ctx.stroke();
      ctx.restore();
      for (const d of st.drops) {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(Math.sin(d.t * 6) * 0.12);
        ctx.shadowColor = "rgba(20,20,20,0.25)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = kindColor(d.kind);
        roundRect(ctx, -25, -11, 50, 22, 11);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = d.kind === "wide" ? c.ink : c.onAccent;
        ctx.font = `600 10px ${FONT_MONO}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(d.kind === "wide" ? "WIDE" : d.kind === "life" ? "+1" : "SLOW", 0, 0.5);
        ctx.restore();
      }
      const sq = p.squash,
        w = p.w * (1 + sq * 0.06),
        h = p.h * (1 - sq * 0.2);
      ctx.save();
      ctx.shadowColor = "rgba(20,20,20,0.3)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = c.ink;
      roundRect(ctx, p.x - w / 2, p.y + (p.h - h), w, h, h / 2);
      ctx.fill();
      ctx.restore();
      if (ph === "playing" && st.clock < st.wideUntil) {
        ctx.save();
        ctx.strokeStyle = c.lime;
        ctx.lineWidth = 2;
        roundRect(ctx, p.x - w / 2 - 3, p.y + (p.h - h) - 3, w + 6, h + 6, (h + 6) / 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.arc(p.x, p.y + p.h - h / 2, Math.max(2, h * 0.2), 0, Math.PI * 2);
      ctx.fill();
      if (ph !== "over" && ph !== "won") {
        const n = ball.trail.length;
        for (let i = 0; i < n; i++) {
          const f = (i + 1) / n;
          ctx.globalAlpha = 0.22 * f;
          ctx.fillStyle = c.accent;
          ctx.beginPath();
          ctx.arc(ball.trail[i].x, ball.trail[i].y, ball.r * (0.4 + f * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (ph === "playing" && st.clock < st.slowUntil) {
          ctx.strokeStyle = c.orange;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.r + 4, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.save();
        ctx.shadowColor = c.accent;
        ctx.shadowBlur = 12;
        ctx.fillStyle = c.accent;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.beginPath();
        ctx.arc(ball.x - ball.r * 0.32, ball.y - ball.r * 0.32, ball.r * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const q of st.particles) {
        const t = q.life / q.max;
        ctx.globalAlpha = Math.max(0, 1 - t * t);
        ctx.fillStyle = q.color;
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(q.rot);
        roundRect(ctx, -q.size / 2, -q.size / 2, q.size, q.size * 0.7, 1.5);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.textBaseline = "middle";
      ctx.font = `500 13px ${FONT_MONO}`;
      for (const q of st.popups) {
        ctx.globalAlpha = Math.max(0, 1 - q.life / 0.9);
        const tw = ctx.measureText(q.text).width,
          ew = q.extra ? ctx.measureText(q.extra).width : 0,
          x = q.x - (tw + ew) / 2;
        ctx.textAlign = "left";
        ctx.fillStyle = c.text;
        ctx.fillText(q.text, x, q.y);
        if (q.extra) {
          ctx.fillStyle = c.accent;
          ctx.fillText(q.extra, x + tw, q.y);
        }
      }
      ctx.globalAlpha = 1;
    }, [kindColor]);

  // Size: CSS px of the play area, backing store × min(2, devicePixelRatio), re-laid out by ResizeObserver.
  useEffect(() => {
    const area = playRef.current,
      canvas = canvasRef.current;
    if (!area || !canvas || typeof window === "undefined") return;
    const resize = () => {
      const w = Math.round(area.clientWidth),
        h = Math.round(area.clientHeight);
      if (!w || !h) return;
      const st = game.current;
      if (w === st.fw && h === st.fh) return;
      layout(st, w, h);
      if (st.ball.stuck) {
        st.ball.x = st.paddle.x;
        st.ball.y = st.paddle.y - st.ball.r - 1;
      }
      const dpr = Math.min(TUNING.maxDpr, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const blockBottom = st.block.y + st.block.h;
      setView({ ready: true, compact: st.compact, startY: Math.round(blockBottom + (st.paddle.y - blockBottom) * 0.48) });
      draw();
    };
    resize();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(resize);
    ro.observe(area);
    return () => ro.disconnect();
  }, [draw]);
  // Variable-step rAF loop, dt capped at 33 ms; paused while scrolled out of view.
  useEffect(() => {
    if (typeof window === "undefined") {
      draw();
      return;
    }
    let raf = 0,
      last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(TUNING.maxDt, (now - last) / 1e3);
      last = now;
      if (game.current.inView) {
        update(dt);
        draw();
      }
      raf = window.requestAnimationFrame(frame);
    };
    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [update, draw]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const root = rootRef.current,
      onVis = () => {
        if (document.hidden && phaseRef.current === "playing") setPhase("paused");
      };
    document.addEventListener("visibilitychange", onVis);
    let io: IntersectionObserver | null = null;
    if (root && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([e]) => {
          game.current.inView = e.isIntersecting;
          if (!e.isIntersecting && phaseRef.current === "playing") setPhase("paused");
        },
        { threshold: 0.2 },
      );
      io.observe(root);
    }
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, [setPhase]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const typing = (e: KeyboardEvent) => {
        const t = e.target as HTMLElement | null;
        return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      },
      down = (e: KeyboardEvent) => {
        const st = game.current;
        if (!st.inView || typing(e)) return;
        const p = phaseRef.current,
          key = e.key;
        if (key === "ArrowLeft" || key === "a" || key === "A") {
          st.keys.left = true;
          if (p === "playing") e.preventDefault();
        } else if (key === "ArrowRight" || key === "d" || key === "D") {
          st.keys.right = true;
          if (p === "playing") e.preventDefault();
        } else if (key === " " || key === "Spacebar") {
          const tag = (e.target as HTMLElement | null)?.tagName;
          if (tag === "BUTTON" || tag === "A") return;
          e.preventDefault();
          if (p === "idle" || p === "over" || p === "won") start();
          else if (p === "paused") setPhase("playing");
          else if (stuckRef.current) launch();
        } else if ((key === "p" || key === "P" || key === "Escape") && (p === "playing" || p === "paused")) {
          e.preventDefault();
          togglePause();
        }
      },
      up = (e: KeyboardEvent) => {
        const st = game.current;
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") st.keys.left = false;
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") st.keys.right = false;
      };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [launch, setPhase, start, togglePause]);

  const aim = (e: ReactPointerEvent) => {
      const area = playRef.current;
      if (!area) return;
      game.current.paddle.target = e.clientX - area.getBoundingClientRect().left;
    },
    onPointerMove = (e: ReactPointerEvent) => {
      if (phaseRef.current === "playing" || phaseRef.current === "idle") aim(e);
    },
    onPointerDown = (e: ReactPointerEvent) => {
      if (phaseRef.current !== "playing") return;
      aim(e);
      if (stuckRef.current) launch();
    },
    st = game.current,
    compact = view.compact,
    total = st.bricks.length,
    broken = st.bricks.filter((b) => !b.alive).length,
    unlocked = Array.from(new Set([...savedBadges, ...runBadges])),
    playing = phase === "playing",
    vars = {
      "--s404-accent": accent,
      "--s404-ink": ink,
      "--s404-panel": panel,
      "--s404-surface": surface,
      "--s404-surface-hover": surfaceHover,
      "--s404-text": text,
      "--s404-text2": textSecondary,
      "--s404-text3": textTertiary,
      "--s404-border": border,
      "--s404-lime": lime,
      "--s404-on-accent": onAccent,
    } as CSSProperties,
    homeButton = (primary?: boolean) => (
      <a className={`s404-btn ${primary ? "s404-primary" : "s404-secondary"}`} href={homeLink || "/"} style={{ flex: compact ? undefined : 1 }}>
        <Roll text={homeLabel} />
        <IconRoll name="caret" size={16} />
      </a>
    ),
    dots = Array.from({ length: Math.max(3, lives) }, (_, i) => i < lives);

  return (
    <div
      ref={rootRef}
      style={{
        ...style,
        ...vars,
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        background: "var(--s404-panel)",
        border: "1px solid var(--s404-border)",
        borderRadius: radius,
        boxShadow: "0 1px 2px rgba(20,20,20,.04), 0 24px 48px -32px rgba(20,20,20,.22)",
        fontFamily: FONT_SANS,
        color: "var(--s404-text)",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTapHighlightColor: "transparent",
        boxSizing: "border-box",
      }}
    >
      <span ref={probeRef} aria-hidden style={{ position: "absolute", width: 0, height: 0, overflow: "hidden", pointerEvents: "none" }} />
      <div
        style={{
          position: "relative",
          flexShrink: 0,
          height: compact ? 56 : 64,
          padding: compact ? "0 14px" : "0 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid var(--s404-border)",
        }}
      >
        <div style={{ display: "flex", gap: compact ? 18 : 32 }}>
          <Stat label="Score" value={pad(score)} compact={compact} />
          {!compact && <Stat label="Best" value={pad(best)} compact={compact} />}
        </div>
        <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", display: "flex", gap: 6, alignItems: "center" }}>
          {combo > 1 && playing ? (
            <span style={{ ...mono(11, "var(--s404-on-accent)"), background: "var(--s404-accent)", padding: "6px 9px", borderRadius: 8 }}>
              {"Combo ×"}
              {combo}
            </span>
          ) : null}
          {power.wide && playing ? <span style={{ ...mono(11, ink), background: lime, padding: "6px 9px", borderRadius: 8 }}>Wide</span> : null}
          {power.slow && playing ? <span style={{ ...mono(11, onAccent), background: orange, padding: "6px 9px", borderRadius: 8 }}>Slow</span> : null}
          {!(combo > 1 && playing) && !(power.wide && playing) && !(power.slow && playing) ? (
            <span style={{ ...mono(compact ? 13 : 14, "var(--s404-text2)"), display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span
                style={{ width: 6, height: 6, borderRadius: 6, background: playing ? accent : textTertiary, animation: playing ? "s404-blink 1.2s infinite" : "none" }}
              />
              {fmtTime(elapsed)}
            </span>
          ) : null}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: compact ? 10 : 14 }}>
          <div style={{ display: "flex", gap: 5 }} aria-label={`${lives} lives left`} role="img">
            {dots.map((on, i) => (
              <span
                key={i}
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 9,
                  background: on ? "var(--s404-accent)" : "transparent",
                  boxShadow: on ? "none" : "inset 0 0 0 1.5px var(--s404-border)",
                  transition: "background-color .3s ease",
                }}
              />
            ))}
          </div>
          {phase === "playing" || phase === "paused" ? (
            <button className="s404-icon" type="button" aria-label={phase === "paused" ? "Resume game" : "Pause game"} onClick={togglePause}>
              <Icon name={phase === "paused" ? "play" : "pause"} size={14} />
            </button>
          ) : null}
        </div>
      </div>
      <div
        ref={playRef}
        tabIndex={-1}
        role="application"
        aria-label="Break the 404 game. Move with the mouse, arrow keys or by dragging. Press Space to launch."
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
        style={{
          position: "relative",
          flex: 1,
          minHeight: 0,
          outline: "none",
          touchAction: playing ? "none" : "pan-y",
          cursor: playing ? "none" : "default",
          backgroundImage: "radial-gradient(circle at 1px 1px, var(--s404-border) 1.1px, transparent 0)",
          backgroundSize: "22px 22px",
          backgroundPosition: "center",
        }}
      >
        <div style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none" }}>
          {view.ready &&
            st.bricks.map((b, i) => {
              const fill = b.kind === "armor" ? (b.hp > 1 ? ink : inkMuted) : b.kind === "wide" ? lime : b.kind === "life" ? green : b.kind === "slow" ? orange : accent,
                icon = b.kind === "armor" ? "asterisk" : b.kind === "base" ? "" : b.kind,
                iconColor = b.kind === "wide" ? ink : onAccent,
                s = b.s;
              return (
                <div
                  key={i}
                  className={phase === "idle" ? "s404-bob" : undefined}
                  style={{ position: "absolute", left: b.x, top: b.y, width: s, height: s, animationDelay: `${-(b.col * 0.18 + b.row * 0.1)}s` }}
                >
                  <div
                    ref={(el) => {
                      brickEls.current[i] = el;
                    }}
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "100%",
                      borderRadius: Math.round(s * 0.3),
                      background: fill,
                      overflow: "hidden",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: `0 ${Math.round(s * 0.18)}px ${Math.round(s * 0.36)}px -${Math.round(s * 0.2)}px rgba(20,20,20,.38), inset 0 -${Math.max(1, Math.round(s * 0.04))}px 0 rgba(0,0,0,.12)`,
                      transform: b.alive ? "scale(1) rotate(0deg)" : `translateY(-10px) scale(0.2) rotate(${i % 2 ? 24 : -24}deg)`,
                      opacity: +!!b.alive,
                      transition: b.alive
                        ? `transform .5s cubic-bezier(.2,.9,.25,1.25) ${(b.col * 0.025).toFixed(3)}s, opacity .3s ease ${(b.col * 0.025).toFixed(3)}s, background-color .25s ease`
                        : "transform .34s cubic-bezier(.4,0,.2,1), opacity .28s ease",
                    }}
                  >
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,.26) 0%, rgba(255,255,255,0) 54%)" }} />
                    {icon ? (
                      <span style={{ position: "relative", opacity: b.kind === "armor" ? (b.hp > 1 ? 0.92 : 0.45) : 1 }}>
                        <Icon name={icon} size={Math.round(s * 0.46)} color={iconColor} />
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
        </div>
        <canvas ref={canvasRef} aria-hidden style={{ position: "absolute", left: 0, top: 0, zIndex: 2, pointerEvents: "none" }} />
        <AnimatePresence>
          {view.ready && phase === "idle" ? (
            <motion.div
              key="start"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.2 } }}
              transition={{ type: "spring", duration: 0.7, bounce: 0.2, delay: 0.2 }}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: view.startY,
                marginTop: -23,
                zIndex: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
              }}
            >
              <button className="s404-btn s404-primary" type="button" onClick={start}>
                <IconRoll name="play" size={14} />
                <Roll text={startLabel} />
              </button>
              {compact ? null : (
                <span style={{ ...mono(11.5, "var(--s404-text2)"), display: "inline-flex", alignItems: "center", gap: 8 }}>
                  or press
                  <span
                    style={{
                      padding: "6px 8px",
                      borderRadius: 6,
                      border: "1px solid var(--s404-border)",
                      background: "var(--s404-panel)",
                      boxShadow: "0 1px 0 var(--s404-border)",
                      color: "var(--s404-text)",
                    }}
                  >
                    Space
                  </span>
                </span>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
        <AnimatePresence>
          {playing && stuck ? (
            <motion.div
              key="serve"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ position: "absolute", left: 0, right: 0, top: view.startY, zIndex: 3, display: "flex", justifyContent: "center", pointerEvents: "none" }}
            >
              <span style={mono(11.5, "var(--s404-text2)")}>{compact ? "Tap to launch" : "Click or press Space to launch"}</span>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <AnimatePresence>
          {toast ? (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -14, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ type: "spring", duration: 0.55, bounce: 0.3 }}
              style={{ position: "absolute", left: 0, right: 0, top: 10, zIndex: 6, display: "flex", justifyContent: "center", pointerEvents: "none" }}
              role="status"
            >
              <div style={{ boxShadow: "0 16px 32px -18px rgba(20,20,20,.4)", borderRadius: 8 }}>
                <Chip lime={lime} accent={accent} icon={BADGES.find((b) => b.label === toast.label)?.icon ?? "seal"} label={`Unlocked: ${toast.label}`} />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <AnimatePresence>
          {phase === "paused" ? (
            <Overlay key="paused" compact={compact}>
              <Chip lime={lime} accent={accent} icon="seal" label="Paused" />
              <Title compact={compact}>Take a breather.</Title>
              <Body compact={compact}>Your run is safe. Pick it back up whenever you’re ready.</Body>
              <Actions compact={compact}>
                <button className="s404-btn s404-primary" type="button" onClick={() => setPhase("playing")} style={{ flex: compact ? undefined : 1 }}>
                  <IconRoll name="play" size={14} />
                  <Roll text="Resume" />
                </button>
                <button className="s404-btn s404-secondary" type="button" onClick={start} style={{ flex: compact ? undefined : 1 }}>
                  <IconRoll name="retry" size={16} />
                  <Roll text="Restart" />
                </button>
              </Actions>
            </Overlay>
          ) : null}
          {phase === "over" ? (
            <Overlay key="over" compact={compact}>
              <Chip lime={lime} accent={accent} icon="seal" label="Payment bounced" />
              <Title compact={compact}>{overTitle}</Title>
              <Body compact={compact}>
                {"You broke "}
                {broken}
                {" of "}
                {total}
                {" tiles. One more run?"}
              </Body>
              <Stats
                compact={compact}
                items={[
                  ["Score", pad(score)],
                  [newBest ? "New best" : "Best", pad(Math.max(best, score))],
                ]}
              />
              <Actions compact={compact}>
                <button className="s404-btn s404-primary" type="button" onClick={start} style={{ flex: compact ? undefined : 1 }}>
                  <IconRoll name="retry" size={16} />
                  <Roll text="Try again" />
                </button>
                {homeButton()}
              </Actions>
            </Overlay>
          ) : null}
          {phase === "won" ? (
            <Overlay key="won" compact={compact}>
              <Chip lime={lime} accent={accent} icon="spark" label={newBest ? "New best score" : "Route recovered"} />
              <Title compact={compact}>{winTitle}</Title>
              <Body compact={compact}>Nice reroute. Bonus points for speed and spare lives are in.</Body>
              <Stats
                compact={compact}
                items={[
                  ["Score", pad(score)],
                  ["Time", fmtTime(elapsed)],
                  ["Lives", String(lives)],
                ]}
              />
              {runBadges.length ? (
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
                  <span style={{ ...mono(10.5), marginRight: 2 }}>Earned</span>
                  {BADGES.filter((b) => runBadges.includes(b.id)).map((b) => (
                    <span
                      key={b.id}
                      title={b.label}
                      style={{ width: 26, height: 26, borderRadius: 7, background: "var(--s404-accent)", display: "flex", alignItems: "center", justifyContent: "center" }}
                    >
                      <Icon name={b.icon} size={14} color={lime} hole={accent} />
                    </span>
                  ))}
                </div>
              ) : null}
              <Actions compact={compact}>
                {homeButton(true)}
                <button className="s404-btn s404-secondary" type="button" onClick={start} style={{ flex: compact ? undefined : 1 }}>
                  <IconRoll name="retry" size={16} />
                  <Roll text="Play again" />
                </button>
              </Actions>
            </Overlay>
          ) : null}
        </AnimatePresence>
      </div>
      <div
        className="s404-noscroll"
        style={{
          flexShrink: 0,
          height: compact ? 54 : 60,
          padding: compact ? "0 14px" : "0 20px",
          display: "flex",
          alignItems: "center",
          gap: compact ? 6 : 8,
          borderTop: "1px solid var(--s404-border)",
          overflowX: "auto",
          overflowY: "hidden",
        }}
      >
        <span style={{ ...mono(10.5), marginRight: compact ? "auto" : 8 }}>
          {compact ? "Badges" : "Achievements"}
          {" "}
          {unlocked.length}
          {"/"}
          {BADGES.length}
        </span>
        {BADGES.map((b) => {
          const on = unlocked.includes(b.id);
          return (
            <div
              key={b.id}
              title={b.label}
              aria-label={`${b.label}${on ? ", unlocked" : ", locked"}`}
              role="img"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                height: 30,
                padding: compact ? 0 : "0 10px 0 4px",
                borderRadius: 8,
                border: compact ? "none" : "1px solid var(--s404-border)",
                background: "var(--s404-panel)",
                flexShrink: 0,
                transition: "opacity .3s ease",
              }}
            >
              <span
                style={{
                  width: compact ? 30 : 22,
                  height: compact ? 30 : 22,
                  borderRadius: compact ? 8 : 6,
                  background: on ? "var(--s404-accent)" : "var(--s404-surface)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background-color .3s ease",
                }}
              >
                <Icon name={b.icon} size={compact ? 15 : 13} color={on ? lime : textTertiary} hole={on ? accent : surface} />
              </span>
              {compact ? null : (
                <span style={{ fontSize: 13, fontWeight: 500, letterSpacing: "-0.01em", color: on ? "var(--s404-text)" : "var(--s404-text3)", whiteSpace: "nowrap" }}>
                  {b.label}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const CONTAINER = '[data-framer-name="Break the 404"]';

/**
 * Mounts one game per `[data-framer-name="Break the 404"]` container of the static 404 markup.
 * The SSR snapshot (two .ssr-variant copies: desktop/tablet radius 32, phone radius 22) is hidden and replaced by a
 * single live instance whose radius follows the Phone breakpoint, like Framer's PropertyOverrides (l.2979-2987).
 */
export function Break404Mount() {
  const [hosts, setHosts] = useState<HTMLElement[]>([]),
    [phone, setPhone] = useState(false);
  useEffect(() => {
    setHosts([...document.querySelectorAll<HTMLElement>(CONTAINER)]);
    const mq = window.matchMedia(PHONE_QUERY),
      sync = () => setPhone(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  // Hide the static snapshot in the same commit as the portal appears (no empty frame).
  useLayoutEffect(() => {
    const hidden: HTMLElement[] = [];
    for (const host of hosts)
      for (const el of host.querySelectorAll<HTMLElement>(":scope > .ssr-variant")) {
        el.style.display = "none";
        hidden.push(el);
      }
    return () => hidden.forEach((el) => (el.style.display = ""));
  }, [hosts]);
  return (
    <>
      {hosts.map((host, i) =>
        createPortal(<Break404 {...PROPS} radius={phone ? PHONE_RADIUS : PROPS.radius} style={{ height: "100%", width: "100%" }} />, host, `break404-${i}`),
      )}
    </>
  );
}
