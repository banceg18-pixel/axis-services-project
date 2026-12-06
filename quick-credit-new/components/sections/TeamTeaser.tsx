import { SectionHeader } from "./SectionHeader";
import { TeamCard } from "@/components/cards/TeamCard";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
import { TEAM } from "@/data/team";

export function TeamTeaser() {
  const members = TEAM.slice(0, 3);
  return (
    <section className="bg-white">
      <div className="container-x py-20 md:py-28">
        <SectionHeader
          eyebrow="Nos conseillers"
          title="Des courtiers experts, à votre écoute"
          subtitle="Une équipe engagée pour vous offrir un conseil clair et un accompagnement fiable, du premier échange à la signature."
          ctaLabel="Voir tous les conseillers"
          ctaHref="/conseillers"
        />
        <Stagger className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <StaggerItem key={m.slug}>
              <TeamCard member={m} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
