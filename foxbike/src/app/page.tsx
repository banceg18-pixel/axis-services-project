import { Hero } from "@/components/sections/Hero";
import { StoresBanner } from "@/components/sections/StoresBanner";
import { BestSellers } from "@/components/sections/BestSellers";
import { ProductCarousel } from "@/components/sections/ProductCarousel";
import { EditorialCards } from "@/components/sections/EditorialCards";
import { BrandsSection } from "@/components/sections/BrandsSection";
import { SeoText } from "@/components/sections/SeoText";
import { getProductsByCategory, getBestOffers } from "@/data/products";

export default function Home() {
  const roadGravel = getProductsByCategory("road-gravel-bike");
  const bestOffers = getBestOffers();

  return (
    <>
      <Hero />
      <StoresBanner />
      <BestSellers />
      <ProductCarousel title="Road bikes and gravel bikes" products={roadGravel} />
      <ProductCarousel title="Our best offers" products={bestOffers} />
      <EditorialCards />
      <BrandsSection />
      <SeoText />
    </>
  );
}
