"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "./SectionHeading";
import { ChevronDown } from "@/components/ui/icons";
import { FAQ } from "@/data/faq";
import type { FaqItem } from "@/lib/types";

export function Faq({
  items = FAQ,
  limit,
  withHeader = true,
}: {
  items?: FaqItem[];
  limit?: number;
  withHeader?: boolean;
}) {
  const list = limit ? items.slice(0, limit) : items;
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bg-white">
      <div className="container-x py-20 md:py-28">
        {withHeader && (
          <SectionHeading eyebrow="FAQ" title="Les questions que vous vous posez" />
        )}
        <div className="mx-auto mt-12 max-w-3xl space-y-3">
          {list.map((item, idx) => {
            const isOpen = open === idx;
            return (
              <div key={idx} className="overflow-hidden rounded-2xl border border-ink/8 bg-white">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-display text-[17px] font-semibold text-ink">{item.q}</span>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint text-ink transition-transform duration-300 ${isOpen ? "rotate-180 bg-brand text-white" : ""}`}>
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p className="px-6 pb-6 text-[15px] leading-relaxed text-ink/70">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
