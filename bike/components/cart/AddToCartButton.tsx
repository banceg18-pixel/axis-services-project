"use client";

import { useState } from "react";
import { useCart, type CartItem } from "@/components/cart/CartProvider";
import { cn } from "@/lib/utils";

/** Compact "Add to cart" button with brief confirmation feedback. */
export function AddToCartButton({
  product,
  className,
  variant = "dark",
}: {
  product: Omit<CartItem, "qty">;
  className?: string;
  variant?: "accent" | "dark" | "light";
}) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  const base =
    variant === "accent" ? "btn-accent" : variant === "light" ? "btn-light" : "btn-dark";

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        add(product);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1500);
      }}
      className={cn(base, "w-full", className)}
      data-testid="add-to-cart"
      data-slug={product.slug}
      aria-live="polite"
    >
      {added ? "Added ✓" : "Add to cart"}
    </button>
  );
}
