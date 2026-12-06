import { SectionHeading } from "./SectionHeading";
import { BlogCard } from "@/components/cards/BlogCard";
import { Stagger, StaggerItem } from "@/components/animations/Pop";
import { BLOG } from "@/data/blog";

export function BlogTeaser() {
  const posts = BLOG.slice(0, 3);
  return (
    <section className="bg-mint">
      <div className="container-x py-20 md:py-28">
        <SectionHeading
          eyebrow="Blog"
          title="Conseils pour emprunter malin"
          subtitle="Taux, TAEG, rachat de crédits… on décrypte le crédit conso en langage clair."
          ctaLabel="Voir tous les articles"
          ctaHref="/blog"
        />
        <Stagger className="mt-14 grid gap-5 md:grid-cols-3">
          {posts.map((p) => (
            <StaggerItem key={p.slug}>
              <BlogCard post={p} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
