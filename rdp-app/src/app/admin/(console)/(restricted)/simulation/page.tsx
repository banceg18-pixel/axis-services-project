import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/AdminShell";
import { adminButton } from "@/components/admin/Buttons";
import { MockProviderForm, RunLifecycleForm } from "@/components/admin/forms/SimulationForms";
import { Notice } from "@/components/ui/Notice";
import { env } from "@/lib/env";
import { setClockAction } from "@/server/admin/simulation-actions";
import { currentTime } from "@/server/clock";
import { getSetting, simulationAllowed } from "@/server/settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Simulation" };

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Paris" });

const CLOCK_STEPS = [
  { hours: 1, label: "+1 heure" },
  { hours: 24, label: "+1 jour" },
  { hours: 24 * 3, label: "+3 jours" },
  { hours: 24 * 7, label: "+7 jours" },
  { hours: 24 * 30, label: "+30 jours" },
];

/** Test bench for the whole order life (outside production only). */
export default async function SimulationPage() {
  if (!simulationAllowed()) notFound();
  const config = env();
  const [mock, offset, now] = await Promise.all([getSetting("simulation.mockProvider"), getSetting("simulation.clockOffsetHours"), currentTime()]);

  return (
    <>
      <PageHeader
        title="Simulation"
        description="Banc d'essai du cycle complet sans dépenser d'argent : fournisseurs simulés, horloge avancée, cycle de vie à la demande. Page absente en production."
      />
      <Notice tone="info">
        Modes actuels : paiements <strong>{config.PAYMENTS_MODE}</strong>, fournisseurs <strong>{config.PROVIDERS_MODE}</strong>, e-mails{" "}
        <strong>{config.EMAIL_TRANSPORT}</strong>. Le worker (<code>npm run worker</code>, lancé par <code>npm run dev</code>) applique ces réglages en quelques
        secondes.
      </Notice>

      <MockProviderForm value={mock} />

      <section className="flex flex-col gap-4 border-[0.5px] border-line bg-white p-6">
        <div className="flex flex-col gap-1">
          <h2 className="type-title text-ink">Horloge simulée</h2>
          <p className="type-body text-subtle">
            Avance l&apos;heure de la plateforme (rappels, échéances, suspension, suppression) sans toucher à l&apos;horloge du serveur. Décalage actuel :{" "}
            <strong className="text-ink">{offset} h</strong>.
          </p>
          <p className="type-body text-ink" data-testid="simulated-now">
            Heure de la plateforme : {dateFormat.format(now)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {CLOCK_STEPS.map((step) => (
            <form key={step.hours} action={setClockAction}>
              <input type="hidden" name="op" value="add" />
              <input type="hidden" name="hours" value={step.hours} />
              <button type="submit" className={adminButton.secondary}>
                {step.label}
              </button>
            </form>
          ))}
          <form action={setClockAction}>
            <input type="hidden" name="op" value="reset" />
            <button type="submit" className={adminButton.primary}>
              Revenir à l&apos;heure réelle
            </button>
          </form>
        </div>
      </section>

      <section className="flex flex-col gap-4 border-[0.5px] border-line bg-white p-6">
        <div className="flex flex-col gap-1">
          <h2 className="type-title text-ink">Cycle de vie</h2>
          <p className="type-body text-subtle">
            Le worker l&apos;exécute chaque minute : rappels J-7, J-3, J-1, suspension à l&apos;échéance, suppression après le délai de grâce, puis
            remise en cohérence avec les fournisseurs. Ce bouton l&apos;exécute tout de suite.
          </p>
        </div>
        <RunLifecycleForm />
      </section>
    </>
  );
}
