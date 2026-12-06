import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section";
import { PricingTiers } from "@/components/sections/pricing-tiers";
import { CtaBanner } from "@/components/sections/cta-banner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { compareRows, pricingFaq } from "@/lib/data/pricing";
import { siteConfig } from "@/lib/data/site";

export const metadata: Metadata = {
  title: "Tarifs",
  description:
    "Un tarif simple, sans commission sur vos paiements. Commencez gratuitement et évoluez quand vous le souhaitez.",
};

function Cell({ value }: { value: string | boolean }) {
  if (value === true)
    return (
      <span className="inline-flex size-5 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
        <Check className="size-3" strokeWidth={3} />
      </span>
    );
  if (value === false) return <Minus className="size-4 text-muted-foreground/40" />;
  return <span className="text-[0.85rem] text-[var(--ink)]/85">{value}</span>;
}

export default function PricingPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px]"
          style={{
            background:
              "radial-gradient(55% 55% at 50% 30%, rgba(43,167,255,0.12) 0%, rgba(255,255,255,0) 70%), linear-gradient(#ffffff 30%, #f2fbfd 100%)",
          }}
        />
        <div className="fuse-container pt-16 pb-10 md:pt-24 text-center">
          <Reveal className="flex flex-col items-center gap-5">
            <h1 className="fuse-h1 mx-auto max-w-3xl text-balance">Un tarif simple, sans surprise.</h1>
            <p className="fuse-lead mx-auto max-w-xl text-pretty">
              Commencez gratuitement. Passez à l&apos;offre supérieure quand vous êtes prêt. Aucune
              commission sur vos paiements, aucun engagement.
            </p>
          </Reveal>
        </div>
        <div className="fuse-container pb-6">
          <PricingTiers />
          <p className="mx-auto mt-10 max-w-2xl text-center text-[0.9rem] text-muted-foreground">
            {siteConfig.trustLine}
          </p>
        </div>
      </section>

      {/* Comparison table */}
      <section className="py-16 md:py-24">
        <div className="fuse-container">
          <SectionHeading
            title="Comparez les offres et trouvez la vôtre."
            lead="Fonctionnalités, réseaux, intégrations et support : comparez tout pour choisir l'offre adaptée à votre activité."
          />
          <Reveal className="mt-12 overflow-x-auto rounded-3xl border border-border">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="p-4 text-[0.9rem] font-medium text-[var(--ink)]">Fonctionnalités</th>
                  {["Découverte", "Pro", "Entreprise"].map((h) => (
                    <th key={h} className="p-4 text-[0.9rem] font-medium text-[var(--ink)]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compareRows.map((row, i) => (
                  <tr key={row.label} className={i % 2 ? "bg-muted/20" : ""}>
                    <td className="p-4 text-[0.88rem] font-medium text-[var(--ink)]">{row.label}</td>
                    <td className="p-4"><Cell value={row.starter} /></td>
                    <td className="p-4"><Cell value={row.growth} /></td>
                    <td className="p-4"><Cell value={row.enterprise} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-16 md:pb-24">
        <div className="fuse-container max-w-3xl">
          <SectionHeading title="Questions fréquentes" />
          <Reveal className="mt-10">
            <Accordion multiple={false} className="w-full">
              {pricingFaq.map((item, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border-b border-border">
                  <AccordionTrigger className="py-5 text-left text-[1.02rem] font-medium text-[var(--ink)] hover:no-underline">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-[0.95rem] leading-relaxed text-muted-foreground">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
