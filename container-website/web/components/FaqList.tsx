import type { FaqItem } from "@/lib/types";

// Native <details> accordion: works without JavaScript and stays accessible.
export default function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="space-y-3">
      {items.map((it) => (
        <details
          key={it.q}
          className="group rounded-md border border-line bg-surface-raised shadow-sm transition-colors open:border-primary/40"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 md:px-6 [&::-webkit-details-marker]:hidden">
            <span className="t-body-lg font-semibold text-ink group-open:text-primary">{it.q}</span>
            <span
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-sunken text-ink transition-all duration-200 group-open:rotate-180 group-open:bg-primary group-open:text-on-primary"
              aria-hidden
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </span>
          </summary>
          <p className="t-body border-t border-line px-5 py-4 text-ink-muted md:px-6">{it.a}</p>
        </details>
      ))}
    </div>
  );
}
