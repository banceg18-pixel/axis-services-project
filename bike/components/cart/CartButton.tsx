"use client";

import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";

/** Header cart icon with a live item-count badge; links to /cart. */
export function CartButton({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { count } = useCart();
  const color = tone === "light" ? "text-white" : "text-ink";

  return (
    <Link
      href="/cart"
      aria-label={`Cart${count > 0 ? ` (${count} item${count === 1 ? "" : "s"})` : ""}`}
      className={`relative inline-flex h-10 w-10 items-center justify-center rounded-lg ${color} transition-colors hover:text-accent`}
      data-testid="cart-button"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="9" cy="20" r="1.4" />
        <circle cx="18" cy="20" r="1.4" />
        <path d="M2.5 3h2.2l2.1 11.2a1.5 1.5 0 0 0 1.5 1.2h8.3a1.5 1.5 0 0 0 1.5-1.2L21 7H6" />
      </svg>
      {count > 0 && (
        <span
          className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold leading-none text-ink"
          data-testid="cart-count"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
