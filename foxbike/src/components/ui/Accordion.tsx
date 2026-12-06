"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import clsx from "clsx";

export function Accordion({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
      {items.map((item, i) => (
        <div key={item.question}>
          <button
            type="button"
            onClick={() => setOpen((prev) => (prev === i ? null : i))}
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
          >
            <span className="font-semibold text-navy-900">{item.question}</span>
            <ChevronDown
              className={clsx(
                "h-5 w-5 shrink-0 text-navy-700 transition-transform",
                open === i && "rotate-180"
              )}
            />
          </button>
          <div
            className={clsx(
              "grid overflow-hidden px-5 text-sm text-navy-700/80 transition-all duration-300",
              open === i ? "grid-rows-[1fr] pb-4 opacity-100" : "grid-rows-[0fr] opacity-0"
            )}
          >
            <div className="overflow-hidden">{item.answer}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
