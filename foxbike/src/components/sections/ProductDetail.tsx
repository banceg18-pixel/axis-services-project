"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Home, Share2, Check, Heart } from "lucide-react";
import clsx from "clsx";
import type { Product } from "@/lib/types";
import { PriceTag } from "@/components/ui/PriceTag";
import { useStore } from "@/lib/store-context";

export function ProductDetail({ product }: { product: Product }) {
  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const [activeImage, setActiveImage] = useState(gallery[0]);
  const [size, setSize] = useState<string | null>(null);
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product.id);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-8">
      <nav className="mb-6 flex items-center gap-2 text-sm text-navy-700/60">
        <Link href="/" aria-label="Home">
          <Home className="h-4 w-4" />
        </Link>
        <span>/</span>
        <Link href={`/${product.category}`} className="hover:underline">
          {product.categoryLabel}
        </Link>
        <span>/</span>
        <span className="text-navy-900">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_420px]">
        <div>
          <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-100">
            <Image
              src={activeImage}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-contain"
              priority
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-3">
              {gallery.map((img) => (
                <button
                  key={img}
                  onClick={() => setActiveImage(img)}
                  className={clsx(
                    "relative h-20 w-24 overflow-hidden rounded-lg border-2 bg-neutral-100",
                    activeImage === img ? "border-navy-900" : "border-transparent"
                  )}
                >
                  <Image src={img} alt="" fill className="object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
            {product.brand}
          </p>
          <div className="flex items-start justify-between gap-4">
            <h1 className="mt-1 text-3xl font-black text-navy-900 sm:text-4xl">{product.name}</h1>
            <button
              type="button"
              aria-label="Share"
              className="mt-2 shrink-0 text-navy-700/60 hover:text-navy-900"
            >
              <Share2 className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-1 text-sm text-navy-700/50">Item no. {product.itemNo}</p>

          <div className="mt-4">
            <PriceTag price={product.price} originalPrice={product.originalPrice} size="lg" />
          </div>
          <p className="mt-2 text-xs text-navy-700/60">
            Leasing from €{Math.round(product.price / 54)}{" "}
            <sup>[2]</sup> · Financing from 0.00% <sup>[1]</sup>
          </p>

          <div className="mt-6">
            <p className="mb-2 text-sm font-semibold text-navy-900">Variant: {product.color}</p>
          </div>

          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold text-navy-900">Size</p>
              <button type="button" className="text-xs font-semibold text-brand-red hover:underline">
                Size guide
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={clsx(
                    "rounded-lg border px-3 py-3 text-center text-sm transition-colors",
                    size === s
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-neutral-200 text-navy-900 hover:border-navy-400"
                  )}
                >
                  <span className="block font-semibold">{s}</span>
                  <span
                    className={clsx(
                      "mt-0.5 flex items-center justify-center gap-0.5 text-[10px]",
                      size === s ? "text-white/80" : "text-emerald-600"
                    )}
                  >
                    <Check className="h-3 w-3" /> In Stock
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              disabled={!size}
              onClick={() => size && addToCart(product, size)}
              className="flex-1 rounded-full bg-brand-green px-6 py-4 text-base font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {size ? "Add to cart" : "Select a size"}
            </button>
            <button
              type="button"
              aria-label="Toggle wishlist"
              onClick={() => toggleWishlist(product.id)}
              className={clsx(
                "flex h-14 w-14 shrink-0 items-center justify-center rounded-full border transition-colors",
                wishlisted ? "border-brand-red text-brand-red" : "border-neutral-200 text-navy-700"
              )}
            >
              <Heart className={clsx("h-5 w-5", wishlisted && "fill-brand-red")} />
            </button>
          </div>

          <p className="mt-3 flex items-center gap-2 text-sm text-navy-700/70">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            In Stock <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs">Delivery by 3-5 days</span>
          </p>

          <div className="mt-10 border-t border-neutral-200 pt-6">
            <h2 className="mb-2 text-lg font-bold text-navy-900">Description</h2>
            <p className="text-sm leading-relaxed text-navy-700/80">{product.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
