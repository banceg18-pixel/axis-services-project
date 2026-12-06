import { BlurReveal } from "@/components/animations/BlurReveal";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  /** Layout: split (title left, subtitle right) or stacked. */
  layout?: "split" | "stacked";
  tone?: "dark" | "light";
  className?: string;
}

/**
 * Reference section header: small eyebrow with accent dot, a large blur-in
 * Mona Sans title, and an optional supporting paragraph. The reference lays
 * the title on the left and the subtitle on the right at desktop widths.
 */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  layout = "split",
  tone = "dark",
  className,
}: SectionHeadingProps) {
  const titleColor = tone === "light" ? "text-white" : "text-ink";
  const subColor = tone === "light" ? "text-white/60" : "text-muted";

  return (
    <div className={cn("w-full", className)}>
      <Reveal>
        <span className={cn("eyebrow", tone === "light" && "text-white/70")}>
          {eyebrow}
        </span>
      </Reveal>
      <div
        className={cn(
          "mt-5 gap-6",
          layout === "split"
            ? "grid items-end md:grid-cols-2 lg:gap-10"
            : "max-w-2xl",
        )}
      >
        <BlurReveal
          as="h2"
          text={title}
          className={cn(
            "text-balance text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.05]",
            titleColor,
          )}
        />
        {subtitle && (
          <Reveal delay={0.1}>
            <p className={cn("text-[15px] leading-relaxed md:pb-2", subColor)}>
              {subtitle}
            </p>
          </Reveal>
        )}
      </div>
    </div>
  );
}
