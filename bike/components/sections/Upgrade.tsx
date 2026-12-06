"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowButton } from "@/components/ui/ArrowButton";
import { upgrade } from "@/data/site";

const ease = [0.44, 0, 0.56, 1] as const;

/**
 * "Upgrade" coverflow image slider — reproduces the reference's 3-up slider
 * with a scaled centre slide, tilted side slides, and prev/next arrow
 * controls. Index wraps cyclically.
 */
export function Upgrade() {
  const slides = upgrade.slides;
  const [index, setIndex] = useState(0);
  const count = slides.length;

  const go = (dir: number) => setIndex((i) => (i + dir + count) % count);

  /** Nearest signed offset of slide `i` from the active index (handles wrap). */
  const relative = (i: number) => {
    let d = i - index;
    if (d > count / 2) d -= count;
    if (d < -count / 2) d += count;
    return d;
  };

  return (
    <section id="upgrade" className="bg-paper pb-20 lg:pb-28">
      <div className="container-px">
        <SectionHeading
          eyebrow={upgrade.eyebrow}
          title={upgrade.title}
          subtitle={upgrade.subtitle}
        />

        <div className="mt-12">
          <div
            className="relative mx-auto h-[300px] w-full max-w-3xl overflow-hidden sm:h-[380px]"
            style={{ perspective: "1200px" }}
          >
            {slides.map((src, i) => {
              const off = relative(i);
              const isActive = off === 0;
              const visible = Math.abs(off) <= 1;
              return (
                <motion.div
                  key={src}
                  className="absolute left-1/2 top-1/2 h-full w-[68%] overflow-hidden rounded-card shadow-lg"
                  initial={false}
                  animate={{
                    x: `calc(-50% + ${off * 58}%)`,
                    y: "-50%",
                    scale: isActive ? 1 : 0.8,
                    rotateY: off * -16,
                    opacity: visible ? (isActive ? 1 : 0.55) : 0,
                    zIndex: 10 - Math.abs(off),
                  }}
                  transition={{ duration: 0.6, ease }}
                  aria-hidden={!isActive}
                >
                  <Image
                    src={src}
                    alt={`FoxBike showcase ${i + 1}`}
                    fill
                    sizes="(max-width: 768px) 80vw, 560px"
                    className="object-cover"
                  />
                </motion.div>
              );
            })}
          </div>

          <div className="mt-8 flex items-center justify-center gap-3">
            <ArrowButton direction="left" onClick={() => go(-1)} label="Previous slide" />
            <ArrowButton direction="right" onClick={() => go(1)} label="Next slide" />
          </div>
        </div>
      </div>
    </section>
  );
}
