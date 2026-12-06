"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Picture from "@/components/Picture";
import ButtonMain from "@/components/ButtonMain";
import { content } from "@/data/content";
import { useMedia } from "@/lib/useMedia";
import { MQ } from "@/lib/breakpoints";
import s from "./HomeAbout.module.css";

const t = content.home.about;
// Word cycler holds per step (ms) — Step4→Step1 is instant (same word "maison")
const HOLD = [1000, 1500, 1500, 500];
const SLIDE = { duration: 0.5, ease: [0.44, 0, 0.56, 1] as const };

/** Stroke drawn while its invisible trigger crosses the viewport bottom: p = clamp((vh − top)/height). */
function Path({ trigger, d, viewBox, className }: { trigger: React.RefObject<HTMLDivElement | null>; d: string; viewBox: string; className: string }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: trigger, offset: ["start end", "end end"] });
  const offset = useTransform(scrollYProgress, (p) => (reduce ? 0 : 1 - p));
  return (
    <div className={className} aria-hidden="true">
      <svg viewBox={viewBox} preserveAspectRatio="none" fill="none">
        <motion.path d={d} pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: offset }} />
      </svg>
    </div>
  );
}

function Cycler() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setTimeout(() => setStep((i) => (i + 1) % 4), HOLD[step]);
    return () => clearTimeout(id);
  }, [step, reduce]);
  return (
    <span className={s.cycler}>
      {t.words.map((w, i) => (
        <motion.h2 key={i} className={`t-h1 ${s.word}`} initial={false} animate={{ y: i < step ? "-100%" : i > step ? "100%" : 0 }}
          transition={step === 0 ? { duration: 0 } : SLIDE} aria-hidden={i !== step}>
          {w}
        </motion.h2>
      ))}
    </span>
  );
}

export default function HomeAbout() {
  const reduce = useReducedMotion();
  const phone = useMedia(MQ.phone);
  const t1 = useRef<HTMLDivElement>(null), t2 = useRef<HTMLDivElement>(null);
  const from = phone ? { opacity: 0, y: 60 } : { opacity: 0, x: 100 };
  return (
    <section className={s.section} data-section="home-about">
      <div ref={t1} className={s.trigger1} />
      <div ref={t2} className={s.trigger2} />
      <div className={s.container}>
        <Path trigger={t1} className={s.path1} viewBox="0 0 1020 510"
          d="M5.00082 5.00083C9.72304 32.0436 34.1741 93.3265 94.2006 122.116C169.234 158.102 240.171 137.882 256.818 95.3218C273.466 52.7617 185.366 21.3033 216.067 144.513C240.627 243.081 459.917 635.095 1014.42 459.595" />
        <Path trigger={t2} className={s.path2} viewBox="0 0 719 370"
          d="M713.586 5.00141C692.475 66.3748 619.874 173.383 498.353 110.43C346.452 31.7386 680.903 -69.2552 549.845 238.726C444.999 485.111 142.929 312.128 5.00009 194.839" />
        <div className={s.left}>
          <div className={s.title}>
            <h2 className="t-h1">{t.prefix}</h2>
            <Cycler />
          </div>
          <div className={s.text}>
            <p className="t-body">{t.text}</p>
            <ButtonMain label={t.cta.label} href={t.cta.href} tone="pink" />
          </div>
        </div>
        <motion.div key={phone ? "p" : "d"} className={s.image} initial={reduce ? false : from} whileInView={{ opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.5, ease: [0.44, 0, 0.1, 1] }}>
          <Picture name="home/about" sizes="(max-width: 809px) 100vw, 45vw" />
        </motion.div>
      </div>
    </section>
  );
}
