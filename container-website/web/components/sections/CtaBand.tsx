import { Container, Button } from "@/components/ui";
import Reveal from "@/components/Reveal";

export default function CtaBand({
  title,
  text,
  ctaLabel = "Demander un devis",
  ctaHref = "/contact",
}: {
  title: string;
  text?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <section className="py-14 md:py-20">
      <Container>
        <Reveal className="ct-on-dark relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-md bg-surface-brand p-8 text-on-brand md:flex-row md:items-center md:p-10">
          <div className="ct-corrugated pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden />
          <div className="relative">
            <h2 className="t-h2 text-on-brand">{title}</h2>
            {text && <p className="t-body-lg mt-2 max-w-xl text-white/85">{text}</p>}
          </div>
          <Button href={ctaHref} size="lg" className="relative shrink-0">
            {ctaLabel}
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
