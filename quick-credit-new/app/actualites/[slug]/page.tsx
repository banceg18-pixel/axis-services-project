import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NEWS, getNews, relatedNews } from "@/data/news";
import { NewsCard } from "@/components/cards/NewsCard";
import { Newsletter } from "@/components/sections/Newsletter";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/animations/Reveal";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
import { ArrowRight } from "@/components/ui/icons";

export function generateStaticParams() {
  return NEWS.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getNews(slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}

export default async function NewsDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getNews(slug);
  if (!post) notFound();
  const related = relatedNews(slug, 3);

  return (
    <>
      <article className="bg-white">
        <div className="container-x pt-10 md:pt-14">
          <Link
            href="/actualites"
            className="inline-flex items-center gap-2 text-sm font-medium text-navy/60 transition-colors hover:text-navy"
          >
            <ArrowRight className="h-4 w-4 rotate-180" />
            Toutes les actualités
          </Link>

          <Reveal>
            <div className="mx-auto mt-8 max-w-3xl">
              <h1 className="h-display text-[32px] md:text-[46px]">{post.title}</h1>
              <p className="mt-5 text-[18px] leading-relaxed text-navy/70">{post.excerpt}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-navy/60">
                <span className="font-medium text-navy">{post.author}</span>
                <span className="h-1 w-1 rounded-full bg-navy/30" />
                <span>{post.date}</span>
                <span className="bg-ice-2 px-2.5 py-1 text-navy">{post.category}</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mx-auto mt-10 max-w-4xl">
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width:1024px) 100vw, 56rem"
                  className="object-cover"
                  priority
                />
              </div>
            </div>
          </Reveal>

          <div className="mx-auto mt-12 max-w-3xl pb-16">
            {post.body.map((block, i) => {
              if (block.type === "h")
                return (
                  <h2 key={i} className="mt-10 text-[24px] font-medium text-navy">
                    {block.text}
                  </h2>
                );
              if (block.type === "quote")
                return (
                  <blockquote
                    key={i}
                    className="my-8 border-l-2 border-blue-brand pl-6 text-[20px] leading-relaxed text-navy"
                  >
                    {block.text}
                  </blockquote>
                );
              if (block.type === "list")
                return (
                  <ul key={i} className="my-6 space-y-2.5">
                    {block.items.map((it, j) => (
                      <li key={j} className="flex gap-3 text-[16px] leading-relaxed text-navy/75">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-brand" />
                        {it}
                      </li>
                    ))}
                  </ul>
                );
              return (
                <p key={i} className="mt-5 text-[16px] leading-relaxed text-navy/75">
                  {block.text}
                </p>
              );
            })}
          </div>
        </div>
      </article>

      {/* Newsletter */}
      <section className="bg-white">
        <div className="container-x pb-20 md:pb-24">
          <Reveal>
            <Newsletter />
          </Reveal>
        </div>
      </section>

      {/* Continuer la lecture */}
      <section className="bg-ice">
        <div className="container-x py-20 md:py-28">
          <Reveal>
            <SectionLabel>Continuer la lecture</SectionLabel>
            <h2 className="h-display mt-5 text-[28px] md:text-[38px]">
              Articles similaires
            </h2>
          </Reveal>
          <Stagger className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <StaggerItem key={p.slug}>
                <NewsCard post={p} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}
