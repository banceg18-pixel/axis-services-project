"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import s from "./Ticker.module.css";

type Props = {
  children: React.ReactNode;
  /** px per second, like Framer's Ticker "speed" */
  speed: number;
  /** gap between repeated items, px */
  gap: number;
  direction?: "left" | "right";
  hoverFactor?: number; // 1 = no slow-down on hover (Framer default)
  className?: string;
  itemClassName?: string;
};

/** Seamless horizontal loop: the item group is cloned enough times to cover 2× the viewport and
 *  translated by exactly one group width per cycle, so the loop never jumps. */
export default function Ticker({ children, speed, gap, direction = "left", hoverFactor = 1, className, itemClassName }: Props) {
  const reduce = useReducedMotion();
  const group = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    const g = group.current, t = track.current;
    if (!g || !t) return;
    let raf = 0, x = 0, last = performance.now(), factor = 1, w = 0;
    const measure = () => {
      w = g.getBoundingClientRect().width + gap;
      setCopies(Math.max(2, Math.ceil((window.innerWidth * 2) / Math.max(w, 1)) + 1));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(g);
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!reduce && w > 0) {
        x = (x + speed * factor * dt) % w;
        t.style.transform = `translate3d(${direction === "left" ? -x : x - w}px,0,0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const enter = () => (factor = hoverFactor), leave = () => (factor = 1);
    t.addEventListener("pointerenter", enter);
    t.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); t.removeEventListener("pointerenter", enter); t.removeEventListener("pointerleave", leave); };
  }, [speed, gap, direction, hoverFactor, reduce]);

  return (
    <div className={`${s.ticker} ${className ?? ""}`} data-mask="ticker">
      <div ref={track} className={s.track} style={{ gap }}>
        {Array.from({ length: copies }, (_, i) => (
          <div key={i} ref={i === 0 ? group : undefined} className={`${s.group} ${itemClassName ?? ""}`} style={{ gap }} aria-hidden={i > 0 || undefined}>
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
