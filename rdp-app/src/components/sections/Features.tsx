import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { spring } from "@/lib/motion";
import { PauseOffscreen } from "@/components/ui/PauseOffscreen";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";
import { CollaborationCard } from "@/components/features/CollaborationCard";
import { DecentralizedNetworkCard } from "@/components/features/DecentralizedNetworkCard";
import { ModularArchitectureCard } from "@/components/features/ModularArchitectureCard";
import { RealtimeInsightsCard } from "@/components/features/RealtimeInsightsCard";

function Cell({ children, span, delay }: { children: ReactNode; span: 2 | 3; delay: number }) {
  return (
    <Reveal
      from={{ opacity: 0, y: 100 }}
      transition={{ ...spring.reveal, delay }}
      className={`relative h-[350px] w-full md:h-full ${span === 2 ? "md:col-span-2" : "md:col-span-3"} md:row-span-2`}
    >
      {children}
    </Reveal>
  );
}

/** Features bento grid. */
export function Features() {
  const t = useTranslations("features");
  return (
    <Section id="features" label={t("title")} contentClassName="pb-12">
      <SectionHeading title={t("title")} description={t("description")} />
      <PauseOffscreen
        className={[
          "flex w-full max-w-[580px] flex-col items-center gap-2.5 px-3",
          "md:grid md:h-[630px] md:max-w-[810px] md:grid-cols-[repeat(5,minmax(80px,1fr))] md:grid-rows-[repeat(4,150px)] md:px-4",
          "lg:h-[730px] lg:max-w-[1200px] lg:grid-rows-[repeat(4,175px)]",
        ].join(" ")}
      >
        <Cell span={2} delay={0}>
          <ModularArchitectureCard />
        </Cell>
        <Cell span={3} delay={0.1}>
          <RealtimeInsightsCard />
        </Cell>
        <Cell span={3} delay={0.2}>
          <DecentralizedNetworkCard />
        </Cell>
        <Cell span={2} delay={0.3}>
          <CollaborationCard />
        </Cell>
      </PauseOffscreen>
    </Section>
  );
}
