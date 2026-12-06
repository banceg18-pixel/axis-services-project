import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AbuseReportForm } from "@/components/legal/AbuseReportForm";
import { SiteShell } from "@/components/layout/SiteShell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("abuse");
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: { canonical: "/signaler-un-abus" } };
}

/** Public abuse report form (docs/RDPFLEX_SPEC.md §12). */
export default async function AbuseReportPage() {
  const t = await getTranslations("abuse");
  return (
    <SiteShell hideCta>
      <div className="w-full px-4 pt-[120px] pb-24 md:px-8">
        <div className="mx-auto flex w-full max-w-[640px] flex-col gap-8">
          <header className="flex flex-col gap-3">
            <h1 className="type-heading text-ink">{t("title")}</h1>
            <p className="type-body text-muted">{t("intro")}</p>
            <p className="type-caption text-subtle">{t("emailAlt")}</p>
          </header>
          <section className="relative border-[0.5px] border-line bg-white p-6">
            <AbuseReportForm />
          </section>
        </div>
      </div>
    </SiteShell>
  );
}
