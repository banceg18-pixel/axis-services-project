import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ButtonLink } from "@/components/ui/Button";
import { productsSection } from "@/data/site";
import { featuredProducts } from "@/data/products";

export function ProductsSection() {
  return (
    <section id="product" className="bg-paper pb-20 lg:pb-28">
      <div className="container-px">
        <SectionHeading
          eyebrow={productsSection.eyebrow}
          title={productsSection.title}
          subtitle={productsSection.subtitle}
        />

        <div className="mt-12">
          <ProductGrid products={featuredProducts} />
        </div>

        <Reveal delay={0.1}>
          <div className="mt-10 flex justify-center">
            <ButtonLink href={productsSection.cta.href} variant="dark" arrow>
              {productsSection.cta.label}
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
