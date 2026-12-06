import { Fragment, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { headerCtas } from "@/data/site";
import { Button } from "@/components/ui/Button";
import { TextReveal } from "@/components/ui/TextReveal";
import { LoopVideo } from "@/components/ui/LoopVideo";

/** Framer "Appear" (expo out) on first paint, in CSS: see `.appear` in globals.css. */
const appear = (delay: number, y: number, duration = 1.75, extra: CSSProperties = {}) =>
  ({ "--appear-delay": `${delay}s`, "--appear-y": `${y}px`, "--appear-duration": `${duration}s`, ...extra }) as CSSProperties;

/**
 * Hero: headline, supporting copy, CTAs and the hero video (docs/RDPFLEX_SPEC.md §10, video 1).
 * Server-rendered; every entrance is a CSS animation, so the hero paints and
 * animates before the page JavaScript has loaded.
 */
export function Hero() {
  const t = useTranslations("hero");
  const reassurances = t.raw("reassurances") as string[];
  return (
    <section id="hero" className="relative flex w-full flex-col items-center justify-center px-3 md:px-5 lg:px-8">
      <div className="frame-x flex w-full flex-col items-center justify-center gap-2.5 overflow-clip bg-canvas pt-[140px]">
        <div className="relative z-[1] flex w-full max-w-[500px] flex-col items-center justify-center gap-8 px-4 md:max-w-[700px] md:px-8 lg:max-w-[1200px]">
          <div className="flex w-full max-w-[334px] flex-col items-center justify-center gap-5 md:max-w-none">
            <TextReveal
              as="h1"
              text={t("title")}
              startDelay={0.2}
              className="type-display w-full max-w-[675px] text-center text-balance text-ink"
            />
            <TextReveal
              as="p"
              text={t("subtitle")}
              startDelay={0.4}
              className="type-lead w-full max-w-[300px] text-center text-balance text-muted md:max-w-[420px]"
            />
          </div>

          <div className="flex w-min items-center justify-center gap-2 md:w-full md:gap-6">
            <div className="appear" style={appear(0.6, 35)}>
              <Button href={headerCtas.order} variant="primary" size="desktop" className="max-md:px-5 max-md:py-3.5">
                {t("primaryCta")}
              </Button>
            </div>
            <div className="appear" style={appear(0.7, 35)}>
              <Button href="/#process" variant="secondary" size="desktop" className="max-md:px-5 max-md:py-3.5">
                {t("secondaryCta")}
              </Button>
            </div>
          </div>

          <ul className="appear flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-4" style={appear(0.9, 20, 2)}>
            {reassurances.map((item, i) => (
              <Fragment key={item}>
                {i > 0 && <span aria-hidden className="hidden size-[3px] rounded-full bg-periwinkle-50 md:block" />}
                <li className="type-caption whitespace-nowrap text-subtle">{item}</li>
              </Fragment>
            ))}
          </ul>
        </div>

        <div
          className="appear relative z-[1] w-full max-w-[1100px] pt-6 pb-16 md:pt-10 lg:pb-24"
          style={appear(1, 65, 2.75, { "--appear-scale": 1.02, "--appear-scale-to": 0.99 } as CSSProperties)}
        >
          <div className="relative shadow-[0px_25px_50px_-30px_rgba(0,0,0,0.35)]">
            <LoopVideo name="hero" label={t("videoLabel")} priority />
            <span aria-hidden className="pointer-events-none absolute inset-0 border-[0.5px] border-line" />
          </div>
        </div>
      </div>
    </section>
  );
}
