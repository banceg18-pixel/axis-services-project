"use client";

import { m } from "framer-motion";
import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { reveal, spring } from "@/lib/motion";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";

type FaqItem = { question: string; answer: string };

/** Values inserted into the answers, computed from the catalog and settings. */
export type FaqParams = { durations: string; reminders: string; grace: string };

function AccordionItem({ item, open, onToggle }: { item: FaqItem; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <div className="group/faq relative flex w-full cursor-pointer items-start justify-start gap-4 overflow-hidden bg-canvas px-6" onClick={onToggle}>
      <m.div
        className="relative flex w-px flex-1 flex-col items-center justify-center pt-4 after:pointer-events-none after:absolute after:inset-0 after:border-b after:border-solid after:border-line after:content-['']"
        initial={false}
        animate={{ paddingBottom: open ? 20 : 16 }}
        transition={spring.button}
      >
        <h3 className="flex w-full items-center justify-center gap-3 overflow-hidden">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            className="flex w-px flex-1 cursor-pointer items-center justify-center gap-3 text-left"
          >
            <span
              className={`w-px flex-1 text-[16px] leading-[1.4em] font-normal tracking-[-0.01em] break-words whitespace-pre-wrap text-ink select-none ${
                open ? "[font-variation-settings:'wght'_400]" : "[font-variation-settings:'wght'_300] group-hover/faq:[font-variation-settings:'wght'_400]"
              }`}
            >
              {item.question}
            </span>
          </button>
          <span aria-hidden className="relative block size-7 shrink-0 cursor-pointer overflow-hidden rounded-full">
            <m.span
              className="absolute top-2 right-[13.5px] bottom-2 left-[13.5px] bg-badge transition-colors group-hover/faq:bg-navy"
              initial={false}
              animate={{ rotate: open ? 90 : -90 }}
              transition={spring.button}
            />
            <m.span
              className="absolute top-2 right-[13.5px] bottom-2 left-[13.5px] bg-badge transition-colors group-hover/faq:bg-navy"
              initial={false}
              animate={{ rotate: open ? 90 : -180 }}
              transition={spring.button}
            />
          </span>
        </h3>
        <m.div
          id={id}
          role="region"
          className="w-full overflow-hidden"
          initial={false}
          animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0, marginTop: open ? 16 : 0 }}
          transition={spring.button}
        >
          <p className="type-body-15 w-full text-left break-words whitespace-pre-wrap text-muted">{item.answer}</p>
        </m.div>
      </m.div>
    </div>
  );
}

/** FAQ section — single-open accordion. */
export function FAQ({ params }: { params: FaqParams }) {
  const t = useTranslations("faq");
  const faqs = (t.raw("items") as FaqItem[]).map((item) => ({
    question: item.question,
    answer: item.answer.replace(/\{(durations|reminders|grace)\}/g, (_, key: keyof FaqParams) => params[key]),
  }));
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Section id="faq" label={t("label")} contentClassName="pb-[140px]">
      <SectionHeading title={t("title")} description={t("description")} />
      <Reveal from={reveal.fadeUp50} className="relative w-full max-w-[810px]">
        <div className="flex w-full flex-col items-center justify-center gap-0.5 overflow-hidden bg-canvas p-1">
          {faqs.map((item, i) => (
            <AccordionItem key={item.question} item={item} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
