import { getTranslations } from "next-intl/server";
import { SiteShell } from "@/components/layout/SiteShell";
import { BehindTheScenes } from "@/components/sections/BehindTheScenes";
import { Capabilities } from "@/components/sections/Capabilities";
import { FAQ, type FaqParams } from "@/components/sections/FAQ";
import { Features } from "@/components/sections/Features";
import { Hero } from "@/components/sections/Hero";
import { KeyFeatures } from "@/components/sections/KeyFeatures";
import { Locations } from "@/components/sections/Locations";
import { Pricing } from "@/components/sections/Pricing";
import { Process } from "@/components/sections/Process";
import { TrustedBy } from "@/components/sections/TrustedBy";
import { ClientMessages } from "@/i18n/ClientMessages";
import { getPublicCatalog } from "@/server/catalog";

// The catalog is read at request time but cached (tag "catalog", expired by
// every admin change), so the page stays fast without showing stale prices.
export const dynamic = "force-dynamic";

const list = (items: string[], conjunction: string, locale = "fr") =>
  new Intl.ListFormat(locale, { style: "long", type: conjunction === "or" ? "disjunction" : "conjunction" }).format(items);

export default async function Home() {
  const catalog = await getPublicCatalog("fr");
  const t = await getTranslations();

  const reminderDays = catalog.lifecycle.reminderDays;
  const faqParams: FaqParams = {
    durations: list(
      catalog.durations.map((d) => t("common.durationDays", { days: d.days })),
      "or",
    ),
    reminders: t("faq.reminderDays", {
      list: list(reminderDays.map(String), "and"),
      // « 7, 3 et 1 jours » : plural as soon as there are several reminders.
      count: reminderDays.length > 1 ? reminderDays.length : (reminderDays[0] ?? 1),
    }),
    grace: t("faq.graceDays", { days: catalog.lifecycle.graceDays }),
  };

  return (
    <ClientMessages scopes={["home"]}>
      <SiteShell>
        <Hero />
        <TrustedBy />
        <Features />
        <KeyFeatures />
        <Process />
        <BehindTheScenes />
        <Capabilities />
        <Locations locations={catalog.locations} />
        <Pricing offers={catalog.offers} durations={catalog.durations} defaultCurrency={catalog.defaultCurrency} />
        <FAQ params={faqParams} />
      </SiteShell>
    </ClientMessages>
  );
}
