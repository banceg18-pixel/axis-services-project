"use client";
import { useRef } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import Picture from "@/components/Picture";
import { content } from "@/data/content";
import { useMedia } from "@/lib/useMedia";
import { MQ } from "@/lib/breakpoints";
import s from "./HomeFeatured.module.css";

const t = content.home.featured;
const VIEW = { once: true, amount: 0.5 } as const;

/** framer-3il54z: sticky panel; on desktop the card row scrolls horizontally (scrollLeft) while #hoz-scroll passes. */
export default function HomeFeatured() {
  const reduce = useReducedMotion();
  const tablet = useMedia(MQ.tablet), phone = useMedia(MQ.phone);
  const box = useRef<HTMLDivElement>(null), trigger = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: trigger, offset: ["start end", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const b = box.current;
    if (b && !tablet && !phone) b.scrollLeft = p * (b.scrollWidth - b.clientWidth);
  });
  const card = (i: number) => {
    if (reduce || (!tablet && !phone)) return {};
    const tr = tablet ? { duration: 0.5, ease: [0.44, 0, 0.17, 1] as const, delay: i % 2 ? 0.2 : 0 }
      : i === 0 ? { duration: 0.5, ease: [0.44, 0, 0.17, 1] as const } : { duration: 0.4, ease: [0.12, 0.23, 0, 1] as const };
    return { initial: { opacity: 0, y: tablet ? 50 : 40 }, whileInView: { opacity: 1, y: 0 }, viewport: VIEW, transition: tr };
  };
  return (
    <section className={s.section} data-section="home-featured">
      <div className={s.container}>
        <div className={s.titleWrap}>
          <div className={s.titleWide}>
            <h2 className={`t-h1 ${s.black}`}>{t.title[0]}</h2>
            <div className={s.row2}>
              <motion.div className={s.thumb} initial={reduce ? false : { scale: 0, width: 0, marginRight: -12 }} whileInView={{ scale: 1, width: "12%", marginRight: 0 }}
                viewport={VIEW} transition={{ duration: 0.5, ease: [0.12, 0.23, 0.08, 1] }}>
                <Picture name="home/featured-title" sizes="12vw" />
              </motion.div>
              <h2 className={`t-h1 ${s.gold}`}>{t.title[1]}</h2>
            </div>
          </div>
          <h2 className={`t-h1 ${s.black} ${s.titlePhone}`}>{t.title[0]} <span className={s.gold}>{t.title[1]}</span></h2>
        </div>
        <div ref={box} className={s.box} data-lenis-prevent>
          <div className={s.row}>
            {t.cards.map((c, i) => (
              <motion.article key={`${c.number}-${tablet}-${phone}`} className={`${s.card} ${c.color.includes("gold") ? s.onGold : s.onNavy}`} style={{ background: c.color }} {...card(i)}>
                <p className="t-h3">{c.number}</p>
                <div className={s.cardText}>
                  <h3 className="t-h4">{c.title}</h3>
                  <p className="t-body">{c.text}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
      <div id="hoz-scroll" ref={trigger} className={s.trigger} />
    </section>
  );
}
