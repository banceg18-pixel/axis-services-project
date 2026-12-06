import Link from "next/link";

const STEPS = [
  { label: "Panier", href: "/panier/" },
  { label: "Coordonnées", href: "/commande/" },
  { label: "Confirmation", href: null },
] as const;

/**
 * Cart → details → confirmation, shown above the three pages. A step already
 * behind the customer links back to it, except once the order is placed.
 */
export default function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <nav className="checkout-steps" aria-label="Étapes de la commande">
      <ol>
        {STEPS.map((step, index) => {
          const number = index + 1;
          const state = number < current ? "done" : number === current ? "current" : "next";
          const content = (
            <>
              <span className="checkout-steps__dot" aria-hidden="true">
                {state === "done" ? (
                  <svg viewBox="0 0 16 16" width="12" height="12">
                    <path d="M3.5 8.4l2.9 2.9 6-6.3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  number
                )}
              </span>
              <span className="checkout-steps__label">{step.label}</span>
            </>
          );
          return (
            <li key={step.label} data-state={state} aria-current={state === "current" ? "step" : undefined}>
              {state === "done" && step.href && current < 3 ? <Link href={step.href}>{content}</Link> : content}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
