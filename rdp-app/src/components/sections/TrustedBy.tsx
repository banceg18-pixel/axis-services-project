import { useTranslations } from "next-intl";
import { reveal } from "@/lib/motion";
import { Icon } from "@/components/icons/Icon";
import { Marquee } from "@/components/ui/Marquee";
import { Reveal } from "@/components/ui/Reveal";

const hairline = "relative h-px w-px flex-1 overflow-clip border-b-[0.5px] border-solid border-line";

/** Full-bleed strip: small label over a ticker of what every server includes. */
export function TrustedBy() {
  const t = useTranslations("trusted");
  const chips = t.raw("chips") as string[];
  return (
    <Reveal
      as="section"
      aria-label={t("label")}
      from={reveal.fadeScale}
      className="relative z-[1] flex h-[115px] w-full flex-col items-center justify-center bg-surface after:pointer-events-none after:absolute after:inset-0 after:border-b-[0.5px] after:border-solid after:border-line after:content-['']"
    >
      <div className="absolute top-[-7px] left-0 flex w-full items-center justify-center gap-4 overflow-clip">
        <div className={hairline} />
        <p className="type-label text-center whitespace-pre text-muted">{t("label")}</p>
        <div className={hairline} />
      </div>
      <div className="relative w-full max-w-[1200px] flex-1">
        <Marquee
          speed={20}
          gap={48}
          className="h-full w-full items-center"
          style={{
            mask: "linear-gradient(to right, rgba(0,0,0,0) 0%, rgb(0,0,0) 18%, rgb(0,0,0) 82%, rgba(0,0,0,0) 100%)",
            WebkitMask: "linear-gradient(to right, rgba(0,0,0,0) 0%, rgb(0,0,0) 18%, rgb(0,0,0) 82%, rgba(0,0,0,0) 100%)",
          }}
        >
          {chips.map((chip) => (
            <span key={chip} className="flex shrink-0 items-center gap-2 whitespace-pre">
              <Icon name="check" size={18} className="shrink-0 text-badge" />
              <span className="type-body text-left text-ink/80">{chip}</span>
            </span>
          ))}
        </Marquee>
      </div>
    </Reveal>
  );
}
