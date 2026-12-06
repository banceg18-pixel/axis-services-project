"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { faqs as faqsType } from "@/data/content";
import Reveal from "./Reveal";

type Faq = (typeof faqsType)[number];

export default function FaqAccordion({ items }: { items: Faq[] }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="mt-10 md:mt-14 border-t border-line">
      {items.map((faq, index) => {
        const isOpen = openIndex === index;
        return (
          <Reveal key={faq.question} delay={index * 0.04}>
            <div className="border-b border-line">
              <button
                className="w-full flex items-center justify-between gap-6 py-6 text-left"
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
              >
                <span className="font-black uppercase text-lg md:text-2xl tracking-tight">
                  {faq.question}
                </span>
                <span className="h-9 w-9 md:h-11 md:w-11 shrink-0 rounded-full border border-ink/30 flex items-center justify-center">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    className={`transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  >
                    <path
                      d="M2 5l5 5 5-5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      fill="none"
                    />
                  </svg>
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="text-muted max-w-2xl pb-6">{faq.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
