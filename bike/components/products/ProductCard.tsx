import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/products";
import { AddToCartButton } from "@/components/cart/AddToCartButton";

/**
 * Product card used in the home featured strip and the /product grid.
 * The image/info links to the detail route; an Add-to-cart button sits
 * alongside it (sibling, not nested — valid markup).
 */
export function ProductCard({ product }: { product: Product }) {
  return (
    <article
      className="group flex h-full flex-col overflow-hidden rounded-card bg-white p-3 shadow-sm transition-shadow duration-300 hover:shadow-md"
      data-testid="product-card"
      data-slug={product.slug}
    >
      <Link href={`/product/${product.slug}`} className="flex flex-1 flex-col">
        <div className="relative h-64 overflow-hidden rounded-xl bg-paper">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-framer group-hover:scale-105"
          />
        </div>

        <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="block text-xs text-muted">Price</span>
              <span className="font-heading text-lg font-medium text-ink">
                {product.price}
              </span>
            </div>
            <span className="rounded-full bg-paper px-3 py-1 text-xs font-medium text-muted">
              {product.rating}
            </span>
          </div>

          <h3 className="mt-3 text-lg font-medium text-ink">{product.name}</h3>
          <p className="mt-0.5 text-sm text-muted">{product.category}</p>
        </div>
      </Link>

      <div className="px-2 pb-1 pt-3">
        <AddToCartButton
          product={{
            slug: product.slug,
            name: product.name,
            image: product.image,
            unitPrice: product.priceValue,
          }}
        />
      </div>
    </article>
  );
}
