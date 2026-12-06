"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Picture from "@/components/Picture";
import { content } from "@/data/content";
import s from "./AboutQuality.module.css";

const items = content.about.quality;
// Brand pairing Marine + Or (charte p.7): Crème text on Marine panels, Marine text on Or panels.
const BG = ["var(--c-navy)", "var(--c-gold)", "var(--c-navy)", "var(--c-gold)"];
const FG = ["var(--c-cream)", "var(--c-navy)", "var(--c-cream)", "var(--c-navy)"];
// Fold of the colour panel (rotateY, no perspective → visual width cos θ) while the window enters the viewport.
const FOLD: (number[] | null)[] = [null, [0, 60], [90, 60], null];

/**
 * Four blocks in normal flow (min-height 100vh, grow with content): text on its own colour panel (left),
 * illustration on the right half (top half on phone). Nothing ever overlaps the text — the template's
 * sticky wipe made each window cover the previous one's text, and clipped content on short viewports.
 */
function Window({ i }: { i: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const fold = FOLD[i];
  const rotateY = useTransform(scrollYProgress, [0, 1], fold ?? [0, 0]);
  const it = items[i];
  return (
    <div ref={ref} className={s.text}>
      <div className={s.img}><Picture name={it.image} alt="" sizes="(min-width: 810px) 50vw, 100vw" /></div>
      {/* static left-half panel keeps the text on a solid backdrop whatever the fold's angle */}
      <div className={`${s.bg} ${s.half}`} style={{ background: BG[i] }} />
      {fold && <motion.div className={`${s.bg} ${s.fold}`} style={{ background: BG[i], rotateY: reduce ? 60 : rotateY, transformOrigin: "0% 50%" }} />}
      <div className={s.card} style={{ "--fg": FG[i], "--bg": BG[i] } as React.CSSProperties}>
        <div className={s.title}>
          <h2 className={`t-h3 ${s.white}`}>{it.title}</h2>
          <p className={`t-body ${s.white}`}>{it.text}</p>
        </div>
        <p className={`t-h1 ${s.white}`}>{it.number}</p>
      </div>
    </div>
  );
}

export default function AboutQuality() {
  return (
    <section className={s.section} data-section="about-quality">
      <div className={s.container}>
        {items.map((_, i) => <Window key={i} i={i} />)}
      </div>
    </section>
  );
}
