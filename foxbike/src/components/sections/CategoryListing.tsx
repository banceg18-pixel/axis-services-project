"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BikeIcon } from "@/components/ui/BikeIcon";
import { ProductCard } from "@/components/ui/ProductCard";
import type { NavCategory, Product } from "@/lib/types";

export function CategoryListing({
  category,
  products,
}: {
  category: NavCategory;
  products: Product[];
}) {
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [brandFilter, setBrandFilter] = useState<string[]>([]);

  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand))].sort(),
    [products]
  );

  const filtered = products.filter((p) => {
    if (onlyAvailable && !p.inStock) return false;
    if (brandFilter.length > 0 && !brandFilter.includes(p.brand)) return false;
    return true;
  });

  const toggleBrand = (brand: string) => {
    setBrandFilter((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-8">
      {category.subcategories.length > 0 && (
        <div className="mb-12 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
          {category.subcategories.map((sub) => (
            <Link
              key={sub.slug}
              href={`/${category.slug}?type=${sub.slug}`}
              className="flex flex-col items-center gap-3 rounded-2xl bg-neutral-100 p-5 text-center transition-transform hover:-translate-y-1"
            >
              <BikeIcon className="h-12 w-12 text-navy-900" />
              <span className="text-sm font-semibold text-navy-900">{sub.label}</span>
            </Link>
          ))}
        </div>
      )}

      <div className="mb-6 flex items-center gap-4 text-sm text-navy-700/70">
        <span>
          <strong className="text-navy-900">{brands.length}</strong> Brands
        </span>
        <span>
          <strong className="text-navy-900">{products.length}</strong> Bikes
        </span>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-8">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-wide text-navy-900">
              Available
            </p>
            <label className="flex items-center gap-2 text-sm text-navy-700">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300"
              />
              Show only available products
            </label>
          </div>

          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-wide text-navy-900">Brand</p>
            <ul className="space-y-2">
              {brands.map((brand) => (
                <li key={brand}>
                  <label className="flex items-center gap-2 text-sm text-navy-700">
                    <input
                      type="checkbox"
                      checked={brandFilter.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      className="h-4 w-4 rounded border-neutral-300"
                    />
                    {brand}
                  </label>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div>
          {filtered.length === 0 ? (
            <p className="text-sm text-navy-700/60">No bikes match these filters.</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
