"use client";

import { useState } from "react";
import Link from "next/link";
import { cartApi } from "@/lib/cart-client";

export default function AddToCartForm({
  productPath,
  minimalQuantity,
  maxQuantity,
  disabled,
}: {
  /** The article's own route — the cart's identity key. */
  productPath: string;
  minimalQuantity: number;
  maxQuantity: number;
  disabled?: boolean;
}) {
  const [quantity, setQuantity] = useState(Math.max(1, minimalQuantity));
  const [status, setStatus] = useState<"idle" | "added" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const cap = maxQuantity > 0 ? maxQuantity : 99;

  // Confirmed at once, like the header's counter (cart-client counts the
  // units before the server answers); replaced by the error if it refuses.
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("added");
    setMessage("Produit ajouté à votre panier.");
    try {
      await cartApi.add(productPath, quantity);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Une erreur est survenue.");
    }
  }

  return (
    <form className="product-buy" onSubmit={submit}>
      <div className="shop-quantity">
        <button
          type="button"
          aria-label="Diminuer la quantité"
          onClick={() => setQuantity((q) => Math.max(minimalQuantity || 1, q - 1))}
        >
          −
        </button>
        <input
          type="number"
          name="quantity"
          min={minimalQuantity || 1}
          max={cap}
          value={quantity}
          aria-label="Quantité"
          onChange={(event) => {
            const next = Number(event.target.value);
            setQuantity(
              Number.isFinite(next)
                ? Math.min(cap, Math.max(minimalQuantity || 1, Math.trunc(next)))
                : minimalQuantity || 1
            );
          }}
        />
        <button
          type="button"
          aria-label="Augmenter la quantité"
          onClick={() => setQuantity((q) => Math.min(cap, q + 1))}
        >
          +
        </button>
      </div>

      {/* Phones show the cart icon only; the label stays for screen readers. */}
      <button className="shop-button" type="submit" disabled={disabled}>
        <svg className="product-buy__icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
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
        <span className="product-buy__label">
          Ajouter au panier
        </span>
      </button>

      {message ? (
        <p className="shop-feedback" data-tone={status === "error" ? "error" : "success"}>
          {message}{" "}
          {status === "added" ? <Link href="/panier/">Voir mon panier</Link> : null}
        </p>
      ) : null}
    </form>
  );
}
