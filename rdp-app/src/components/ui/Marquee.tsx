"use client";

import { useReducedMotion } from "framer-motion";
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type MarqueeProps = {
  children: ReactNode;
  /** Pixels per second. */
  speed: number;
  gap: number;
  /** Speed multiplier while hovered (0 pauses, 1 keeps speed). */
  hoverFactor?: number;
  className?: string;
  trackClassName?: string;
  style?: CSSProperties;
  as?: "div" | "ul";
};

/**
 * Seamless horizontal ticker moving right-to-left. The item set is cloned as
 * many times as needed to cover the viewport, then translated by one set width
 * in a loop. The loop is a Web Animation on `transform`: it runs on the
 * compositor, with no JavaScript per frame.
 */
export function Marquee({ children, speed, gap, hoverFactor = 1, className, trackClassName, style }: MarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  const animation = useRef<Animation | null>(null);
  /** Loop position (0–1) kept across re-measures, so a resize never makes the ticker jump. */
  const phase = useRef(0);
  const [setWidth, setSetWidth] = useState(0);
  const [copies, setCopies] = useState(2);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      const set = setRef.current;
      if (!container || !set) return;
      const w = set.getBoundingClientRect().width;
      setSetWidth(w);
      if (w > 0) setCopies(Math.max(2, Math.ceil(container.getBoundingClientRect().width / (w + gap)) + 1));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    if (setRef.current) ro.observe(setRef.current);
    return () => ro.disconnect();
  }, [gap]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || !setWidth || reduced || typeof track.animate !== "function") return;
    const period = setWidth + gap;
    const duration = (period / speed) * 1000;
    const anim = track.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-period}px)` }], { duration, iterations: Infinity, easing: "linear" });
    anim.currentTime = phase.current * duration;
    animation.current = anim;
    return () => {
      phase.current = (Number(anim.currentTime ?? 0) / duration) % 1;
      anim.cancel();
      animation.current = null;
    };
  }, [setWidth, gap, speed, reduced]);

  const setRate = (rate: number) => animation.current?.updatePlaybackRate(rate);

  return (
    <div
      ref={containerRef}
      className={cn("relative flex overflow-hidden", className)}
      style={style}
      onPointerEnter={hoverFactor === 1 ? undefined : (e) => e.pointerType === "mouse" && setRate(hoverFactor)}
      onPointerLeave={hoverFactor === 1 ? undefined : () => setRate(1)}
    >
      <div ref={trackRef} className={cn("flex shrink-0 items-center", trackClassName)} style={{ gap }}>
        {Array.from({ length: copies }, (_, i) => (
          <div
            key={i}
            ref={i === 0 ? setRef : undefined}
            aria-hidden={i > 0 || undefined}
            className="flex shrink-0 items-center"
            style={{ gap }}
          >
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
