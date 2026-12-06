import Link from "next/link";
import Image from "next/image";
import { SectionHeader } from "./SectionHeader";
import { Reveal } from "@/components/animations/Reveal";
import { ArrowUpRight } from "@/components/ui/icons";
import type { NewsPost } from "@/lib/types";
import { NEWS } from "@/data/news";

function MiniCard({ post }: { post: NewsPost }) {
  return (
    <Link
      href={`/actualites/${post.slug}`}
      className="group flex gap-5 border border-ice-2 bg-white p-4 transition-colors hover:border-navy/20"
    >
      <div className="relative h-24 w-24 shrink-0 overflow-hidden">
        <Image
          src={post.image}
          alt={post.title}
          fill
          sizes="96px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-col">
        <div className="flex items-center gap-2 text-xs text-navy/50">
          <span className="bg-ice-2 px-2 py-0.5 text-navy">{post.category}</span>
          <span>{post.date}</span>
        </div>
        <h3 className="mt-2 line-clamp-2 text-[16px] font-medium leading-snug text-navy">
          {post.title}
        </h3>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-blue-brand">
          Lire l'article <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}

export function NewsTeaser() {
  const [featured, ...rest] = NEWS;
  const side = rest.slice(0, 2);
  return (
    <section className="bg-white">
      <div className="container-x py-20 md:py-28">
        <SectionHeader
          eyebrow="Actualités"
          title="Conseils & actualités du financement"
          subtitle="Nos articles clarifient les grandes questions du crédit immobilier pour vous aider à décider en confiance."
          ctaLabel="Voir toutes les actualités"
          ctaHref="/actualites"
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <Link
              href={`/actualites/${featured.slug}`}
              className="group flex h-full flex-col overflow-hidden border border-ice-2 bg-white transition-colors hover:border-navy/20"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={featured.image}
                  alt={featured.title}
                  fill
                  sizes="(max-width:1024px) 100vw, 58vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-7">
                <div className="flex items-center gap-3 text-xs font-medium">
                  <span className="bg-ice-2 px-2.5 py-1 text-navy">{featured.category}</span>
                  <span className="text-navy/50">{featured.date}</span>
                </div>
                <h3 className="mt-4 text-[24px] font-medium leading-snug text-navy">
                  {featured.title}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-navy/70">
                  {featured.excerpt}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-[15px] font-medium text-blue-brand">
                  Lire l'article
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={0.1}>
            <div className="flex h-full flex-col gap-6">
              {side.map((p) => (
                <MiniCard key={p.slug} post={p} />
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
