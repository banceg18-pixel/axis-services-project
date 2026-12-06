"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { ButtonLink } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/money";

export function CartView() {
  const { items, ready, subtotal, shipping, total, setQty, remove } = useCart();

  if (!ready) {
    return <div className="h-40" aria-hidden="true" />;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-card bg-white p-10 text-center shadow-sm" data-testid="cart-empty">
        <h2 className="text-xl font-medium text-ink">Your cart is empty</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
          Explore the range and add a cycle to get started.
        </p>
        <ButtonLink href="/product" variant="accent" className="mt-6" arrow>
          Browse cycles
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      {/* Items */}
      <ul className="space-y-4" data-testid="cart-items">
        {items.map((item) => (
          <li
            key={item.slug}
            className="flex gap-4 rounded-card bg-white p-4 shadow-sm"
            data-testid="cart-line"
            data-slug={item.slug}
          >
            <Link href={`/product/${item.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-paper">
              <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
            </Link>

            <div className="flex flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <Link href={`/product/${item.slug}`} className="font-heading font-medium text-ink hover:text-accent-dark">
                  {item.name}
                </Link>
                <button
                  type="button"
                  onClick={() => remove(item.slug)}
                  className="text-sm text-muted underline hover:text-red-600"
                  data-testid="remove-item"
                  aria-label={`Remove ${item.name}`}
                >
                  Remove
                </button>
              </div>
              <p className="mt-0.5 text-sm text-muted">{formatCurrency(item.unitPrice)} each</p>

              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex items-center rounded-btn border border-ink/15">
                  <button type="button" onClick={() => setQty(item.slug, item.qty - 1)} aria-label="Decrease quantity" className="flex h-9 w-9 items-center justify-center text-ink hover:text-accent-dark">−</button>
                  <span className="w-8 text-center text-sm font-medium" data-testid="line-qty">{item.qty}</span>
                  <button type="button" onClick={() => setQty(item.slug, item.qty + 1)} aria-label="Increase quantity" className="flex h-9 w-9 items-center justify-center text-ink hover:text-accent-dark">+</button>
                </div>
                <span className="font-heading font-medium text-ink" data-testid="line-total">
                  {formatCurrency(item.unitPrice * item.qty)}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Summary */}
      <aside className="h-fit rounded-card bg-white p-6 shadow-sm lg:sticky lg:top-24" data-testid="cart-summary">
        <h2 className="text-lg font-medium text-ink">Order summary</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-medium text-ink" data-testid="summary-subtotal">{formatCurrency(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="font-medium text-ink">{shipping === 0 ? "Free" : formatCurrency(shipping)}</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-3 text-base"><dt className="font-medium text-ink">Total</dt><dd className="font-heading font-semibold text-ink" data-testid="summary-total">{formatCurrency(total)}</dd></div>
        </dl>
        <ButtonLink href="/checkout" variant="accent" className="mt-6 w-full" arrow>
          Proceed to checkout
        </ButtonLink>
        <Link href="/product" className="mt-3 block text-center text-sm text-muted hover:text-ink">
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}
