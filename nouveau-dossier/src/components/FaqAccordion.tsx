"use client";

import { useState } from "react";

interface Item {
  id: string;
  question: string;
  answer: string;
}

/**
 * The theme's own FAQ markup (`.faq__item` / `.faq__title` / `.faq__content`);
 * the theme opens an item through its `active` class and the content's
 * max-height, which the source site toggled with a script.
 */
export default function FaqAccordion({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      {items.map((item) => {
        const isOpen = open === item.id;
        return (
          <div key={item.id} className={`faq__item${isOpen ? " active" : ""}`}>
            <p
              className="faq__title"
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : item.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setOpen(isOpen ? null : item.id);
                }
              }}
            >
              {item.question}
            </p>
            <div
              className="faq__content"
              style={{ maxHeight: isOpen ? 1200 : 0 }}
              aria-hidden={!isOpen}
            >
              {item.answer
                .split(/\n{2,}/)
                .map((chunk) => chunk.trim())
                .filter(Boolean)
                .map((chunk, i) => (
                  <p key={i}>{chunk}</p>
                ))}
            </div>
          </div>
        );
      })}
    </>
  );
}
