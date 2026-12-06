import { useTranslations } from "next-intl";
import { keyFeatureIcons } from "@/data/features";
import { reveal } from "@/lib/motion";
import { Icon } from "@/components/icons/Icon";
import { Reveal } from "@/components/ui/Reveal";

/** Full-bleed strip with four key metrics (icon, title, short text). */
export function KeyFeatures() {
  const t = useTranslations("features");
  const items = (t.raw("key") as Array<{ title: string; detail: string }>).map((item, i) => ({ ...item, icon: keyFeatureIcons[i] ?? "check" }));
  return (
    <Reveal
      as="section"
      aria-label={t("keyLabel")}
      from={reveal.fadeScale}
      className="relative flex w-full flex-col items-center justify-center overflow-clip bg-surface px-8 py-11 after:pointer-events-none after:absolute after:inset-0 after:border-y-[0.5px] after:border-solid after:border-line after:content-['']"
    >
      <ul className="flex w-full max-w-[1100px] flex-col items-center justify-center gap-6 overflow-clip lg:flex-row lg:gap-4">
        {items.map((f) => (
          <li key={f.title} className="flex w-full flex-col items-center justify-center gap-2.5 overflow-clip lg:w-px lg:flex-1">
            <Icon name={f.icon} className="text-ink" />
            <div className="flex flex-col items-center justify-center gap-1">
              <h3 className="type-quote text-center whitespace-pre text-ink">{f.title}</h3>
              <p className="type-body w-[120px] text-center text-ink">{f.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
