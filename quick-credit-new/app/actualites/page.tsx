import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { NewsCard } from "@/components/cards/NewsCard";
import { NewsExplorer } from "@/components/sections/NewsExplorer";
import { Reveal } from "@/components/animations/Reveal";
import { NEWS } from "@/data/news";

export const metadata: Metadata = {
  title: "Actualités",
  description:
    "Conseils, décryptages et actualités du crédit immobilier : taux, primo-accédants, investissement locatif, rachat de crédits et assurance emprunteur.",
};

export default function NewsPage() {
  const [featured, ...rest] = NEWS;
  return (
    <>
      <PageHero
        eyebrow="Actualités"
        title="Conseils & actualités du financement"
        subtitle="Décryptages, guides pratiques et nouvelles de QuickConfort pour vous aider à décider en confiance."
      />
      <section className="bg-white">
        <div className="container-x pb-20 md:pb-28">
          <Reveal>
            <NewsCard post={featured} featured />
          </Reveal>
          <div className="mt-16">
            <NewsExplorer posts={rest} />
          </div>
        </div>
      </section>
    </>
  );
}
