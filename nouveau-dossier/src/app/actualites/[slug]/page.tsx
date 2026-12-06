import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BRAND_NAME } from "@/content/brand";
import Paragraphs from "@/components/Paragraphs";
import { formatPostDate } from "@/components/NewsCards";
import ServiceHero from "@/components/service/ServiceHero";
import ServiceIcon from "@/components/service/ServiceIcon";
import { HelpCard } from "@/components/service/ServiceBlocks";
import { getNewsPostBySlug } from "@/server/data";
import { frenchSpacing } from "@/lib/typography";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getNewsPostBySlug(decodeURIComponent(slug));
  return {
    title: post ? `${post.title} | ${BRAND_NAME}` : BRAND_NAME,
    description: post?.excerpt || undefined,
  };
}

export default async function NewsPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getNewsPostBySlug(decodeURIComponent(slug));
  if (!post) notFound();

  return (
    <div className="svc">
      <ServiceHero
        eyebrow={`Actualité · ${formatPostDate(post.date)}`}
        title={frenchSpacing(post.title)}
        intro={post.excerpt ? frenchSpacing(post.excerpt) : undefined}
        crumbs={[
          { label: "Actualités", href: "/actualites/" },
          { label: post.title },
        ]}
      />

      <section className="svc-section">
        <div className="svc-container svc-split">
          <article className="svc-article">
            {post.image ? (
              <figure className="svc-figure svc-article__figure">
                <img src={post.image} alt="" />
              </figure>
            ) : null}
            <div className="svc-prose">
              <Paragraphs text={frenchSpacing(post.body)} />
            </div>
            <Link className="svc-card__link" href="/actualites/">
              <span className="svc-flip" aria-hidden="true">
                <ServiceIcon name="arrow" size={16} />
              </span>
              Toutes les actualités
            </Link>
          </article>
          <aside className="svc-aside">
            <HelpCard title="Une question ?" />
          </aside>
        </div>
      </section>
    </div>
  );
}
