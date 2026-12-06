"use client";
import { motion, useReducedMotion } from "motion/react";
import Picture from "@/components/Picture";
import { content } from "@/data/content";
import s from "./AboutHero.module.css";

const t = content.about.hero;
const WORD = { duration: 0.5, ease: [0.44, 0, 0.17, 1] as const };
const SIDE = { duration: 0.5, ease: [0.44, 0, 0.26, 1] as const };

/** Framer "fit text": an SVG whose viewBox is the text box at its authored font size, scaled to the element width. */
function FitWord({ text, viewBox, size }: { text: string; viewBox: string; size: number }) {
  return (
    <svg viewBox={viewBox} className={s.fit} aria-hidden="true">
      <foreignObject width="100%" height="100%" style={{ overflow: "visible" }}>
        <p className={`t-h1 ${s.word}`} style={{ fontSize: size }}>{text}</p>
      </foreignObject>
    </svg>
  );
}

export default function AboutHero() {
  const reduce = useReducedMotion();
  const appear = (delay: number) => ({ initial: reduce ? false : { opacity: 0.001, y: 50 }, animate: { opacity: 1, y: 0 }, transition: { ...WORD, delay } });
  const view = (x: number) => ({ initial: reduce ? false : { opacity: 0, x }, whileInView: { opacity: 1, x: 0 }, viewport: { once: true, amount: 0.5 }, transition: SIDE });
  const [story, behind, flavor] = t.words;
  return (
    <section className={s.section} data-section="about-hero">
      <div className={s.container}>
        {/* ≥810: three sticky fit-text words forming a staircase that merges into one line on scroll.
            viewBoxes measured at 80px (scripts/measure-fit.mjs), widened to column% × 286/35% so all three words render at one font size. */}
        <h1 className={s.title}>
          <span className="sr-only">{t.words.map((w) => w.text.trim()).join(" ")}</span>
          <motion.span className={s.story} {...appear(0)}><FitWord {...story} /></motion.span>
          <span className={s.col2}><span className={s.space150} /><motion.span className={s.stick} {...appear(0.2)}><FitWord {...behind} /></motion.span></span>
          <span className={s.col3}><span className={s.space300} /><motion.span className={s.stick} {...appear(0.4)}><FitWord {...flavor} /></motion.span></span>
        </h1>
        {/* ≤809: single heading */}
        <motion.div className={s.phoneTitle} {...appear(0)}>
          <h1 className={`t-h2 ${s.phoneH1}`}>{t.phone.before}<strong>{t.phone.strong}</strong></h1>
        </motion.div>
        <div className={s.contents}>
          <motion.div className={s.image} {...view(-100)}>
            <Picture name="about/hero" alt="" sizes="(min-width: 1200px) 40vw, (min-width: 810px) 45vw, 100vw" priority />
          </motion.div>
          <motion.div className={s.text} {...view(100)}>
            <h2 className={`t-h4 ${s.sub}`}>{t.subtitle}</h2>
            <div className={s.signature}><Picture name="about/signature" alt="Monogramme La Boulangerie de Paris" sizes="200px" /></div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
