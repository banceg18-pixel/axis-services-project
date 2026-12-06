import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui";
import Reveal from "@/components/Reveal";
import type { Category } from "@/lib/types";

export default function Categories({ categories }: { categories: Category[] }) {
  return (
    <section className="py-14 md:py-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="t-h2 text-ink">Nos types de conteneurs</h2>
            <p className="t-body-lg mt-2 text-ink-muted">
              Standard, frigorifique, spécifique ou aménagé : quatre familles pour couvrir tous les usages.
            </p>
          </div>
          <Link href="/nos-types-de-conteneurs" className="t-label text-link hover:underline">
            Comparer les types →
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={i * 80} className="h-full">
              <Link
                href={`/nos-conteneurs/${c.slug}`}
                className="group relative flex h-full min-h-[360px] flex-col justify-end overflow-hidden rounded-md shadow-sm transition-shadow hover:shadow-lg"
              >
                <Image
                  src={c.image}
                  alt=""
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121212]/95 via-[#121212]/55 to-[#121212]/5" aria-hidden />
                <div className="relative p-6">
                  <span className="t-code text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="t-h3 mt-1 text-white">{c.title}</h3>
                  <p className="t-body-sm mt-2 line-clamp-3 text-white/75">{c.description}</p>
                  <span className="t-label mt-4 inline-flex items-center gap-1 text-white transition-colors group-hover:text-accent">
                    Voir les modèles →
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
