"use client";
import { useEffect, useRef } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import Picture from "@/components/Picture";
import { content } from "@/data/content";
import s from "./AboutIntro.module.css";

// GSAP TextRevealScroll of the original (tween 0.5, power2.out, scrubbed), applied per WORD:
// splitting a connected script into per-char boxes breaks its joins and clips its swashes.
const DUR = 0.5, STAGGER = 0.08;
const FROM = [0, 49, 74, 1], TO = [253, 246, 240, 0]; // Marine → transparent Crème
const power2Out = (t: number) => 1 - (1 - t) * (1 - t);

export default function AboutIntro() {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const reveal = useRef<HTMLDivElement>(null); // "#text-reavel" trigger
  const bgTrigger = useRef<HTMLDivElement>(null); // "#bg-trigger"
  const chars = useRef<HTMLSpanElement[]>([]); // one entry per word

  // 1. tilt-in: section top from viewport bottom → viewport top
  const { scrollYProgress: tilt } = useScroll({ target: section, offset: ["start end", "start start"] });
  const scale = useTransform(tilt, [0, 1], [0.5, 1]);
  const rotate = useTransform(tilt, [0, 1], [-8, 0]);
  const rotateX = useTransform(tilt, [0, 1], [20, 0]);
  const rotateY = useTransform(tilt, [0, 1], [15, 0]);
  // 2. char fade: trigger "top bottom" → "bottom bottom"
  const { scrollYProgress: fade } = useScroll({ target: reveal, offset: ["start end", "end end"] });
  // 3. doors: bg-trigger top from viewport bottom → viewport top, rotateY 0 → 90
  const { scrollYProgress: doors } = useScroll({ target: bgTrigger, offset: ["start end", "start start"] });
  const doorRot = useTransform(doors, [0, 1], [0, 90]);

  const paint = (p: number) => {
    const n = chars.current.length, total = DUR + STAGGER * (n - 1);
    chars.current.forEach((el, i) => {
      const t = power2Out(Math.min(1, Math.max(0, (p * total - STAGGER * i) / DUR)));
      const c = FROM.map((v, k) => v + (TO[k] - v) * t);
      el.style.color = `rgba(${c[0].toFixed(0)},${c[1].toFixed(0)},${c[2].toFixed(0)},${c[3].toFixed(3)})`;
    });
  };
  useMotionValueEvent(fade, "change", (p) => { if (!reduce) paint(p); });
  useEffect(() => { if (!reduce) paint(fade.get()); }, [fade, reduce]);

  const words = content.about.intro.split(" ");
  return (
    <section ref={section} className={s.section} data-section="about-intro">
      <div className={s.container}>
        <div className={s.background}>
          <div className={s.sticky}>
            <div className={s.banner}><Picture name="about/banner" alt="" sizes="100vw" /></div>
            <motion.div className={s.right} style={{ rotateY: reduce ? 90 : doorRot, transformOrigin: "100% 50%" }} />
            <motion.div className={s.left} style={{ rotateY: reduce ? 90 : doorRot, transformOrigin: "0% 50%" }} />
          </div>
        </div>
        <motion.div className={s.reveal} style={reduce ? undefined : { scale, rotate, rotateX, rotateY }}>
          <div className={s.textBox}>
            <p className={`t-h3 ${s.text}`} aria-label={content.about.intro}>
              {words.map((w, wi) => (
                <span key={wi} aria-hidden="true">
                  <span ref={(el) => { if (el) chars.current[wi] = el; }}>{w}</span>
                  {wi < words.length - 1 ? " " : ""}
                </span>
              ))}
            </p>
          </div>
        </motion.div>
        <div ref={reveal} id="text-reavel" className={s.trigger} />
        <div ref={bgTrigger} id="bg-trigger" className={s.trigger} />
      </div>
    </section>
  );
}
