"use client";
import { motion, useReducedMotion } from "motion/react";

// Framer "appear" preset used across the site: opacity 0.001→1, y 60→0, 0.5 s tween (docs/ANIMATIONS.md).
export const EASE_APPEAR = [0.44, 0, 0.18, 0.98] as const;

type Props = {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  ease?: readonly [number, number, number, number];
  className?: string;
  as?: "div" | "li";
  /** "mount" = Framer appear on load; "view" = when scrolled into view (once) */
  trigger?: "mount" | "view";
  amount?: number;
};

export default function Appear({ children, delay = 0, y = 60, duration = 0.5, ease = EASE_APPEAR, className, as = "div", trigger = "mount", amount = 0.5 }: Props) {
  const reduce = useReducedMotion();
  const M = as === "li" ? motion.li : motion.div;
  const to = { opacity: 1, y: 0 };
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0.001, y }}
      {...(trigger === "mount" ? { animate: to } : { whileInView: to, viewport: { once: true, amount } })}
      transition={{ duration, ease, delay }}
    >
      {children}
    </M>
  );
}
