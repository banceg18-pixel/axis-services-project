"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cartApi, onCartChange, onCartPending } from "@/lib/cart-client";

/** Header entry point to the basket, with the live item count. */
export default function CartLink() {
  const [count, setCount] = useState<number | null>(null);
  // Units sent to the cart and not answered yet: counted at once, so the
  // badge moves on the click rather than when the server replies.
  const [pending, setPending] = useState(0);

  useEffect(() => {
    let cancelled = false;
    cartApi
      .fetch()
      .then((payload) => {
        if (!cancelled) setCount(payload.cart.totals.itemCount);
      })
      .catch(() => {
        if (!cancelled) setCount((current) => current ?? 0);
      });
    const stopChange = onCartChange((payload) => setCount(payload.cart.totals.itemCount));
    const stopPending = onCartPending((delta) => setPending((current) => Math.max(0, current + delta)));
    return () => {
      cancelled = true;
      stopChange();
      stopPending();
    };
  }, []);

  const shown = (count ?? 0) + pending;

  // The count sits on the icon, outside the "Panier" label: on phones the
  // theme hides every <span> of the header icons, label included.
  return (
    <Link
      href="/panier/"
      className="main-bar__menu-icon flex ripple-effect cart-link"
      aria-label={shown ? `Panier, ${shown} article${shown > 1 ? "s" : ""}` : "Panier"}
    >
      <i className="gico-cart" aria-hidden="true" />
      <span>Panier</span>
      {shown ? (
        // Keyed by the count: a new number replays the little "bump".
        <strong key={shown} className="cart-link__count" aria-hidden="true">
          {shown > 99 ? "99+" : shown}
        </strong>
      ) : null}
    </Link>
  );
}
