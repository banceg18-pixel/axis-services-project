import { useTranslations } from "next-intl";
import { principleLayout } from "@/data/capabilities";
import type { IconName } from "@/components/icons/icon-defs";
import { reveal } from "@/lib/motion";
import { Icon } from "@/components/icons/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";

type Principle = { icon: IconName; title: string; description: string; wide?: boolean };

function PrincipleCard({ principle }: { principle: Principle }) {
  return (
    <article className="relative flex h-full w-full flex-col items-start justify-center gap-2 bg-surface p-[22px] after:pointer-events-none after:absolute after:inset-0 after:border after:border-solid after:border-line after:content-['']">
      <Icon name={principle.icon} className="text-badge" />
      <h3 className="type-lead whitespace-pre text-ink">{principle.title}</h3>
      <p className="type-body w-full max-w-[350px] text-left break-words whitespace-pre-wrap text-muted">
        {principle.description}
      </p>
    </article>
  );
}

/** Commitments section — 2 + 3 card grid. */
export function Capabilities() {
  const t = useTranslations("capabilities");
  const items = t.raw("items") as Array<{ title: string; description: string }>;
  const principles: Principle[] = items.map((item, i) => ({ ...item, ...(principleLayout[i] ?? { icon: "check" }) }));
  return (
    <Section id="capabilities" label={t("label")}>
      <SectionHeading title={t("title")} description={t("description")} balance={false} />
      <div className="grid w-full max-w-[1200px] grid-cols-1 gap-2.5 overflow-clip py-px md:grid-cols-[repeat(6,minmax(50px,1fr))]">
        {principles.map((p) => (
          <Reveal
            key={p.title}
            from={reveal.fadeUp50}
            className={`relative h-full w-full self-center justify-self-center ${p.wide ? "md:col-span-3" : "md:col-span-2"}`}
          >
            <PrincipleCard principle={p} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
