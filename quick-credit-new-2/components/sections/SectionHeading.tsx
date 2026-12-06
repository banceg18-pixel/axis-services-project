import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { Pop } from "@/components/animations/Pop";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  ctaLabel,
  ctaHref,
  tone = "brand",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
  ctaLabel?: string;
  ctaHref?: string;
  tone?: "brand" | "light";
}) {
  const center = align === "center";
  const titleColor = tone === "light" ? "text-white" : "text-ink";
  const subColor = tone === "light" ? "text-white/70" : "text-ink/70";
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <Pop>
        <SectionLabel tone={tone} className={center ? "" : ""}>{eyebrow}</SectionLabel>
        <h2 className={`display mt-5 text-[30px] leading-[1.08] md:text-[44px] ${titleColor}`}>{title}</h2>
        {subtitle && <p className={`mt-4 text-[18px] leading-relaxed ${subColor}`}>{subtitle}</p>}
        {ctaLabel && ctaHref && (
          <div className={`mt-7 ${center ? "flex justify-center" : ""}`}>
            <Button href={ctaHref} variant="primary" arrow>{ctaLabel}</Button>
          </div>
        )}
      </Pop>
    </div>
  );
}
