"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { PriceTag } from "@/components/ui/PriceTag";
import { Button } from "@/components/ui/Button";
import { getBestSellers } from "@/data/products";

const slides = getBestSellers();

export function BestSellers() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const product = slides[index];

  return (
    <section className="py-16">
      <h2 className="mb-8 text-center text-3xl font-extrabold text-navy-900">Our best sellers</h2>

      <div className="relative overflow-hidden bg-neutral-100">
        <AnimatePresence mode="wait">
          <motion.div
            key={product.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="mx-auto grid max-w-[1600px] grid-cols-1 items-center gap-8 px-6 py-14 sm:px-10 md:grid-cols-2 md:py-20"
          >
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
                {product.categoryLabel}
              </p>
              <h3 className="mt-2 text-4xl font-black text-navy-900 sm:text-5xl">
                {product.name}
              </h3>
              <p className="mt-4 max-w-lg text-sm text-navy-700/70">{product.shortDescription}</p>
              <div className="mt-6">
                <PriceTag price={product.price} originalPrice={product.originalPrice} size="lg" />
              </div>
              <Button href={`/${product.category}/${product.slug}`} className="mt-6">
                Discover now
              </Button>
            </div>

            <div className="relative mx-auto aspect-[4/3] w-full max-w-lg">
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(min-width: 768px) 45vw, 90vw"
                className="object-contain"
              />
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {slides.map((s, i) => (
            <button
              key={s.id}
              aria-label={`Show ${s.name}`}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === index ? "w-6 bg-teal-800" : "w-2 bg-navy-900/20"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
