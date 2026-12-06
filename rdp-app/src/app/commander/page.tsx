import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AccountAuth, AccountDetails } from "@/components/funnel/AccountStep";
import { CityStep } from "@/components/funnel/CityStep";
import { ConfigurationStep } from "@/components/funnel/ConfigurationStep";
import { DurationStep } from "@/components/funnel/DurationStep";
import { FunnelLiveProvider } from "@/components/funnel/FunnelLive";
import { Stepper, type StepperItem } from "@/components/funnel/Stepper";
import { SummaryPanel, type SummaryData } from "@/components/funnel/SummaryPanel";
import { SiteShell } from "@/components/layout/SiteShell";
import { Notice } from "@/components/ui/Notice";
import { countryOptions } from "@/domain/countries";
import { FUNNEL_STEPS, funnelHref, parseFunnelParams } from "@/domain/funnel";
import { CURRENCIES } from "@/domain/money";
import { cn } from "@/lib/cn";
import { prisma } from "@/lib/db";
import { resolveFunnel } from "@/server/funnel";
import { getCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("funnel");
  return { title: t("metaTitle"), robots: { index: false } };
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Order funnel, steps 1 to 4 (docs/RDPFLEX_SPEC.md §4). The state lives in the URL. */
export default async function CommanderPage({ searchParams }: { searchParams: SearchParams }) {
  const state = parseFunnelParams(await searchParams);
  const [{ view }, user, t] = await Promise.all([resolveFunnel(state), getCurrentUser(), getTranslations("funnel")]);

  if (view.maintenance) {
    return (
      <SiteShell hideCta>
        <div className="w-full px-4 pt-[120px] pb-24 md:px-8">
          <div className="mx-auto w-full max-w-[640px]">
            <Notice tone="warning" title={t("maintenanceTitle")}>
              {t("maintenanceBody")}
            </Notice>
          </div>
        </div>
      </SiteShell>
    );
  }

  const stepIndex = FUNNEL_STEPS.indexOf(view.step);
  const stepper: StepperItem[] = [
    ...FUNNEL_STEPS.map((step) => ({ key: step, label: t(`steps.${step}`), href: funnelHref(view.state, { step }) })),
    { key: "recap", label: t("steps.recap") },
    { key: "paiement", label: t("steps.paiement") },
  ];

  const offer = view.offers.find((o) => o.slug === view.state.offerSlug) ?? null;
  const cityMin = view.cities.length > 0 ? Math.min(...view.cities.map((c) => c.shownAmount)) : null;
  const summary: SummaryData = {
    currency: view.currency,
    offerName: view.request?.offerName ?? null,
    isCustom: view.state.mode === "custom",
    resources: view.request
      ? { vcpu: view.request.vcpu, ramGb: view.request.ramGb, diskGb: view.request.diskGb, windowsVersion: view.request.windowsVersion }
      : null,
    city: view.city ? { name: view.city.city, flag: view.city.flag } : null,
    durations: view.city?.durations ?? [],
    fromAmount: view.city ? Math.min(...view.city.durations.map((d) => d.amount)) : (cityMin ?? offer?.fromAmount ?? null),
  };

  let step: React.ReactNode;
  if (view.step === "configuration") {
    step = (
      <ConfigurationStep
        state={view.state}
        currency={view.currency}
        offers={view.offers}
        shapes={view.shapes}
        customFromPrices={view.customFromPrices}
      />
    );
  } else if (view.step === "ville") {
    step = <CityStep state={view.state} currency={view.currency} cities={view.cities} />;
  } else if (view.step === "duree" && view.city) {
    const shortSomewhere = view.cities.some((c) => c.durations.some((d) => d.days < 30));
    const shortHere = view.city.durations.some((d) => d.days < 30);
    step = (
      <DurationStep state={view.state} currency={view.currency} durations={view.city.durations} shortRentalsElsewhere={shortSomewhere && !shortHere} />
    );
  } else if (user) {
    const profile = await prisma.user.findUnique({ where: { id: user.id }, select: { billingCountry: true } });
    step = (
      <section className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h2 className="type-title text-ink">{t("account.title")}</h2>
          <p className="type-body text-muted">{t("account.subtitleSignedIn")}</p>
        </header>
        <AccountDetails state={view.state} email={user.email} billingCountry={profile?.billingCountry ?? null} countries={countryOptions("fr")} />
      </section>
    );
  } else {
    step = (
      <section className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h2 className="type-title text-ink">{t("account.title")}</h2>
          <p className="type-body text-muted">{t("account.subtitleSignedOut")}</p>
        </header>
        <AccountAuth returnTo={funnelHref(view.state, { step: "compte" })} />
      </section>
    );
  }

  return (
    <SiteShell hideCta>
      <div className="w-full px-4 pt-[120px] pb-32 md:px-8 lg:pb-24">
        <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8">
          <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h1 className="type-heading text-ink">{t("title")}</h1>
            <div className="flex flex-col items-start gap-1 md:items-end">
              <div role="group" aria-label={t("currency.label")} className="flex border-[0.5px] border-line">
                {CURRENCIES.map((c) => (
                  <Link
                    key={c}
                    href={funnelHref(view.state, { currency: c })}
                    aria-current={c === view.currency ? "true" : undefined}
                    className={cn(
                      "type-button px-4 py-2 text-[12px] transition-colors",
                      c === view.currency ? "bg-night text-white" : "bg-white text-ink hover:bg-surface-2",
                    )}
                  >
                    {c}
                  </Link>
                ))}
              </div>
              <span className="type-caption text-subtle">{t("currency.hint")}</span>
            </div>
          </header>
          <Stepper items={stepper} current={stepIndex} label={t("stepper")} />
          <FunnelLiveProvider initialDays={view.duration?.days ?? null}>
            <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
              <div className="min-w-0">{step}</div>
              <SummaryPanel data={summary} />
            </div>
          </FunnelLiveProvider>
        </div>
      </div>
    </SiteShell>
  );
}
