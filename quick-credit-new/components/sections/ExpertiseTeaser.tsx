import { SectionHeader } from "./SectionHeader";
import { ExpertiseCard } from "@/components/cards/ExpertiseCard";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
import { getExpertise } from "@/data/expertise";

const FEATURED = ["pret-immobilier", "primo-accedant", "investissement-locatif"];

export function ExpertiseTeaser() {
  const items = FEATURED.map(getExpertise).filter(Boolean);
  return (
    <section className="bg-white">
      <div className="container-x py-20 md:py-28">
        <SectionHeader
          eyebrow="Nos solutions"
          title="Un financement adapté à chaque projet"
          subtitle="De l'achat de votre résidence au rachat de crédits, nous vous accompagnons avec des solutions claires et négociées pour vous."
          ctaLabel="Voir toutes nos solutions"
          ctaHref="/solutions"
        />
        <Stagger className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <StaggerItem key={item!.slug}>
              <ExpertiseCard item={item!} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
