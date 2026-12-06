"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Picture from "@/components/Picture";
import FitText from "@/components/FitText";
import { content } from "@/data/content";
import { useMedia } from "@/lib/useMedia";
import { MQ } from "@/lib/breakpoints";
import s from "./HomeIntro.module.css";

/** framer-1hmpdj5: a cream circle scales 1→10 while the section enters (desktop), donuts parallax. */
export default function HomeIntro() {
  const reduce = useReducedMotion();
  const desktop = useMedia(MQ.desktop); // circle only exists on desktop
  const space = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: space, offset: ["start end", "start start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 10]);
  const { scrollY } = useScroll();
  // Framer parallax "speed": 110 → −0.10 × scrollY, 105 → −0.05 × scrollY (from page top, unbounded)
  const y10 = useTransform(scrollY, (v) => (reduce ? 0 : -0.1 * v));
  const y05 = useTransform(scrollY, (v) => (reduce ? 0 : -0.05 * v));
  const [l1, l2, l3] = content.home.intro;
  return (
    <section className={s.section} data-section="home-intro">
      <motion.div ref={space} className={s.space} style={{ scale: reduce || !desktop ? 1 : scale }}>
        <div className={s.circle} />
      </motion.div>
      <div className={s.container}>
        <motion.div className={`${s.img} ${s.top}`} style={{ y: y10 }}><Picture name="home/intro-top" sizes="40vw" /></motion.div>
        <motion.div className={`${s.img} ${s.right}`} style={{ y: y05 }}><Picture name="home/intro-right" sizes="40vw" /></motion.div>
        <motion.div className={`${s.img} ${s.left}`} style={{ y: y05 }}><Picture name="home/intro-left" sizes="40vw" /></motion.div>
        <div className={s.title}>
          <FitText {...content.home.introFit} as="h2" textClassName={`t-h1 ${s.h2}`}>{l1}<br />{l2}<br />{l3}</FitText>
        </div>
      </div>
    </section>
  );
}
