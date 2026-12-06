"use client";

import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Scroll-reveal wrapper replicating Framer's default "appear on scroll"
 * behaviour: elements fade in and rise ~24px as they enter the viewport,
 * with an optional stagger. Fires once (Framer does not re-hide on scroll-up).
 * prefers-reduced-motion is handled globally in globals.css + by motion.
 */

type Direction = "up" | "down" | "left" | "right" | "none";

// The reference reveals elements with a fade + vertical rise. We keep the
// `direction` prop for intent, but off-screen elements are only ever translated
// vertically (or not at all) so a pre-reveal transform can never create
// horizontal overflow at small viewports.
const offset = (d: Direction) => {
  switch (d) {
    case "up":
    case "left":
    case "right":
      return { y: 16, x: 0 };
    case "down":
      return { y: -16, x: 0 };
    default:
      return { x: 0, y: 0 };
  }
};

export function Reveal({
  children,
  delay = 0,
  direction = "up",
  className,
  as = "div",
  amount = 0.25,
}: {
  children: ReactNode;
  delay?: number;
  direction?: Direction;
  className?: string;
  as?: "div" | "section" | "li" | "span";
  amount?: number;
}) {
  const { x, y } = offset(direction);
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </MotionTag>
  );
}

const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const staggerChild: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
};

export function RevealGroup({
  children,
  className,
  amount = 0.2,
}: {
  children: ReactNode;
  className?: string;
  amount?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={staggerParent}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    // min-w-0 lets the item shrink to its grid track instead of forcing the
    // track to its content's min-content width (which could overflow on mobile).
    <motion.div className={cn("min-w-0", className)} variants={staggerChild}>
      {children}
    </motion.div>
  );
}
