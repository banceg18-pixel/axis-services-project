"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SectionHeading } from "./SectionHeading";
import { StarIcon, ArrowRight } from "@/components/ui/icons";
import { TESTIMONIALS } from "@/data/testimonials";

export function Testimonials() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const reduce = useReducedMotion();
  const n = TESTIMONIALS.length;

  const go = (next: number) => {
    setDir(next > i || (i === n - 1 && next === 0) ? 1 : -1);
    setI((next + n) % n);
  };

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => {
      setDir(1);
      setI((p) => (p + 1) % n);
    }, 6000);
    return () => clearInterval(t);
  }, [n, reduce]);

  const t = TESTIMONIALS[i];

  return (
    <section className="bg-mint">
      <div className="container-x py-20 md:py-28">
        <SectionHeading
          eyebrow="Avis clients"
          title="Ils ont financé leur projet, simplement"
        />

        <div className="relative mx-auto mt-12 max-w-3xl">
          <div className="min-h-[280px] rounded-[2rem] border border-ink/5 bg-white p-8 shadow-card md:p-12">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.figure
                key={i}
                custom={dir}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir > 0 ? 40 : -40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir > 0 ? -40 : 40 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex items-center gap-1 text-brand">
                  {Array.from({ length: t.rating }).map((_, s) => <StarIcon key={s} className="h-5 w-5" />)}
                </div>
                <blockquote className="mt-5 font-display text-[22px] leading-snug text-ink md:text-[26px]">
                  « {t.quote} »
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3">
                  <span className="relative h-12 w-12 overflow-hidden rounded-full">
                    <Image src={t.avatar} alt={t.name} fill sizes="48px" className="object-cover" />
                  </span>
                  <div>
                    <p className="font-semibold text-ink">{t.name}</p>
                    <p className="text-sm text-ink/55">{t.role}</p>
                  </div>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-center gap-4">
            <button type="button" aria-label="Précédent" onClick={() => go(i - 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 text-ink transition-colors hover:bg-ink hover:text-white">
              <ArrowRight className="h-4 w-4 rotate-180" />
            </button>
            <div className="flex gap-2">
              {TESTIMONIALS.map((_, d) => (
                <button key={d} type="button" aria-label={`Avis ${d + 1}`} onClick={() => go(d)}
                  className={`h-2.5 rounded-full transition-all ${d === i ? "w-6 bg-brand" : "w-2.5 bg-ink/15 hover:bg-ink/30"}`} />
              ))}
            </div>
            <button type="button" aria-label="Suivant" onClick={() => go(i + 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 text-ink transition-colors hover:bg-ink hover:text-white">
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
