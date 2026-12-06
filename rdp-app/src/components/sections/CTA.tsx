import { useTranslations } from "next-intl";
import { headerCtas } from "@/data/site";
import { Brackets } from "@/components/ui/Brackets";
import { Button } from "@/components/ui/Button";
import { DashedBorder } from "@/components/ui/DashedBorder";
import { MaskImage } from "@/components/ui/MaskImage";
import { PauseOffscreen } from "@/components/ui/PauseOffscreen";

/** Dark closing banner with a wireframe globe on the right. */
export function CTA() {
  const t = useTranslations("cta");
  return (
    <PauseOffscreen
      as="section"
      aria-label={t("button")}
      className="relative flex h-[500px] w-full flex-col items-center justify-center gap-2.5 overflow-clip bg-night [contain-intrinsic-size:auto_650px] [content-visibility:auto] md:h-[650px]"
    >
      {/* Illustration column (last 2 of 6 columns) */}
      <div aria-hidden className="absolute inset-0 z-[1] grid grid-cols-[repeat(6,minmax(50px,1fr))] grid-rows-1 overflow-clip">
        <div className="col-span-4 h-full w-full overflow-clip" />
        <div className="relative col-span-2 h-full w-full overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:border-l after:border-solid after:border-grey-20 after:content-['']">
          <MaskImage
            src="/images/masks/globe.svg"
            color="#9191f3"
            width={868}
            aspect={868 / 861}
            className="globe-spin absolute top-8 left-[-360px] opacity-50 md:left-[-380px] lg:left-[-180px]"
          />
        </div>
      </div>

      <div className="relative z-[2] flex h-[343px] w-full items-center justify-center gap-2.5 px-4 md:h-[375px] md:px-8 lg:w-auto lg:px-[150px]">
        <div className="relative flex h-auto w-px flex-1 flex-col items-center justify-center gap-8 bg-night px-4 py-16 md:h-full md:max-w-[700px] md:p-0 lg:w-[900px] lg:max-w-none lg:flex-none">
          <DashedBorder color="rgba(128, 128, 128, 0.2)" dash={10} gap={5} width={1} speed={1} className="z-[1]" />
          <div className="flex w-full flex-col items-center justify-center gap-4">
            <h2 className="type-heading w-full text-center text-balance text-surface md:w-[500px]">{t("title")}</h2>
            <p className="type-lead w-[250px] text-center text-balance text-surface md:w-[333px]">{t("description")}</p>
          </div>
          <div className="relative z-[2]">
            <Button href={headerCtas.order} variant="secondary" size="desktop" className="max-md:px-5 max-md:py-3.5">
              {t("button")}
            </Button>
          </div>
          <Brackets size="m" tone="white" className="z-[1]" />
        </div>
      </div>
    </PauseOffscreen>
  );
}
