import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { BlogCard } from "@/components/cards/BlogCard";
import { BlogList } from "@/components/sections/BlogList";
import { Pop } from "@/components/animations/Pop";
import { BLOG } from "@/data/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Conseils et actualités du crédit à la consommation : taux, TAEG, rachat de crédits, bons réflexes pour emprunter malin.",
};

export default function BlogPage() {
  const [featured, ...rest] = BLOG;
  return (
    <>
      <PageHero
        eyebrow="Blog"
        title="Emprunter malin, en toute simplicité"
        subtitle="Décryptages, guides et actualités pour faire les bons choix de financement."
      />
      <section className="bg-white">
        <div className="container-x py-16 md:py-24">
          <Pop>
            <BlogCard post={featured} featured />
          </Pop>
          <div className="mt-14">
            <BlogList posts={rest} />
          </div>
        </div>
      </section>
    </>
  );
}
