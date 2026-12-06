"use client";

import { useCart } from "@/lib/cart";
import { cn } from "@/components/ui";
import type { Product } from "@/lib/types";

const slugOf = (href: string) => href.split("/").filter(Boolean).pop() ?? "";

// "Ajouter au panier" until the product is in the cart, then a − qty +
// stepper; going below 1 removes it and brings the button back.
export default function AddToCartButton({
  product,
  size = "md",
  block = false,
  label = "Ajouter au panier",
}: {
  product: Product;
  size?: "sm" | "md" | "lg";
  block?: boolean;
  label?: string;
}) {
  const { items, add, setQty } = useCart();
  const slug = slugOf(product.href);
  const inCart = items.find((i) => i.slug === slug);

  const height = size === "sm" ? "h-9" : size === "lg" ? "h-12" : "h-10";
  const text = size === "sm" ? "text-[15px]" : size === "lg" ? "text-[19px]" : "text-[17px]";

  if (inCart) {
    const step = cn(
      "grid aspect-square h-full place-items-center text-[20px] leading-none text-primary transition-colors hover:bg-primary-soft",
      "focus-visible:outline-none focus-visible:bg-primary-soft"
    );
    return (
      <div
        className={cn(
          "inline-flex items-stretch overflow-hidden rounded-sm border-2 border-primary bg-surface-raised",
          height,
          block ? "w-full" : "min-w-[150px]"
        )}
        role="group"
        aria-label={`Quantité de ${product.name} dans le panier`}
      >
        <button type="button" className={step} onClick={() => setQty(slug, inCart.qty - 1)} aria-label="Retirer un">
          −
        </button>
        <span className={cn("tnum flex flex-1 items-center justify-center gap-1.5 font-display font-semibold text-ink", text)} aria-live="polite">
          {inCart.qty}
          <span className="t-caption font-sans font-medium text-ink-muted">dans le panier</span>
        </span>
        <button type="button" className={step} onClick={() => setQty(slug, inCart.qty + 1)} aria-label="Ajouter un">
          +
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        add({
          slug,
          name: product.name,
          price: product.price,
          image: product.image,
          href: product.href,
        })
      }
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-sm border-2 border-transparent bg-primary px-4 font-display font-semibold uppercase leading-none tracking-[0.05em] text-on-primary transition-colors duration-150 hover:bg-primary-hover",
        height,
        text,
        block && "w-full"
      )}
    >
      {label}
    </button>
  );
}
