"use client";

import { useEffect, useState } from "react";
import { faqAnchor } from "@/lib/faq-anchor";
import { frenchSpacing } from "@/lib/typography";

interface Item {
  id: string;
  question: string;
  answer: string;
}

/**
 * The FAQ page's questions: one open at a time, each question a real button,
 * and the one named in the URL's #anchor (a link from the contact page) open
 * on arrival.
 */
export default function ServiceFaq({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const fromHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      const match = items.find((item) => faqAnchor(item.id) === hash);
      if (match) setOpen(match.id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [items]);

  return (
    <div className="svc-faq">
      {items.map((item) => {
        const isOpen = open === item.id;
        const anchor = faqAnchor(item.id);
        return (
          <div key={item.id} id={anchor} className="svc-faq__item" data-open={isOpen || undefined}>
            <h3 className="svc-faq__question">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${anchor}-answer`}
                onClick={() => setOpen(isOpen ? null : item.id)}
              >
                <span>{frenchSpacing(item.question)}</span>
                <span className="svc-faq__sign" aria-hidden="true" />
              </button>
            </h3>
            <div className="svc-faq__answer" id={`${anchor}-answer`} role="region" aria-label={item.question} hidden={!isOpen}>
              {item.answer
                .split(/\n{2,}/)
                .map((chunk) => chunk.trim())
                .filter(Boolean)
                .map((chunk, i) => (
                  <p key={i}>{frenchSpacing(chunk)}</p>
                ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
