import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/animations/Reveal";
import { CONSULT_HREF } from "@/data/site";

export function CtaBand({
  eyebrow,
  title,
  subtitle,
  ctaLabel = "Request A Consultation",
  ctaHref = CONSULT_HREF,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <section className="bg-navy text-white">
      <div className="container-x py-20 md:py-28">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <SectionLabel tone="white" className="justify-center">
              {eyebrow}
            </SectionLabel>
            <h2 className="h-display mt-5 text-white text-[30px] md:text-[48px]">{title}</h2>
            {subtitle && (
              <p className="mx-auto mt-6 max-w-2xl text-[18px] leading-relaxed text-white/70">
                {subtitle}
              </p>
            )}
            <div className="mt-9 flex justify-center">
              <Button href={ctaHref} variant="light" arrow>
                {ctaLabel}
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
