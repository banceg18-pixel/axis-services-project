import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { TeamCard } from "@/components/cards/TeamCard";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
import { TEAM } from "@/data/team";

export const metadata: Metadata = {
  title: "Nos conseillers",
  description:
    "Rencontrez les courtiers QuickConfort : une équipe experte et à votre écoute pour vous accompagner à chaque étape de votre financement.",
};

export default function TeamPage() {
  return (
    <>
      <PageHero
        eyebrow="Nos conseillers"
        title="Des courtiers experts, à votre écoute"
        subtitle="Notre équipe vous accompagne avec un conseil clair et un suivi personnalisé, du premier échange jusqu'à la signature."
      />
      <section className="bg-white">
        <div className="container-x pb-20 md:pb-28">
          <Stagger className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((m) => (
              <StaggerItem key={m.slug}>
                <TeamCard member={m} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}
