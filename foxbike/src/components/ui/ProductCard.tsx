"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import clsx from "clsx";
import type { Product } from "@/lib/types";
import { PriceTag } from "./PriceTag";
import { useStore } from "@/lib/store-context";

export function ProductCard({ product }: { product: Product }) {
  const { toggleWishlist, isWishlisted } = useStore();
  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(100 - (product.price / product.originalPrice) * 100)
      : null;
  const wishlisted = isWishlisted(product.id);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl bg-neutral-100 transition-shadow duration-300 hover:shadow-xl">
      <Link
        href={`/${product.category}/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-neutral-100"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-contain transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            In Stock
          </span>
        </div>
        {discount && (
          <span className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-brand-red text-xs font-bold text-white shadow">
            {discount}%
          </span>
        )}
      </Link>

      <div className="flex items-center justify-between px-4 pt-3">
        <label className="flex items-center gap-2 text-xs text-navy-700/70">
          <input type="checkbox" className="h-4 w-4 rounded border-neutral-300" />
          Compare
        </label>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className="text-navy-700/70 transition-colors hover:text-brand-red"
        >
          <Heart
            className={clsx("h-5 w-5", wishlisted && "fill-brand-red text-brand-red")}
          />
        </button>
      </div>

      <Link href={`/${product.category}/${product.slug}`} className="flex flex-1 flex-col px-4 pb-4 pt-2">
        <h3 className="text-sm font-bold text-navy-900">{product.name}</h3>
        <p className="text-xs text-navy-700/60">{product.color}</p>
        <div className="mt-2">
          <PriceTag price={product.price} originalPrice={product.originalPrice} />
        </div>
      </Link>
    </div>
  );
}
