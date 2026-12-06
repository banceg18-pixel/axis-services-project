import { useTranslations } from "next-intl";
import { REGIONS, type Region } from "@/domain/regions";
import type { PublicLocation } from "@/server/catalog";
import { reveal } from "@/lib/motion";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";
import { Flag } from "@/components/ui/Flag";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LoopVideo } from "@/components/ui/LoopVideo";

/**
 * Cities where a server can be ordered, read from the catalog (never
 * hard-coded), under the motion design map (video 4).
 */
export function Locations({ locations }: { locations: PublicLocation[] }) {
  const t = useTranslations("locations");
  if (locations.length === 0) return null;
  const groups = REGIONS.map((region) => ({ region, cities: locations.filter((l) => l.region === region) })).filter(
    (g): g is { region: Region; cities: PublicLocation[] } => g.cities.length > 0,
  );
  const hasShort = locations.some((l) => l.shortRentals);

  return (
    <Section id="locations" label={t("label")}>
      <SectionHeading title={t("title")} description={t("description")} />
      <Reveal from={reveal.fadeUp50} className="flex w-full max-w-[1200px] flex-col gap-4 px-3 md:px-4">
        <div className="relative w-full">
          <LoopVideo name="locations" label={t("videoLabel")} />
          <span aria-hidden className="pointer-events-none absolute inset-0 border-[0.5px] border-line" />
        </div>
        <p className="type-label text-center text-muted">{t("count", { count: locations.length })}</p>
        <div className="grid w-full grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <article
              key={group.region}
              className="relative flex flex-col gap-4 bg-surface p-[22px] after:pointer-events-none after:absolute after:inset-0 after:border after:border-solid after:border-line after:content-['']"
            >
              <h3 className="type-lead text-ink">{t(`regions.${group.region}`)}</h3>
              <ul className="flex flex-col">
                {group.cities.map((city) => (
                  <li key={city.slug} className="flex items-center justify-between gap-3 border-t-[0.5px] border-line py-2.5 first:border-t-0">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Flag emoji={city.flag} className="text-[18px]" />
                      <span className="flex min-w-0 flex-col">
                        <span className="type-body-15 truncate text-ink">{city.city}</span>
                        <span className="type-caption text-subtle">{city.countryName}</span>
                      </span>
                    </span>
                    {city.shortRentals && <StatusBadge tone="info">{t("shortRentals")}</StatusBadge>}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        {hasShort && <p className="type-caption text-center text-subtle">{t("shortRentalsLegend")}</p>}
      </Reveal>
    </Section>
  );
}
