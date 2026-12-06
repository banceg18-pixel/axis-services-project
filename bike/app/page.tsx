import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Benefit } from "@/components/sections/Benefit";
import { Ride } from "@/components/sections/Ride";
import { ProductsSection } from "@/components/sections/ProductsSection";
import { Upgrade } from "@/components/sections/Upgrade";
import { Testimonial } from "@/components/sections/Testimonial";
import { Faq } from "@/components/sections/Faq";
import { Cta } from "@/components/sections/Cta";

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Benefit />
      <Ride />
      <ProductsSection />
      <Upgrade />
      <Testimonial />
      <Faq />
      <Cta />
    </>
  );
}
