"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowButton } from "@/components/ui/ArrowButton";
import { Stars } from "@/components/ui/Stars";
import { testimonialSection } from "@/data/site";
import { cn } from "@/lib/utils";

const ease = [0.44, 0, 0.56, 1] as const;

export function Testimonial() {
  const items = testimonialSection.items;
  const [index, setIndex] = useState(0);
  const count = items.length;
  const go = (dir: number) => setIndex((i) => (i + dir + count) % count);
  const active = items[index];

  return (
    <section id="testimonial" className="bg-paper pb-20 lg:pb-28">
      <div className="container-px">
        <SectionHeading
          eyebrow={testimonialSection.eyebrow}
          title={testimonialSection.title}
          subtitle={testimonialSection.subtitle}
          className="mb-12"
        />

        <div
          className="overflow-hidden rounded-card bg-[#E9E7E2]"
          data-testid="testimonial-slider"
        >
          <div className="grid md:grid-cols-[1.25fr_0.75fr]">
            {/* Quote side */}
            <div className="flex flex-col p-8 sm:p-10">
              <Stars value={active.rating} />

              <div className="relative mt-6 flex-1">
                <AnimatePresence mode="wait">
                  <motion.blockquote
                    key={index}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.4, ease }}
                    className="text-lg font-medium leading-relaxed text-ink/90 sm:text-xl"
                    data-testid="testimonial-quote"
                  >
                    &ldquo;{active.quote}&rdquo;
                  </motion.blockquote>
                </AnimatePresence>
              </div>

              <hr className="my-6 border-ink/10" />

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 text-ink">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                  <div>
                    <p className="font-heading font-medium text-ink">{active.name}</p>
                    <p className="text-sm text-muted">{active.role}</p>
                  </div>
                </div>

                <div className="hidden items-center gap-2 sm:flex" aria-hidden="true">
                  {items.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Go to testimonial ${i + 1}`}
                      className={cn(
                        "h-2 rounded-full transition-all duration-300",
                        i === index ? "w-5 bg-ink" : "w-2 bg-ink/30",
                      )}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <ArrowButton direction="left" onClick={() => go(-1)} label="Previous testimonial" className="h-9 w-9" />
                  <ArrowButton direction="right" onClick={() => go(1)} label="Next testimonial" className="h-9 w-9" />
                </div>
              </div>
            </div>

            {/* Portrait side */}
            <div className="relative min-h-[260px] md:min-h-full">
              <AnimatePresence mode="wait">
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease }}
                  className="absolute inset-0"
                >
                  <Image
                    src={active.avatar}
                    alt={active.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
