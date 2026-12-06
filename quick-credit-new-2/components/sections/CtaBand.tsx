import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Pop } from "@/components/animations/Pop";
import { CONSULT_HREF } from "@/data/site";

export function CtaBand({
  eyebrow = "On y va ?",
  title = "Prêt à concrétiser votre projet ?",
  subtitle = "Simulez votre crédit en 2 minutes et obtenez une réponse rapide. Sans engagement.",
  ctaLabel = "Faire ma demande",
  ctaHref = CONSULT_HREF,
}: {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div className="blob h-72 w-72 -left-16 bottom-0 bg-brand" style={{ opacity: 0.35 }} />
      <div className="blob h-64 w-64 right-0 -top-16 bg-coral" style={{ opacity: 0.2 }} />
      <div className="container-x relative py-20 text-center md:py-28">
        <Pop>
          <div className="mx-auto max-w-2xl">
            <SectionLabel tone="light" className="mx-auto">{eyebrow}</SectionLabel>
            <h2 className="display mt-5 text-white text-[32px] leading-[1.08] md:text-[48px]">{title}</h2>
            <p className="mx-auto mt-5 max-w-xl text-[18px] leading-relaxed text-white/70">{subtitle}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button href={ctaHref} variant="primary" arrow>{ctaLabel}</Button>
              <Button href="/simulation" variant="light" arrow>Simuler mon crédit</Button>
            </div>
          </div>
        </Pop>
      </div>
    </section>
  );
}
