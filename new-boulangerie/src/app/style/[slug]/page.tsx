import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ShopHero from "@/sections/shop/ShopHero";
import { categories, categoryBySlug } from "@/data/categories";
import { productsInCategory } from "@/data/products";

export const dynamicParams = false;
export const generateStaticParams = () => categories.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = categoryBySlug((await params).slug);
  return c ? { title: c.title, openGraph: { title: c.title } } : {};
}

export default async function StylePage({ params }: { params: Promise<{ slug: string }> }) {
  const c = categoryBySlug((await params).slug);
  if (!c) notFound();
  return (
    <main>
      <ShopHero active={c.slug} products={productsInCategory(c.slug)} />
    </main>
  );
}
