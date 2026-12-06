import { notFound } from "next/navigation";
import { products, getProductBySlug, getProductsByCategory } from "@/data/products";
import { ProductDetail } from "@/components/sections/ProductDetail";
import { ProductCarousel } from "@/components/sections/ProductCarousel";

export function generateStaticParams() {
  return products.map((p) => ({ category: p.category, slug: p.slug }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const product = getProductBySlug(slug);
  if (!product || product.category !== category) notFound();

  const related = getProductsByCategory(product.category).filter((p) => p.id !== product.id);

  return (
    <>
      <ProductDetail product={product} />
      {related.length > 0 && (
        <ProductCarousel title="You might also like" products={related} />
      )}
    </>
  );
}
