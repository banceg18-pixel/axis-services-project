import { Hero } from "@/components/sections/Hero";
import { Products } from "@/components/sections/Products";
import { Stats } from "@/components/sections/Stats";
import { Steps } from "@/components/sections/Steps";
import { Simulator } from "@/components/sections/Simulator";
import { Features } from "@/components/sections/Features";
import { Testimonials } from "@/components/sections/Testimonials";
import { Faq } from "@/components/sections/Faq";
import { BlogTeaser } from "@/components/sections/BlogTeaser";
import { CtaBand } from "@/components/sections/CtaBand";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Products />
      <Stats className="bg-mint py-16 md:py-20" />
      <Steps bg="white" />
      <Simulator id="simulateur" />
      <Features />
      <Testimonials />
      <Faq limit={5} />
      <BlogTeaser />
      <CtaBand />
    </>
  );
}
