"use client";
import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useMedia } from "@/lib/useMedia";
import { MQ } from "@/lib/breakpoints";
import s from "./ButtonMain.module.css";

// Framer "Button Main" (u6sZbq51Z, docs/audit/shared.md). Hover = desktop variant only.
const T = { duration: 0.6, ease: [0.12, 0.23, 0, 1] as const };

export default function ButtonMain({ label, href, tone = "light" }: { label: string; href?: string; tone?: "light" | "pink" }) {
  const desktop = useMedia(MQ.desktop);
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);
  const on = desktop && hover;
  const t = reduce ? { duration: 0 } : T;
  const inner = (
    <span className={`${s.container} ${on ? s.on : ""}`}>
      <motion.span layout transition={t} className={s.icon} animate={{ rotate: on ? 540 : 0 }}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M 0 0 L 5.5 5.25 L 0 10.5" transform="translate(13.75 6.75)" />
          <path d="M 14.25 0 L 0 0" transform="translate(4.75 12)" />
        </svg>
      </motion.span>
      <motion.span layout transition={t} className={`t-label ${s.label}`}>{label}</motion.span>
    </span>
  );
  const props = { className: `${s.button} ${tone === "pink" ? s.pink : ""}`, onPointerEnter: () => setHover(true), onPointerLeave: () => setHover(false) };
  // the original renders "MORE ABOUT US" / "follow us" as <a> without href
  return href ? <Link href={href} {...props}>{inner}</Link> : <a {...props}>{inner}</a>;
}
