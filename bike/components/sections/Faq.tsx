"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { faqSection } from "@/data/site";
import { cn } from "@/lib/utils";

const ease = [0.44, 0, 0.56, 1] as const;

export function Faq() {
  // Single-open accordion; first item open by default (matches reference).
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-paper pb-20 lg:pb-28">
      <div className="container-px">
        <SectionHeading
          eyebrow={faqSection.eyebrow}
          title={faqSection.title}
          subtitle={faqSection.subtitle}
          className="mb-10"
        />

        <div className="mx-auto max-w-3xl overflow-hidden rounded-card bg-white p-2 shadow-sm sm:p-3">
          {faqSection.items.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.question} className="border-b border-ink/5 last:border-0">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-4 py-5 text-left"
                  data-testid="faq-trigger"
                >
                  <span
                    className={cn(
                      "font-heading text-base font-medium transition-colors sm:text-lg",
                      isOpen ? "text-ink" : "text-ink/70",
                    )}
                  >
                    {item.question}
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-paper">
                    <svg
                      viewBox="0 0 24 24"
                      className={cn(
                        "h-4 w-4 text-ink transition-transform duration-300 ease-framer",
                        isOpen && "rotate-45",
                      )}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease }}
                      className="overflow-hidden"
                    >
                      <p
                        className="px-4 pb-5 text-sm leading-relaxed text-muted sm:text-[15px]"
                        data-testid="faq-answer"
                      >
                        {item.answer}
                      </p>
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
