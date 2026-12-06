"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ElementType } from "react";

interface BlurRevealProps {
  text: string;
  className?: string;
  as?: ElementType;
  /** Per-word stagger in seconds. */
  stagger?: number;
}

/**
 * Word-by-word blur + rise reveal, reproducing the reference heading
 * entrance (e.g. "Driven by Quality, Inspired by Riders" unblurring on
 * scroll). Each word animates from blurred/offset to sharp.
 */
export function BlurReveal({
  text,
  className,
  as = "h2",
  stagger = 0.06,
}: BlurRevealProps) {
  const reduce = useReducedMotion();
  const Tag = as as ElementType;
  const words = text.split(" ");

  if (reduce) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="inline-block overflow-hidden align-top"
          aria-hidden="true"
        >
          <motion.span
            className="inline-block"
            initial={{ filter: "blur(10px)", opacity: 0, y: "0.4em" }}
            whileInView={{ filter: "blur(0px)", opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: 0.6,
              delay: i * stagger,
              ease: [0.44, 0, 0.56, 1],
            }}
          >
            {word}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
