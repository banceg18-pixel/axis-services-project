import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BLOG, getPost, relatedPosts } from "@/data/blog";
import { BlogCard } from "@/components/cards/BlogCard";
import { Pop } from "@/components/animations/Pop";
import { Stagger, StaggerItem } from "@/components/animations/Pop";
import { CtaBand } from "@/components/sections/CtaBand";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArrowRight } from "@/components/ui/icons";

export function generateStaticParams() {
  return BLOG.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}

export default async function BlogDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const related = relatedPosts(slug, 3);

  return (
    <>
      <article className="bg-white">
        <div className="container-x pt-10 md:pt-14">
          <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-medium text-ink/60 transition-colors hover:text-ink">
            <ArrowRight className="h-4 w-4 rotate-180" /> Tous les articles
          </Link>

          <Pop>
            <div className="mx-auto mt-8 max-w-3xl text-center">
              <span className="chip">{post.category}</span>
              <h1 className="display mt-4 text-[32px] leading-[1.08] md:text-[46px]">{post.title}</h1>
              <p className="mt-5 text-[18px] leading-relaxed text-ink/70">{post.excerpt}</p>
              <div className="mt-5 flex items-center justify-center gap-3 text-sm text-ink/55">
                <span className="font-medium text-ink">{post.author}</span>
                <span className="h-1 w-1 rounded-full bg-ink/30" />
                <span>{post.date}</span>
              </div>
            </div>
          </Pop>

          <Pop delay={0.1}>
            <div className="mx-auto mt-10 max-w-4xl">
              <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] shadow-soft">
                <Image src={post.image} alt={post.title} fill sizes="(max-width:1024px) 100vw, 56rem" className="object-cover" priority />
              </div>
            </div>
          </Pop>

          <div className="mx-auto mt-12 max-w-3xl pb-16">
            {post.body.map((block, i) => {
              if (block.type === "h")
                return <h2 key={i} className="mt-10 font-display text-[24px] font-semibold text-ink">{block.text}</h2>;
              if (block.type === "quote")
                return <blockquote key={i} className="my-8 rounded-2xl bg-mint p-6 font-display text-[20px] leading-snug text-ink">{block.text}</blockquote>;
              if (block.type === "list")
                return (
                  <ul key={i} className="my-6 space-y-2.5">
                    {block.items.map((it, j) => (
                      <li key={j} className="flex gap-3 text-[16px] leading-relaxed text-ink/75">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />{it}
                      </li>
                    ))}
                  </ul>
                );
              return <p key={i} className="mt-5 text-[16px] leading-relaxed text-ink/75">{block.text}</p>;
            })}
          </div>
        </div>
      </article>

      <section className="bg-mint">
        <div className="container-x py-20 md:py-28">
          <Pop><SectionLabel>À lire aussi</SectionLabel></Pop>
          <Stagger className="mt-8 grid gap-5 md:grid-cols-3">
            {related.map((p) => (
              <StaggerItem key={p.slug}><BlogCard post={p} /></StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
