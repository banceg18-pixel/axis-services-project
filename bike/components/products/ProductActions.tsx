"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart, type CartItem } from "@/components/cart/CartProvider";

/** Quantity stepper + Add to cart + Buy now, for the product detail page. */
export function ProductActions({ product }: { product: Omit<CartItem, "qty"> }) {
  const { add } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const dec = () => setQty((q) => Math.max(1, q - 1));
  const inc = () => setQty((q) => Math.min(99, q + 1));

  const addToCart = () => {
    add(product, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  const buyNow = () => {
    add(product, qty);
    router.push("/checkout");
  };

  return (
    <div className="mt-6 flex flex-col gap-3" data-testid="product-actions">
      <div className="flex items-center gap-4">
        <div className="flex items-center rounded-btn border border-ink/15">
          <button
            type="button"
            onClick={dec}
            aria-label="Decrease quantity"
            className="flex h-10 w-10 items-center justify-center text-lg text-ink hover:text-accent-dark"
          >
            −
          </button>
          <span className="w-8 text-center font-heading font-medium" data-testid="qty">
            {qty}
          </span>
          <button
            type="button"
            onClick={inc}
            aria-label="Increase quantity"
            className="flex h-10 w-10 items-center justify-center text-lg text-ink hover:text-accent-dark"
          >
            +
          </button>
        </div>

        <button
          type="button"
          onClick={addToCart}
          className="btn-dark flex-1"
          data-testid="add-to-cart"
          data-slug={product.slug}
          aria-live="polite"
        >
          {added ? "Added ✓" : "Add to cart"}
        </button>
      </div>

      <button type="button" onClick={buyNow} className="btn-accent" data-testid="buy-now">
        Buy now
      </button>
    </div>
  );
}
