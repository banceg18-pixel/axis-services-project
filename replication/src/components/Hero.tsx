"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import Reveal from "./Reveal";

const heroImages = [
  "/images/eavXyWwInhfF9l4CAQcNG2N11XE.png",
  "/images/45eE47viBu3ajyWpFXsiwVcUI.png",
  "/images/4kR1eEqrcM3cSJMaEraSMrWqrY.png",
  "/images/TkwjXnShtHQyU61DEoKRaEOedw.png",
  "/images/YtQroU1RfusBB5vtXlkPHyLaSA.png",
];

export default function Hero() {
  const [index, setIndex] = useState(0);

  const next = () => setIndex((i) => (i + 1) % heroImages.length);
  const prev = () =>
    setIndex((i) => (i - 1 + heroImages.length) % heroImages.length);

  const first = heroImages[index];
  const second = heroImages[(index + 1) % heroImages.length];

  return (
    <section className="pt-10 md:pt-16">
      <div className="mx-auto max-w-[1320px] px-5 md:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <Reveal>
            <h1 className="font-black uppercase leading-[0.85] tracking-tight text-[16vw] lg:text-[6.2vw] text-neutral-500/90">
              HALO
              <sup className="text-[4vw] lg:text-[1.6vw] -top-[6vw] lg:-top-[3.5vw] relative ml-1">
                TM
              </sup>
              <br />
              STUDIO
            </h1>
          </Reveal>
          <Reveal delay={0.15} className="lg:text-right lg:max-w-md pb-2">
            <p className="text-muted mb-4">Where strategy meets design</p>
            <p className="font-bold text-2xl md:text-3xl leading-tight text-ink/90">
              SPECIALIZED IN BRAND, UX/UI DESIGN, AND MOTION.
            </p>
            <p className="mt-6 text-muted flex items-center gap-2 lg:justify-end">
              Scroll Down
              <span aria-hidden>↓</span>
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.2} className="mt-10 md:mt-14">
          <div className="grid grid-cols-2 gap-4 md:gap-6 relative">
            <div className="relative aspect-[4/5] md:aspect-[3/4] rounded-[8px] overflow-hidden bg-mist">
              <motion.div
                key={first}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0"
              >
                <Image
                  src={first}
                  alt="Hero visual"
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                  priority
                />
              </motion.div>
            </div>
            <div className="relative aspect-[4/5] md:aspect-[3/4] rounded-[8px] overflow-hidden bg-mist">
              <motion.div
                key={second}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0"
              >
                <Image
                  src={second}
                  alt="Hero visual"
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </motion.div>
            </div>

            <div className="absolute -bottom-5 right-4 md:right-6 flex gap-3">
              <button
                onClick={prev}
                aria-label="Previous"
                className="h-11 w-11 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-accent hover:text-white transition-colors"
              >
                ←
              </button>
              <button
                onClick={next}
                aria-label="Next"
                className="h-11 w-11 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-accent hover:text-white transition-colors"
              >
                →
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
