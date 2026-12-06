import { getTranslations } from "next-intl/server";
import { SiteShell } from "@/components/layout/SiteShell";
import { Notice } from "@/components/ui/Notice";
import { legalLinks, type LegalKey } from "@/data/site";
import { legalFr } from "@/content/legal/fr";
import { cn } from "@/lib/cn";

/** Version date of the legal templates (shown on every page). */
const LEGAL_VERSION_DATE = new Date("2026-10-06T00:00:00Z");

/** Shared layout of the four legal pages: draft banner, local navigation, sections. */
export async function LegalPage({ page }: { page: LegalKey }) {
  const t = await getTranslations("legal");
  const tSite = await getTranslations("site");
  const doc = legalFr[page];
  return (
    <SiteShell hideCta>
      <div className="w-full px-4 pt-[120px] pb-24 md:px-8">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-8">
          <nav aria-label={tSite("legalNav")} className="flex flex-wrap gap-x-5 gap-y-2">
            {legalLinks.map((l) => (
              <a
                key={l.key}
                href={l.href}
                aria-current={l.key === page ? "page" : undefined}
                className={cn("type-caption-regular underline-offset-4", l.key === page ? "text-ink underline" : "text-subtle hover:text-ink")}
              >
                {t(`pages.${l.key}`)}
              </a>
            ))}
          </nav>
          <header className="flex flex-col gap-3">
            <h1 className="type-heading text-ink">{t(`pages.${page}`)}</h1>
            <p className="type-caption text-subtle">
              {t("updated", { date: new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(LEGAL_VERSION_DATE) })}
            </p>
          </header>
          <Notice tone="warning">{t("draftBanner")}</Notice>
          <p className="type-lead text-muted">{doc.intro}</p>
          {doc.sections.map((section) => (
            <section key={section.title} className="flex flex-col gap-3 border-t-[0.5px] border-line pt-6">
              <h2 className="type-title text-ink">{section.title}</h2>
              {section.paragraphs.map((p, i) => (
                <p key={i} className="type-body-15 text-muted">
                  {p}
                </p>
              ))}
              {section.list && (
                <ul className="flex list-disc flex-col gap-1.5 pl-5">
                  {section.list.map((item) => (
                    <li key={item} className="type-body-15 text-muted">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          <p className="type-caption border-t-[0.5px] border-line pt-6 text-subtle">{t("credits")}</p>
        </div>
      </div>
    </SiteShell>
  );
}

export async function legalMetadata(page: LegalKey) {
  const t = await getTranslations("legal");
  return { title: `${t(`pages.${page}`)} — RDPFlex` };
}
