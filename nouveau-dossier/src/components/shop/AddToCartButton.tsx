"use client";

import { useEffect, useRef, useState } from "react";
import { cartApi } from "@/lib/cart-client";

type State = "idle" | "added" | "error";

/**
 * The cart button of a product tile: one click adds one unit. The tick shows
 * at once, like the header's counter (cart-client counts the unit before the
 * server answers); it turns red if the shop refuses the line.
 */
export default function AddToCartButton({
  productPath,
  productName,
  disabled,
}: {
  productPath: string;
  productName: string;
  disabled?: boolean;
}) {
  const [state, setState] = useState<State>("idle");
  const reset = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(reset.current), []);

  async function add() {
    window.clearTimeout(reset.current);
    setState("added");
    try {
      await cartApi.add(productPath, 1);
    } catch {
      setState("error");
    }
    window.clearTimeout(reset.current);
    reset.current = window.setTimeout(() => setState("idle"), 2200);
  }

  const label = disabled
    ? `${productName} : indisponible à la commande`
    : state === "added"
      ? `${productName} ajouté au panier`
      : state === "error"
        ? "L'ajout au panier a échoué, réessayez"
        : `Ajouter ${productName} au panier`;

  return (
    <button
      type="button"
      className="product-tile__cart"
      data-state={state}
      onClick={add}
      disabled={disabled}
      aria-label={label}
      title={label}
    >
      {state === "added" ? (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="9.5" cy="19.5" r="1.4" fill="currentColor" />
          <circle cx="17" cy="19.5" r="1.4" fill="currentColor" />
        </svg>
      )}
      <span className="shop-sr-only" aria-live="polite">
        {state === "added" ? "Ajouté au panier" : state === "error" ? "L'ajout au panier a échoué" : ""}
      </span>
    </button>
  );
}
