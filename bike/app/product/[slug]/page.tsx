import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/animations/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductActions } from "@/components/products/ProductActions";
import { Cta } from "@/components/sections/Cta";
import { getAllProductSlugs, getProduct } from "@/data/products";

export function generateStaticParams() {
  return getAllProductSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.shortDescription,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  return (
    <>
      <section className="bg-paper pt-28 lg:pt-36">
        <div className="container-px">
          <Reveal>
            <p className="eyebrow">Project Detail</p>
          </Reveal>

          <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
            {/* Gallery */}
            <Reveal>
              <ProductGallery images={product.gallery} name={product.name} />
            </Reveal>

            {/* Info */}
            <Reveal delay={0.1}>
              <div className="flex flex-col">
                <div className="flex items-center gap-3">
                  <h1 className="text-[clamp(1.8rem,4vw,2.6rem)] font-medium leading-tight text-ink">
                    {product.name}
                  </h1>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-muted shadow-sm">
                    {product.rating}
                  </span>
                </div>

                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
                  {product.shortDescription}
                </p>

                <ProductActions
                  product={{
                    slug: product.slug,
                    name: product.name,
                    image: product.image,
                    unitPrice: product.priceValue,
                  }}
                />

                <p className="mt-3 text-sm text-muted">
                  Prefer to ask first?{" "}
                  <a href="/contact" className="font-medium text-ink underline hover:text-accent-dark">
                    Book your cycle
                  </a>
                </p>

                <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-ink/10 pt-6">
                  <div>
                    <dt className="text-xs text-muted">Cycle type</dt>
                    <dd className="mt-1 font-heading text-lg font-medium text-ink">
                      {product.category}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Price</dt>
                    <dd className="mt-1 font-heading text-lg font-medium text-ink">
                      {product.price}
                    </dd>
                  </div>
                </dl>
              </div>
            </Reveal>
          </div>

          {/* Product content */}
          <div className="mt-16 max-w-3xl">
            <Reveal>
              <h2 className="text-2xl font-medium text-ink">Product Content</h2>
            </Reveal>
            <div className="mt-4 space-y-4">
              {product.content.map((para, i) => (
                <Reveal key={i} delay={i * 0.08}>
                  <p className="text-[15px] leading-relaxed text-muted">{para}</p>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Features */}
          <div className="mt-16">
            <Reveal>
              <h2 className="text-2xl font-medium text-ink">Features</h2>
            </Reveal>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {product.features.map((feature, i) => (
                <Reveal key={feature.title} delay={(i % 3) * 0.08}>
                  <div className="h-full rounded-card bg-white p-6 shadow-sm">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-ink">
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </div>
                    <h3 className="mt-4 text-lg font-medium text-ink">{feature.title}</h3>
                    {feature.description && (
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {feature.description}
                      </p>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="mt-12 pb-4">
            <ButtonLink href="/product" variant="dark">
              ← Back
            </ButtonLink>
          </div>
        </div>
      </section>

      <Cta />
    </>
  );
}
