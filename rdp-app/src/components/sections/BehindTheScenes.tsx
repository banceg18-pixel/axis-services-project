import { useTranslations } from "next-intl";
import { reveal } from "@/lib/motion";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";

/** "En coulisses" (docs/RDPFLEX_SPEC.md §10, video 7): what happens after the payment. */
export function BehindTheScenes() {
  const t = useTranslations("behind");
  return (
    <Section id="coulisses" label={t("label")}>
      <SectionHeading title={t("title")} description={t("description")} />
      <Reveal from={reveal.fadeUp50} className="w-full max-w-[1100px] px-3 pb-2 md:px-4">
        <div className="relative w-full bg-night">
          <LoopVideo name="behind" label={t("videoLabel")} className="bg-night" />
          <span aria-hidden className="pointer-events-none absolute inset-0 border-[0.5px] border-line" />
        </div>
      </Reveal>
    </Section>
  );
}
