"use client";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import Picture from "@/components/Picture";
import { content } from "@/data/content";
import { useMedia } from "@/lib/useMedia";
import { MQ } from "@/lib/breakpoints";
import s from "./HomeQuote.module.css";

// TextRevealScroll (GSAP scrub): each char 0.5 s power2.out, stagger 0.01 s → timeline length 0.5 + 0.01 × (n − 1)
const DUR = 0.5, STAGGER = 0.01;
const power2out = (x: number) => 1 - (1 - x) ** 3;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

function Char({ c, i, total, p }: { c: string; i: number; total: number; p: MotionValue<number> }) {
  const opacity = useTransform(p, (v) => power2out(clamp((v * total - STAGGER * i) / DUR)));
  return <motion.span className={s.char} style={{ opacity }}>{c}</motion.span>;
}

function Reveal({ text, p, reduce }: { text: string; p: MotionValue<number>; reduce: boolean | null }) {
  const words = text.split(" ");
  const n = text.replace(/ /g, "").length, total = DUR + STAGGER * (n - 1);
  let k = 0;
  return (
    <p className={`t-h3 ${s.text}`} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi} aria-hidden="true">
          <span className={s.wordw}>{[...w].map((c) => { const i = k++; return reduce ? <span key={i} className={s.char}>{c}</span> : <Char key={i} c={c} i={i} total={total} p={p} />; })}</span>
          {wi < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}

export default function HomeQuote() {
  const reduce = useReducedMotion();
  const phone = useMedia(MQ.phone);
  const textTrig = useRef<HTMLDivElement>(null), bgTrig = useRef<HTMLDivElement>(null), textEl = useRef<HTMLDivElement>(null);
  const { scrollYProgress: pText } = useScroll({ target: textTrig, offset: ["start end", "end end"] });
  const { scrollYProgress: pTextPhone } = useScroll({ target: textEl, offset: ["start center", "end center"] });
  const { scrollYProgress: pBg } = useScroll({ target: bgTrig, offset: ["start end", "start start"] });
  const shrink = useTransform(pBg, (v) => 1 - v);
  const [pink, setPink] = useState(false);
  useMotionValueEvent(pBg, "change", (v) => setPink(v > 0));
  const big = !phone && !reduce;
  return (
    <section className={s.section} data-section="home-quote">
      <div className={s.bgChange} aria-hidden="true">
        <motion.div className={s.primary} initial={false} animate={{ opacity: pink && !phone ? 1 : 0 }} transition={{ type: "spring", bounce: 0.2, duration: 0.4 }} />
      </div>
      <div className={s.container}>
        <div className={s.top}>
          {/* the reveal can still be running when the bg turns Marine, so the text flips to Crème with it instead of waiting for the reveal to finish */}
          <div ref={textEl} className={`${s.reveal} ${pink && !phone ? s.dark : ""}`}><Reveal text={content.home.quote} p={phone ? pTextPhone : pText} reduce={reduce} /></div>
          <div className={s.frame}>
            <motion.div className={s.img1} style={big ? { scale: shrink } : undefined}
              {...(reduce ? {} : { initial: { opacity: 0, y: phone ? 40 : 50 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.5 }, transition: { duration: phone ? 0.4 : 0.5, ease: [0.12, 0.23, 0, 1] } })}>
              <Picture name="home/quote-1" sizes="(max-width: 809px) 100vw, 35vw" />
            </motion.div>
            <motion.div className={s.img2} style={big ? { scale: pBg } : undefined}
              {...(phone && !reduce ? { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.5 }, transition: { duration: 0.4, ease: [0.12, 0.23, 0, 1] } } : {})}>
              <Picture name="home/quote-2" sizes="(max-width: 809px) 100vw, 35vw" />
            </motion.div>
          </div>
        </div>
        <div className={s.frame3}>
          <motion.div className={s.img3} style={big ? { scale: pBg } : undefined}
            {...(phone && !reduce ? { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.5 }, transition: { duration: 0.4, ease: [0.12, 0.23, 0, 1] } } : {})}>
            <Picture name="home/quote-3" sizes="(max-width: 809px) 100vw, 60vw" />
          </motion.div>
        </div>
      </div>
      <div id="text-reavel" ref={textTrig} className={s.trigger} />
      <div id="bg-change" ref={bgTrig} className={s.trigger} />
    </section>
  );
}
