"use client";

import { useState } from "react";
import Link from "next/link";
import { formatNumber, formatPrice } from "@/lib/format";

/** The few fields a card needs, so the page doesn't ship whole products to the browser. */
export interface PopularProduct {
  id: number;
  path: string;
  name: string;
  image: { src: string; webp: string | null; alt: string } | null;
  specs: [label: string, value: string][];
  price: number | null;
  quantity: number;
}

type Metal = "or" | "argent";

const FILTERS: { id: Metal; label: string }[] = [
  { id: "or", label: "Or" },
  { id: "argent", label: "Argent" },
];

/**
 * "Produits populaires" of the buy page: an Or / Argent switch above the
 * grid, gold first. A metal with no product gets no button.
 */
export default function PopularProducts({
  gold,
  silver,
}: {
  gold: PopularProduct[];
  silver: PopularProduct[];
}) {
  const lists: Record<Metal, PopularProduct[]> = { or: gold, argent: silver };
  const filters = FILTERS.filter((filter) => lists[filter.id].length > 0);
  const [metal, setMetal] = useState<Metal>(filters[0]?.id ?? "or");

  return (
    <>
      {filters.length > 1 ? (
        <div className="buy-popular__filters" role="group" aria-label="Filtrer par métal">
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className="buy-popular__filter"
              aria-pressed={metal === filter.id}
              onClick={() => setMetal(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      ) : null}
      <ul className="buy-popular__grid">
        {lists[metal].map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
    </>
  );
}

function ProductCard({ product }: { product: PopularProduct }) {
  const inStock = product.quantity > 0;
  return (
    <li className="buy-card">
      <Link href={product.path} className="buy-card__link">
        <div className="buy-card__media">
          {product.image ? (
            <picture>
              {product.image.webp ? <source srcSet={product.image.webp} type="image/webp" /> : null}
              <img
                src={product.image.src}
                alt={product.image.alt}
                loading="lazy"
                width={250}
                height={250}
              />
            </picture>
          ) : null}
        </div>
        <div className="buy-card__body">
          {/* The full name, on as many lines as it needs. */}
          <h3 className="buy-card__name">{product.name}</h3>
          {product.specs.length > 0 ? (
            <dl className="buy-card__specs">
              {product.specs.map(([label, value]) => (
                <div key={label} className="buy-card__spec">
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <div className="buy-card__footer">
            <span className="buy-card__price">{formatPrice(product.price)}</span>
            <span className="buy-card__stock" data-tone={inStock ? "in" : "out"}>
              <svg className="buy-card__stock-badge" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <circle cx="8" cy="8" r="8" fill="currentColor" />
                {inStock ? (
                  <path d="M4.5 8.3l2.3 2.3 4.7-5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                ) : (
                  <path d="M8 4.5V8l2.3 1.6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                )}
              </svg>
              {inStock ? `${formatNumber(product.quantity)} en stock` : "Sur commande"}
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
