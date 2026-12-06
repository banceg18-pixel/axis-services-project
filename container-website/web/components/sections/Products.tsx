import Link from "next/link";
import { Container } from "@/components/ui";
import Reveal from "@/components/Reveal";
import ProductCard from "@/components/ProductCard";
import type { HomeContent } from "@/lib/types";

export default function Products({ products }: { products: HomeContent["products"] }) {
  return (
    <section className="bg-surface-sunken py-14 md:py-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="t-h2 text-ink">{products.title}</h2>
            <p className="t-body-lg mt-2 text-ink-muted">{products.subtitle}</p>
          </div>
          <Link href="/nos-conteneurs" className="t-label text-link hover:underline">
            Voir tout le stock →
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.items.map((p, i) => (
            <Reveal key={p.href} delay={(i % 4) * 70} className="h-full">
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
