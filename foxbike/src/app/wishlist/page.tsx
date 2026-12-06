"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { ProductCard } from "@/components/ui/ProductCard";
import { useStore } from "@/lib/store-context";
import { products } from "@/data/products";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const items = products.filter((p) => wishlist.includes(p.id));

  return (
    <>
      <PageHeader title="Wishlist" subtitle={`${items.length} saved item${items.length === 1 ? "" : "s"}`} />
      <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-8">
        {items.length === 0 ? (
          <p className="text-sm text-navy-700/60">
            You haven&rsquo;t saved any bikes yet. Tap the heart icon on a product to add it here.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
