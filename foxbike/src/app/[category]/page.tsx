import { notFound } from "next/navigation";
import { navigation } from "@/data/navigation";
import { getProductsByCategory } from "@/data/products";
import { CategoryHero } from "@/components/sections/CategoryHero";
import { CategoryListing } from "@/components/sections/CategoryListing";

export function generateStaticParams() {
  return navigation.map((cat) => ({ category: cat.slug }));
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categorySlug } = await params;
  const category = navigation.find((c) => c.slug === categorySlug);
  if (!category) notFound();

  const products = getProductsByCategory(category.slug);

  return (
    <>
      <CategoryHero category={category} />
      <CategoryListing category={category} products={products} />
    </>
  );
}
