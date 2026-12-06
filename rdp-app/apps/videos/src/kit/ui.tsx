import type { CSSProperties, ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { LogoMark } from "./Stage";
import { C, F } from "./theme";

// Interface pieces drawn in the site's language: square corners, hairline
// borders, mono uppercase labels, night buttons, periwinkle accents. Only
// generic icons: no third-party brand or logo (docs/RDPFLEX_SPEC.md §10).

export function Panel({ style, children, dark }: { style?: CSSProperties; children?: ReactNode; dark?: boolean }) {
  return (
    <div
      style={{
        position: "absolute",
        background: dark ? C["night-2"] : "#fff",
        border: `1px solid ${dark ? "#2a2a30" : C.line}`,
        boxShadow: "0 24px 60px -30px rgba(7,10,17,0.25)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Label({ children, style, color = C.subtle }: { children: ReactNode; style?: CSSProperties; color?: string }) {
  return <div style={{ fontFamily: F.mono, fontSize: 15, letterSpacing: "0.06em", textTransform: "uppercase", color, ...style }}>{children}</div>;
}

export function Title({ children, size = 34, style }: { children: ReactNode; size?: number; style?: CSSProperties }) {
  return <div style={{ fontSize: size, fontWeight: 300, letterSpacing: "-0.025em", lineHeight: 1.15, color: C.ink, ...style }}>{children}</div>;
}

export function Text({ children, size = 20, color = C.muted, style }: { children: ReactNode; size?: number; color?: string; style?: CSSProperties }) {
  return <div style={{ fontSize: size, lineHeight: 1.45, color, ...style }}>{children}</div>;
}

const BADGES = {
  success: { bg: C["success-bg"], fg: C["success-fg"] },
  info: { bg: C["info-bg"], fg: C["info-fg"] },
  warning: { bg: C["warning-bg"], fg: C["warning-fg"] },
  neutral: { bg: C["surface-3"], fg: C.muted },
} as const;

export function Badge({ tone, children }: { tone: keyof typeof BADGES; children: ReactNode }) {
  return <span style={{ display: "inline-block", background: BADGES[tone].bg, color: BADGES[tone].fg, fontSize: 16, padding: "6px 12px" }}>{children}</span>;
}

/** Night button, mono uppercase; `pressed` darkens it slightly (short firm feedback). */
export function Button({ children, pressed = 0, style, variant = "primary" }: { children: ReactNode; pressed?: number; style?: CSSProperties; variant?: "primary" | "secondary" }) {
  const primary = variant === "primary";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: 64,
        padding: "0 32px",
        background: primary ? C.night : "#fff",
        border: primary ? "none" : `1px solid ${C.line}`,
        color: primary ? "#fff" : C.ink,
        fontFamily: F.mono,
        fontSize: 18,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        transform: `scale(${1 - pressed * 0.03})`,
        filter: `brightness(${1 - pressed * 0.15})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** Mouse pointer moved by the scene. */
export function Cursor({ x, y, pressed = 0, opacity = 1 }: { x: number; y: number; pressed?: number; opacity?: number }) {
  return (
    <svg width="34" height="40" viewBox="0 0 17 20" style={{ position: "absolute", left: x, top: y, opacity, transform: `scale(${1 - pressed * 0.12})`, transformOrigin: "0 0", zIndex: 50 }}>
      <path d="M1 1 L1 16 L5 12 L8 19 L11 18 L8 11 L14 11 Z" fill={C.ink} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Ambient layer: dashed border marching slowly and linearly (like the site's dash-march). */
export function MarchingBorder({ width, height, color = C.periwinkle, speed = 0.6, style }: { width: number; height: number; color?: string; speed?: number; style?: CSSProperties }) {
  const frame = useCurrentFrame();
  return (
    <svg width={width} height={height} style={{ position: "absolute", overflow: "visible", ...style }}>
      <rect x={0.5} y={0.5} width={width - 1} height={height - 1} fill="none" stroke={color} strokeWidth={1.5} strokeDasharray="6 8" strokeDashoffset={-frame * speed} />
    </svg>
  );
}

export function Check({ size = 28, progress = 1, color = C["success-fg"] }: { size?: number; progress?: number; color?: string }) {
  const length = 22;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="square" strokeDasharray={length} strokeDashoffset={length * (1 - progress)} />
    </svg>
  );
}

/** Square mono step marker, as in the order stepper and the delivery tracker. */
export function StepMarker({ n, state }: { n: number; state: "done" | "active" | "todo" }) {
  const active = state === "active";
  const done = state === "done";
  return (
    <div
      style={{
        width: 40,
        height: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: F.mono,
        fontSize: 16,
        background: active ? C.night : "#fff",
        color: active ? "#fff" : done ? C.ink : C.subtle,
        border: `1px solid ${active ? C.night : done ? C.ink : C.line}`,
      }}
    >
      {done ? <Check size={22} color={C.ink} /> : String(n).padStart(2, "0")}
    </div>
  );
}

/** Text typed character by character (`cps` characters per second at 30 fps). */
export function typed(text: string, frame: number, from: number, cps = 18): string {
  const count = Math.max(0, Math.floor(((frame - from) / 30) * cps));
  return text.slice(0, count);
}

export function InputField({ label, value, caret, mono, width = 420 }: { label: string; value: string; caret?: boolean; mono?: boolean; width?: number }) {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, width }}>
      <div style={{ fontSize: 16, color: C["ink-80"] }}>{label}</div>
      <div style={{ height: 56, border: `1px solid ${C.line}`, background: "#fff", display: "flex", alignItems: "center", padding: "0 18px", fontFamily: mono ? F.mono : F.sans, fontSize: 20, color: C.ink }}>
        {value}
        {caret && <span style={{ width: 2, height: 24, marginLeft: 2, background: C.ink, opacity: Math.floor(frame / 15) % 2 === 0 ? 1 : 0 }} />}
      </div>
    </div>
  );
}

/** Abstract remote Windows desktop: no logo, generic icons and windows. */
export function RemoteDesktop({ width, height, ip, reveal = 1 }: { width: number; height: number; ip: string; reveal?: number }) {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ height: 44, background: C.night, display: "flex", alignItems: "center", gap: 12, padding: "0 16px", color: "#fff", fontSize: 15 }}>
        <LogoMark size={18} tone="white" />
        <span style={{ fontFamily: F.mono, letterSpacing: "0.04em" }}>{ip}</span>
        <span style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ width: 12, height: 12, border: "1.5px solid rgba(255,255,255,0.7)" }} />
          ))}
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 44,
          left: 0,
          right: 0,
          bottom: 0,
          background: `radial-gradient(120% 90% at 70% 10%, ${C.badge} 0%, ${C.navy} 45%, ${C.night} 100%)`,
          opacity: reveal,
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: "absolute", left: 28, top: 28 + i * 92, width: 54, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <div style={{ width: 44, height: 44, border: "1.5px solid rgba(255,255,255,0.8)", background: "rgba(255,255,255,0.08)" }} />
            <div style={{ width: 46, height: 6, background: "rgba(255,255,255,0.45)" }} />
          </div>
        ))}
        <div style={{ position: "absolute", left: width * 0.3, top: height * 0.16, width: width * 0.5, height: height * 0.5, background: "rgba(255,255,255,0.95)", transform: `translateY(${(1 - reveal) * 30}px)` }}>
          <div style={{ height: 34, background: C.surface, borderBottom: `1px solid ${C.line}` }} />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ margin: "18px 22px 0", height: 10, width: `${70 - i * 12}%`, background: C["line-soft"] }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 46, background: "rgba(7,10,17,0.85)", display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} style={{ width: 22, height: 22, background: i === 0 ? C.periwinkle : "rgba(255,255,255,0.55)" }} />
          ))}
        </div>
      </div>
    </div>
  );
}
