import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Button } from "@/components/ui";
import CategoryPage from "@/components/CategoryPage";
import ProductCard from "@/components/ProductCard";
import ProductGallery from "@/components/ProductGallery";
import AddToCartButton from "@/components/AddToCartButton";
import Reveal from "@/components/Reveal";
import { CATALOG } from "@/lib/catalog";
import { CATEGORIES } from "@/lib/content";
import { getProduct, productsInCategory, toProduct } from "@/lib/products";
import type { ProductBlock } from "@/lib/types";

const categoryOf = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

export function generateStaticParams() {
  return [...CATALOG.map((p) => ({ slug: p.slug })), ...CATEGORIES.map((c) => ({ slug: c.slug }))];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (product) return { title: `${product.name} — Simon Transit` };
  const cat = categoryOf(slug);
  if (cat) return { title: `${cat.title} — Simon Transit`, description: cat.description };
  return { title: "Conteneur introuvable — Simon Transit" };
}

// Groups consecutive list items so the imported description renders as
// paragraphs, sub-headings and bullet lists.
function Description({ blocks }: { blocks: ProductBlock[] }) {
  const out: React.JSX.Element[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "li") {
      const items: string[] = [];
      while (i < blocks.length && blocks[i].type === "li") items.push(blocks[i++].text);
      i--;
      out.push(
        <ul key={i} className="t-body list-disc space-y-1.5 pl-5 text-ink-muted marker:text-primary">
          {items.map((t) => <li key={t}>{t}</li>)}
        </ul>
      );
    } else if (b.type === "h") {
      out.push(<h3 key={i} className="t-h4 pt-2 text-ink">{b.text}</h3>);
    } else {
      out.push(<p key={i} className="t-body text-ink-muted">{b.text}</p>);
    }
  }
  return <div className="space-y-3">{out}</div>;
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = getProduct(slug);

  if (detail) {
    const product = toProduct(detail);
    const cat = categoryOf(detail.category);
    const related = productsInCategory(detail.category)
      .filter((p) => p.slug !== detail.slug)
      .slice(0, 4)
      .map(toProduct);
    const onQuote = !product.price;

    return (
      <>
        <section className="pt-8 md:pt-10">
          <Container>
            <Link
              href={cat ? `/nos-conteneurs/${cat.slug}` : "/nos-conteneurs"}
              className="t-label inline-flex items-center gap-1 text-link hover:underline"
            >
              ← {cat ? cat.title : "Retour au stock"}
            </Link>

            <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
              <ProductGallery images={detail.images} alt={product.name} />

              <Reveal variant="right">
                <h1 className="t-h2 text-ink">{product.name}</h1>

                <div className="mt-5 flex flex-wrap items-end gap-3">
                  {onQuote ? (
                    <span className="font-display text-[36px] font-bold leading-none text-ink">Sur devis</span>
                  ) : (
                    <>
                      <span className="tnum font-display text-[40px] font-bold leading-none text-ink">
                        {product.price}
                      </span>
                      {product.regularPrice && (
                        <span className="tnum t-body-lg pb-1 text-ink-muted line-through">{product.regularPrice}</span>
                      )}
                      <span className="t-caption pb-1 text-ink-muted">HT</span>
                    </>
                  )}
                </div>

                {detail.states.length > 0 && (
                  <div className="mt-5">
                    <p className="t-label text-ink">État disponible</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {detail.states.map((s) => (
                        <span key={s} className="t-body-sm rounded-sm border border-line bg-surface-raised px-3 py-1 text-ink">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-3">
                  {!onQuote && <AddToCartButton product={product} size="lg" />}
                  <Button href="/contact" variant={onQuote ? "primary" : "secondary"} size="lg">
                    Demander un devis
                  </Button>
                </div>

                {detail.features.length > 0 && (
                  <div className="mt-8 rounded-md border border-line bg-surface-raised p-5 shadow-sm md:p-6">
                    <h2 className="t-h4 text-ink">Caractéristiques</h2>
                    <ul className="t-body-sm mt-3 space-y-2 text-ink-muted">
                      {detail.features.map((f) => (
                        <li key={f} className="flex gap-2">
                          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                          {f}
                        </li>
                      ))}
                    </ul>
                    {detail.specs.length > 0 && (
                      <dl className="mt-4 divide-y divide-line border-t border-line">
                        {detail.specs.map((s) => (
                          <div key={s.label} className="flex items-center justify-between gap-4 py-2.5">
                            <dt className="t-body-sm text-ink-muted">{s.label}</dt>
                            <dd className="t-data text-right text-ink">{s.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>
                )}
              </Reveal>
            </div>

            {detail.body.length > 0 && (
              <div className="mt-14 max-w-3xl">
                <h2 className="t-h3 text-ink">Description</h2>
                <div className="mt-4">
                  <Description blocks={detail.body} />
                </div>
              </div>
            )}
          </Container>
        </section>

        {related.length > 0 && (
          <section className="mt-14 bg-surface-sunken py-14 md:mt-20 md:py-20">
            <Container>
              <h2 className="t-h2 text-ink">Produits similaires</h2>
              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {related.map((p, i) => (
                  <Reveal key={p.href} delay={(i % 4) * 70} className="h-full">
                    <ProductCard product={p} />
                  </Reveal>
                ))}
              </div>
            </Container>
          </section>
        )}
      </>
    );
  }

  const cat = categoryOf(slug);
  if (cat) {
    return <CategoryPage cat={cat} categories={CATEGORIES} items={productsInCategory(cat.slug).map(toProduct)} />;
  }

  notFound();
}
