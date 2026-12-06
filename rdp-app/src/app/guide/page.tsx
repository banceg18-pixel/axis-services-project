import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { SiteShell } from "@/components/layout/SiteShell";
import { Button } from "@/components/ui/Button";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { Notice } from "@/components/ui/Notice";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("guide");
  return { title: t("metaTitle"), description: t("metaDescription"), alternates: { canonical: "/guide" } };
}

const PLATFORMS = ["windows", "apple", "android", "linux"] as const;
/** Motion design video of each platform section (video 5). */
const VIDEOS: Partial<Record<(typeof PLATFORMS)[number] | "after", string>> = { windows: "guide-windows", apple: "guide-mobile" };

/** Numbered steps with the site's square mono markers. */
function Steps({ items }: { items: string[] }) {
  return (
    <ol className="flex flex-col gap-4">
      {items.map((item, i) => (
        <li key={item} className="flex gap-4">
          <span aria-hidden className="type-label flex size-6 shrink-0 items-center justify-center border-[0.5px] border-ink bg-white text-ink">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="type-body pt-0.5 text-muted">{item}</span>
        </li>
      ))}
    </ol>
  );
}

/** Public connection guide (docs/RDPFLEX_SPEC.md §8), linked from the "RDP ready" email. */
export default async function GuidePage() {
  const t = await getTranslations("guide");
  const sections = [...PLATFORMS, "after"] as const;
  return (
    <SiteShell>
      <div className="w-full px-4 pt-[120px] pb-24 md:px-8">
        <div className="mx-auto flex w-full max-w-[860px] flex-col gap-12">
          <header className="flex flex-col gap-4">
            <p className="type-label text-subtle">{t("eyebrow")}</p>
            <h1 className="type-display text-ink">{t("title")}</h1>
            <p className="type-lead max-w-[680px] text-muted">{t("intro")}</p>
          </header>

          <section className="grid gap-6 border-[0.5px] border-line bg-white p-6 md:grid-cols-[1fr_1fr] md:p-8">
            <div className="flex flex-col gap-4">
              <h2 className="type-title text-ink">{t("needTitle")}</h2>
              <ul className="flex flex-col gap-2">
                {(t.raw("need") as string[]).map((item) => (
                  <li key={item} className="type-body flex gap-3 text-muted">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 bg-night" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <nav aria-label={t("toc")} className="flex flex-col gap-2 border-t-[0.5px] border-line pt-6 md:border-t-0 md:border-l-[0.5px] md:pt-0 md:pl-6">
              <p className="type-label text-subtle">{t("toc")}</p>
              {sections.map((key) => (
                <a key={key} href={`#${key}`} className="type-body text-ink underline-offset-4 hover:underline">
                  {t(`${key}.title`)}
                </a>
              ))}
              <a href="#aide" className="type-body text-ink underline-offset-4 hover:underline">
                {t("trouble.title")}
              </a>
            </nav>
          </section>

          {sections.map((key) => (
            <section key={key} id={key} className="flex scroll-mt-28 flex-col gap-5 border-t-[0.5px] border-line pt-10">
              <h2 className="type-heading text-ink">{t(`${key}.title`)}</h2>
              {VIDEOS[key] && (
                <div className="relative w-full">
                  <LoopVideo name={VIDEOS[key] as string} label={t(`${key}.videoLabel`)} sizes="(min-width: 900px) 860px, 100vw" />
                  <span aria-hidden className="pointer-events-none absolute inset-0 border-[0.5px] border-line" />
                </div>
              )}
              <Steps items={t.raw(`${key}.steps`) as string[]} />
            </section>
          ))}

          <Notice tone="warning" title={t("rules.title")}>
            <p>{t("rules.body")}</p>
            <Link href="/utilisation-acceptable" className="underline underline-offset-2">
              {t("rules.link")}
            </Link>
          </Notice>

          <section id="aide" className="flex scroll-mt-28 flex-col gap-5 border-t-[0.5px] border-line pt-10">
            <h2 className="type-heading text-ink">{t("trouble.title")}</h2>
            <ul className="flex flex-col gap-3">
              {(t.raw("trouble.items") as string[]).map((item) => (
                <li key={item} className="type-body flex gap-3 text-muted">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 bg-night" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col items-start gap-4 border-[0.5px] border-line bg-surface p-6 md:p-8">
            <h2 className="type-title text-ink">{t("support.title")}</h2>
            <p className="type-body text-muted">{t("support.body")}</p>
            <Button href="/espace/support" variant="secondary" size="small">
              {t("support.cta")}
            </Button>
          </section>
        </div>
      </div>
    </SiteShell>
  );
}
