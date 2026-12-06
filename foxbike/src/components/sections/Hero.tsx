"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    title: ["CUBE", "AGREE", "2027"],
    cta: "To the CUBE Agree 2027",
    href: "/road-gravel-bike/cube-agree",
    image: "/images/hero/cube-agree-slide.png",
  },
  {
    title: ["NEW", "TREK", "POWERFLY+"],
    cta: "Discover the Powerfly+",
    href: "/e-bike/trek-powerfly-plus-fs-8-gen-4-matte-gloss-mulsanne-blue",
    image: "/images/products/mtb-trek-powerfly.jpg",
  },
  {
    title: ["GRAVEL", "SEASON", "2027"],
    cta: "Shop gravel bikes",
    href: "/road-gravel-bike",
    image: "/images/products/product-1.png",
  },
];

export function Hero() {
  const [index, setIndex] = useState(0);
  const slide = slides[index];

  const go = (dir: 1 | -1) => {
    setIndex((prev) => (prev + dir + slides.length) % slides.length);
  };

  return (
    <section className="relative overflow-hidden">
      <div
        className="mesh-gradient skew-diagonal absolute inset-0 origin-top-left"
        style={{ height: "var(--hero-gradient-height)" }}
        aria-hidden
      />

      <div className="relative mx-auto min-h-[420px] max-w-[1600px] px-4 pb-16 pt-[112px] sm:px-8 sm:pt-28 md:min-h-[560px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 items-center gap-6 md:grid-cols-2"
          >
            <div className="relative z-10">
              <h1 className="heading-condensed text-outline-shadow select-none text-[15vw] italic leading-[0.85] text-lime-400 sm:text-[9vw] md:text-[5.5vw] lg:text-[4.5vw]">
                {slide.title.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h1>
              <Link
                href={slide.href}
                className="mt-8 inline-flex items-center rounded-full bg-gradient-to-r from-teal-800 to-cyan-400 px-8 py-4 text-base font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5"
              >
                {slide.cta}
              </Link>
            </div>

            <div className="relative mx-auto aspect-[4/3] w-full max-w-lg">
              <Image
                src={slide.image}
                alt={slide.title.join(" ")}
                fill
                sizes="(min-width: 768px) 45vw, 90vw"
                className="object-contain drop-shadow-2xl"
                priority
              />
            </div>
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          aria-label="Previous slide"
          onClick={() => go(-1)}
          className="absolute left-2 top-1/2 z-20 -translate-y-1/2 rounded-full p-2 text-navy-900/70 transition-colors hover:text-navy-900 sm:left-4"
        >
          <ChevronLeft className="h-8 w-8" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          onClick={() => go(1)}
          className="absolute right-2 top-1/2 z-20 -translate-y-1/2 rounded-full p-2 text-navy-900/70 transition-colors hover:text-navy-900 sm:right-4"
        >
          <ChevronRight className="h-8 w-8" />
        </button>

        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2">
          {slides.map((s, i) => (
            <button
              key={s.title.join()}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === index ? "w-6 bg-navy-900" : "w-2 bg-navy-900/30"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
