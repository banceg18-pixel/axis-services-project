import type { Metadata } from "next";
import Link from "next/link";
import { Container, Button } from "@/components/ui";
import PageHeader from "@/components/site/PageHeader";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { CATEGORIES } from "@/lib/content";
import { productsInCategory, toProduct } from "@/lib/products";

export const metadata: Metadata = {
  title: "Boutique — Simon Transit",
  description:
    "Catalogue Simon Transit : conteneurs maritimes de stockage standard, frigorifiques, spécifiques et aménagés, neufs, d'occasion ou à la location.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        title="Notre catalogue en stock"
        subtitle="Un vrai stock disponible immédiatement : conteneurs standards, frigorifiques, spécifiques et aménagés, livrés et posés partout en France."
        breadcrumb={[
          { label: "Accueil", href: "/" },
          { label: "Boutique", href: "/nos-conteneurs" },
        ]}
      />

      <section className="py-14 md:py-20">
        <Container>
          <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Catégories">
            {CATEGORIES.map((cat) => (
              <a key={cat.slug} href={`#${cat.slug}`} className="t-label text-ink-muted transition-colors hover:text-link">
                {cat.title}
              </a>
            ))}
          </nav>

          {CATEGORIES.map((cat) => {
            const items = productsInCategory(cat.slug).map(toProduct);
            if (items.length === 0) return null;
            return (
              <div key={cat.slug} id={cat.slug} className="mt-14 scroll-mt-28">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="max-w-2xl">
                    <h2 className="t-h2 text-ink">{cat.title}</h2>
                    <p className="t-body mt-2 text-ink-muted">{cat.description}</p>
                  </div>
                  <Link href={`/nos-conteneurs/${cat.slug}`} className="t-label text-link hover:underline">
                    Voir la catégorie →
                  </Link>
                </div>
                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {items.map((p, i) => (
                    <Reveal key={p.href} delay={(i % 4) * 70} className="h-full">
                      <ProductCard product={p} />
                    </Reveal>
                  ))}
                </div>
              </div>
            );
          })}
        </Container>
      </section>

      <section className="pb-14 md:pb-20">
        <Container>
          <div className="ct-on-dark relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-md bg-surface-brand p-8 text-on-brand md:flex-row md:items-center md:p-10">
            <div className="ct-corrugated pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden />
            <div className="relative">
              <h2 className="t-h2 text-on-brand">Besoin d'un conteneur ? Devis gratuit sous 24 h</h2>
              <p className="t-body-lg mt-2 max-w-xl text-white/85">
                Un projet hors catalogue, un aménagement, une location : dites-nous ce qu'il vous faut.
              </p>
            </div>
            <Button href="/contact" size="lg" className="relative shrink-0">
              Demander un devis
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
