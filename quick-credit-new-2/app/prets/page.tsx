import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { ProductCard } from "@/components/cards/ProductCard";
import { Stats } from "@/components/sections/Stats";
import { CtaBand } from "@/components/sections/CtaBand";
import { Stagger, StaggerItem } from "@/components/animations/Pop";
import { PRETS } from "@/data/prets";

export const metadata: Metadata = {
  title: "Nos prêts",
  description:
    "Prêt personnel, auto, travaux, projets, rachat de crédits, trésorerie : découvrez tous les crédits conso QuickConso.",
};

export default function PretsPage() {
  return (
    <>
      <PageHero
        eyebrow="Nos prêts"
        title="Un crédit pour chaque projet"
        subtitle="Des montants et des durées flexibles, un parcours 100 % en ligne et une réponse rapide."
      />
      <section className="bg-white">
        <div className="container-x py-16 md:py-24">
          <Stagger className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PRETS.map((p) => (
              <StaggerItem key={p.slug}>
                <ProductCard pret={p} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
      <Stats className="bg-mint py-16 md:py-20" />
      <CtaBand />
    </>
  );
}
