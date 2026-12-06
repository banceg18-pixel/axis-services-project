"use client";

import { m, useReducedMotion, type Transition } from "framer-motion";
import type { ComponentPropsWithoutRef, ElementType } from "react";
import { spring, type RevealFrom } from "@/lib/motion";

type RevealProps = {
  from: RevealFrom;
  transition?: Transition;
  as?: "div" | "section" | "li" | "article";
  /** Play on mount instead of when entering the viewport. */
  onMount?: boolean;
} & Omit<ComponentPropsWithoutRef<"div">, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd">;

const tags: Record<NonNullable<RevealProps["as"]>, ElementType> = {
  div: m.div,
  section: m.section,
  li: m.li,
  article: m.article,
};

/**
 * Framer "appear" effect: animates from `from` to the natural state once,
 * as soon as the element enters the viewport (threshold 0).
 */
export function Reveal({ from, transition = spring.reveal, as = "div", onMount, children, ...rest }: RevealProps) {
  const Tag = tags[as];
  // prefers-reduced-motion: same initial state (no hydration mismatch), but the content appears instantly.
  const reduced = useReducedMotion();
  const effective = reduced ? { duration: 0 } : transition;
  const to = { opacity: 1, x: 0, y: 0, scale: 1 };
  const target = Object.fromEntries(Object.keys(from).map((k) => [k, to[k as keyof typeof to]]));
  return (
    <Tag
      initial={from}
      {...(onMount ? { animate: target } : { whileInView: target, viewport: { once: true, amount: 0 } })}
      transition={effective}
      {...rest}
    >
      {children}
    </Tag>
  );
}
