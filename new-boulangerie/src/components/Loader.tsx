"use client";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import Picture from "./Picture";
import { content } from "@/data/content";
import s from "./Loader.module.css";

// Values extracted from the Framer "Pre-Loading" component (docs/ANIMATIONS.md, loader rows).
const EASE = [1, 0, 0.56, 1] as const;
const COUNT = { duration: 2, ease: EASE };
const EXIT_AT = 2.1; // s, variant switch after appear
const TEXT_OUT = { duration: 0.8, ease: EASE };
const BG_OUT = { duration: 0.8, delay: 0.6, ease: EASE };

export default function Loader() {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<"count" | "exit" | "done">("count");
  const valueRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reduce) {
      const t = setTimeout(() => setPhase("done"), 300);
      return () => clearTimeout(t);
    }
    const c = animate(0, 100, { ...COUNT, onUpdate: (v) => { if (valueRef.current) valueRef.current.textContent = `${Math.round(v)}%`; } });
    const t = setTimeout(() => setPhase("exit"), EXIT_AT * 1000);
    return () => { c.stop(); clearTimeout(t); };
  }, [reduce]);

  if (phase === "done") return null;
  const exit = phase === "exit";
  return (
    <div className={s.root} data-loader aria-hidden="true">
      <motion.div className={s.bg} initial={false} animate={exit ? { scale: 0 } : { scale: 1 }} transition={BG_OUT} onAnimationComplete={() => exit && setPhase("done")} />
      <div className={s.loading}>
        <motion.div className={s.text} initial={false} animate={exit ? { scale: 0, rotate: -15 } : { scale: 1, rotate: 0 }} transition={TEXT_OUT}>
          <p className="t-h3">{content.loader.first}</p>
          <motion.div className={s.donut} initial={{ rotate: reduce ? 0 : -360 }} animate={{ rotate: 0 }} transition={COUNT}>
            <Picture name="loader/donut" sizes="(min-width: 1200px) 72px, (min-width: 810px) 56px, 45px" priority />
          </motion.div>
          <p className="t-h3">{content.loader.rest}</p>
          <div className={s.counter}>
            <p className={s.sizer}>100%</p>
            <p className={s.value}><span ref={valueRef}>0%</span></p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
