import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGrid } from "@/components/products/ProductGrid";
import { Cta } from "@/components/sections/Cta";
import { products } from "@/data/products";
import { productPage } from "@/data/site";

export const metadata: Metadata = {
  title: "Product",
  description: "Browse the full FoxBike range of premium cycles.",
};

export default function ProductListingPage() {
  return (
    <>
      <PageHero
        eyebrow={productPage.hero.eyebrow}
        title={productPage.hero.title}
        subtitle={productPage.hero.subtitle}
      />

      <section className="bg-paper py-16 lg:py-20">
        <div className="container-px">
          <SectionHeading
            eyebrow={productPage.ride.eyebrow}
            title={productPage.ride.title}
            subtitle={productPage.ride.subtitle}
            className="mb-12"
          />
          <ProductGrid products={products} />
        </div>
      </section>

      <Cta />
    </>
  );
}
