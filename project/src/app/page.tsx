import { HomeHero } from "@/components/sections/home/hero";
import {
  FeatureGrid,
  VisibilitySection,
  ControlsSection,
  IntegrationSection,
  StatsRow,
  IntegrationsTeaser,
  SecurityTeaser,
  HowItWorks,
} from "@/components/sections/home/sections";
import { CtaBanner } from "@/components/sections/cta-banner";
import { SectionHeading } from "@/components/section";
import { PricingTiers } from "@/components/sections/pricing-tiers";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <FeatureGrid />
      <VisibilitySection />
      <ControlsSection />
      <IntegrationSection />
      <StatsRow />
      <IntegrationsTeaser />
      <SecurityTeaser />
      <HowItWorks />
      <section id="tarifs" className="scroll-mt-24 py-16 md:py-24">
        <div className="fuse-container">
          <SectionHeading
            eyebrow="Tarifs"
            title="Un abonnement simple, sans commission."
            lead="Vous payez un abonnement pour utiliser Pacrau. Aucune commission n'est prélevée sur vos paiements : les fonds restent à vous."
          />
          <div className="mt-12">
            <PricingTiers />
          </div>
        </div>
      </section>
      <CtaBanner />
    </>
  );
}
