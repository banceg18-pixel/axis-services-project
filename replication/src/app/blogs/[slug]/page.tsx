import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { blogPosts, getBlogPost, getAdjacentBlogPosts, type BlogBlock } from "@/data/blogs";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  return { title: `${post.title} – Halo Studio` };
}

function Block({ block }: { block: BlogBlock }) {
  if (block.kind === "heading") {
    return (
      <h3 className="font-black uppercase text-xl md:text-2xl tracking-tight mt-10 mb-4">
        {block.text}
      </h3>
    );
  }
  if (block.kind === "list") {
    return (
      <ul className="space-y-3 mt-2 mb-4">
        {block.items.map((item) => (
          <li key={item} className="flex gap-3 text-muted leading-relaxed">
            <span className="mt-1 text-ink">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  }
  return <p className="text-muted leading-relaxed mb-4">{block.text}</p>;
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const { previous, next } = getAdjacentBlogPosts(slug);

  return (
    <>
      <section className="pt-10 md:pt-16">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <Reveal>
              <h1 className="font-black uppercase leading-[1] tracking-tight text-[9vw] sm:text-[6vw] lg:text-[3.6vw] xl:text-[54px] max-w-3xl">
                {post.title}
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="flex gap-10 text-sm">
                <div>
                  <p className="uppercase text-muted mb-2">Date</p>
                  <p className="font-semibold">{post.date}</p>
                </div>
                <div>
                  <p className="uppercase text-muted mb-2">Category</p>
                  <p className="font-semibold">{post.category}</p>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.15} className="mt-10 md:mt-14">
            <div className="relative aspect-[16/9] rounded-[8px] overflow-hidden bg-mist">
              <Image
                src={post.heroImage}
                alt={post.title}
                fill
                sizes="100vw"
                className="object-cover"
                priority
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <div className="grid md:grid-cols-[220px_1fr] gap-8">
            <Reveal>
              <p className="uppercase text-sm tracking-wide font-semibold text-muted">
                {post.sections[0].label}
              </p>
            </Reveal>
            <Reveal delay={0.1} className="max-w-3xl">
              <div>
                {post.sections[0].blocks.map((block, i) => (
                  <Block key={i} block={block} />
                ))}
              </div>
            </Reveal>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mt-14">
            {post.gallery.map((src, i) => (
              <Reveal key={src} delay={i * 0.1}>
                <div className="relative aspect-[4/3] rounded-[8px] overflow-hidden bg-mist">
                  <Image
                    src={src}
                    alt={`${post.title} gallery ${i + 1}`}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              </Reveal>
            ))}
          </div>

          {post.sections.slice(1).map((section, si) => (
            <div
              key={section.label + si}
              className="grid md:grid-cols-[220px_1fr] gap-8 mt-20"
            >
              <Reveal>
                <p className="uppercase text-sm tracking-wide font-semibold text-muted">
                  {section.label}
                </p>
              </Reveal>
              <Reveal delay={0.1} className="max-w-3xl">
                <div>
                  {section.blocks.map((block, i) => (
                    <Block key={i} block={block} />
                  ))}
                </div>
              </Reveal>
            </div>
          ))}

          <div className="flex justify-between mt-16">
            <div>
              {previous && (
                <Link
                  href={`/blogs/${previous.slug}`}
                  className="inline-flex items-center rounded-[10px] bg-black text-white px-8 py-4 font-semibold hover:bg-accent transition-colors"
                >
                  Previous
                </Link>
              )}
            </div>
            <div>
              {next && (
                <Link
                  href={`/blogs/${next.slug}`}
                  className="inline-flex items-center rounded-[10px] bg-black text-white px-8 py-4 font-semibold hover:bg-accent transition-colors"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
