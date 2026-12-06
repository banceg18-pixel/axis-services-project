import { Reveal } from "@/components/animations/Reveal";
import { ProductCard } from "@/components/products/ProductCard";
import type { Product } from "@/data/products";

/** Responsive grid of product cards with a staggered reveal. */
export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product, i) => (
        <Reveal key={product.slug} delay={(i % 3) * 0.1}>
          <ProductCard product={product} />
        </Reveal>
      ))}
    </div>
  );
}
