import Image from "next/image";
import Link from "next/link";
import { Container, Button, cn } from "@/components/ui";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import CtaBand from "@/components/sections/CtaBand";
import type { Category, Product } from "@/lib/types";

const CHECK = "M20 6 9 17l-5-5";

// Landing page of one container family: photo banner, family switcher,
// the models in stock, then the range's technical sheet.
export default function CategoryPage({
  cat,
  categories,
  items,
}: {
  cat: Category;
  categories: Category[];
  items: Product[];
}) {
  const others = categories.filter((c) => c.slug !== cat.slug);
  return (
    <>
      {/* Photo banner */}
      <section className="ct-on-dark relative overflow-hidden bg-surface-brand text-on-brand">
        <Image src={cat.image} alt="" fill priority className="object-cover" sizes="100vw" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-r from-[#121212]/95 via-[#121212]/75 to-[#121212]/30" aria-hidden />
        <Container className="relative py-14 md:py-20">
          <h1 className="t-display-lg max-w-3xl text-white">{cat.title}</h1>
          <p className="t-lead mt-4 max-w-2xl text-white/85">{cat.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/contact" size="lg">Demander un devis</Button>
            <Button href="#modeles" variant="secondary" size="lg" onDark>
              Voir les {items.length} modèles
            </Button>
          </div>
        </Container>
      </section>

      {/* Family switcher */}
      <div className="sticky top-[72px] z-10 border-b border-line bg-surface-raised/95 backdrop-blur md:top-20">
        <Container>
          <nav className="-mb-px flex gap-6 overflow-x-auto" aria-label="Types de conteneurs">
            {categories.map((c) => {
              const on = c.slug === cat.slug;
              return (
                <Link
                  key={c.slug}
                  href={`/nos-conteneurs/${c.slug}`}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "t-label whitespace-nowrap border-b-2 py-4 transition-colors",
                    on ? "border-primary text-ink" : "border-transparent text-ink-muted hover:text-ink"
                  )}
                >
                  {c.title}
                </Link>
              );
            })}
          </nav>
        </Container>
      </div>

      {/* Models in stock */}
      <section id="modeles" className="scroll-mt-36 py-14 md:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="t-h2 text-ink">
                {items.length} modèle{items.length > 1 ? "s" : ""} disponible{items.length > 1 ? "s" : ""}
              </h2>
              <p className="t-body mt-2 text-ink-muted">
                Prix HT. Livraison par camion-grue partout en France métropolitaine, déchargement inclus.
              </p>
            </div>
            <Link href="/nos-types-de-conteneurs" className="t-label text-link hover:underline">
              Comparer les types →
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((p, i) => (
              <Reveal key={p.href} delay={(i % 4) * 70} className="h-full">
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Range sheet */}
      <section className="bg-surface-sunken py-14 md:py-20">
        <Container className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="t-h2 text-ink">La gamme en détail</h2>
            <p className="t-body-lg mt-4 text-ink-muted">{cat.intro}</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {cat.highlights.map((h) => (
                <li key={h} className="flex items-center gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden>
                      <path d={CHECK} />
                    </svg>
                  </span>
                  <span className="t-body font-medium text-ink">{h}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-md border border-line bg-surface-raised p-5 shadow-sm">
              <p className="t-label text-ink">Usages courants</p>
              <p className="t-body mt-1 text-ink-muted">{cat.uses.charAt(0).toUpperCase() + cat.uses.slice(1)}</p>
            </div>
          </div>
          <div className="overflow-hidden rounded-md border border-line bg-surface-raised shadow-sm">
            <div className="border-b border-line bg-surface-inverse px-5 py-4">
              <h3 className="t-h4 text-ink-inverse">Caractéristiques</h3>
            </div>
            <dl className="divide-y divide-line">
              {cat.specs.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-5 py-3.5">
                  <dt className="t-body-sm font-medium text-ink">{k}</dt>
                  <dd className="t-body-sm text-ink-muted">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      {/* Other families */}
      <section className="py-14 md:py-20">
        <Container>
          <h2 className="t-h2 text-ink">Les autres types de conteneurs</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {others.map((c) => (
              <Link
                key={c.slug}
                href={`/nos-conteneurs/${c.slug}`}
                className="group relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-md shadow-sm"
              >
                <Image src={c.image} alt="" fill className="object-cover transition-transform duration-300 group-hover:scale-105" sizes="(max-width:768px) 100vw, 33vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121212]/90 via-[#121212]/40 to-transparent" aria-hidden />
                <div className="relative p-5">
                  <h3 className="t-h3 text-white">{c.title}</h3>
                  <span className="t-label mt-1 inline-block text-accent">Voir les modèles →</span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        title="Besoin d'un conteneur ? Devis gratuit sous 24 h"
        text="Prix ferme, transport et mise au sol compris. Un projet hors catalogue ? On l'étudie aussi."
      />
    </>
  );
}
