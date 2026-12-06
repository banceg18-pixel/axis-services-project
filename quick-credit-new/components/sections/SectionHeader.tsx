import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/animations/Reveal";

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  ctaLabel,
  ctaHref,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-12">
      <Reveal className="lg:col-span-7">
        <SectionLabel>{eyebrow}</SectionLabel>
        <h2 className="h-display mt-5 text-[30px] md:text-[48px]">{title}</h2>
      </Reveal>
      {(subtitle || ctaLabel) && (
        <Reveal className="lg:col-span-5 lg:pb-1" delay={0.1}>
          {subtitle && (
            <p className="text-[18px] leading-relaxed text-navy/80">{subtitle}</p>
          )}
          {ctaLabel && ctaHref && (
            <div className="mt-6">
              <Button href={ctaHref} variant="primary" arrow>
                {ctaLabel}
              </Button>
            </div>
          )}
        </Reveal>
      )}
    </div>
  );
}
