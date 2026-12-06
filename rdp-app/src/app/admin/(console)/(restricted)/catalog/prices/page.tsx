import { PageHeader } from "@/components/admin/AdminShell";
import { ToggleForm, adminButton } from "@/components/admin/Buttons";
import { OverrideForm } from "@/components/admin/forms/InlineForms";
import { EmptyRow, Table, Td, Th } from "@/components/admin/Table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { localize } from "@/domain/localized";
import { formatMoney, formatPercent, isCurrency, type Currency } from "@/domain/money";
import { deleteOverrideAction } from "@/server/admin/catalog-actions";
import { Flag } from "@/components/ui/Flag";
import { loadPricingContext, priceGrid } from "@/server/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Prix et marges" };

const selectClass = "type-body border-[0.5px] border-line bg-white px-3 py-2";

export default async function PricesPage({
  searchParams,
}: {
  searchParams: Promise<{ offer?: string; duration?: string; currency?: string }>;
}) {
  const sp = await searchParams;
  const ctx = await loadPricingContext();
  const offers = ctx.offers.filter((o) => o.active);
  const durations = ctx.durations.filter((d) => d.active);
  const offer = offers.find((o) => o.id === sp.offer) ?? offers[0];
  const duration = durations.find((d) => d.id === sp.duration) ?? durations.find((d) => d.days === 30) ?? durations[0];
  const currency: Currency = isCurrency(sp.currency) ? sp.currency : ctx.settings["pricing.defaultCurrency"];
  const rows = offer && duration ? priceGrid(ctx, { offerId: offer.id, durationId: duration.id, currencies: [currency] }) : [];
  const providers = new Map(ctx.providers.map((p) => [p.code, p]));
  const alert = ctx.settings["pricing.marginAlertPercent"];

  return (
    <>
      <PageHeader
        title="Prix et marges"
        description={`Prix calculé pour chaque ville avec le plan que la sélection livrerait en premier. Marge estimée = prix − frais de paiement − coût fournisseur ; alerte sous ${alert} %. Un prix forcé l'emporte sur le calcul.`}
      />

      <form method="get" className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">
          <span className="type-caption text-subtle">Offre</span>
          <select name="offer" defaultValue={offer?.id} className={selectClass}>
            {offers.map((o) => (
              <option key={o.id} value={o.id}>
                {localize(o.name)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="type-caption text-subtle">Durée</span>
          <select name="duration" defaultValue={duration?.id} className={selectClass}>
            {durations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.days} jour{d.days > 1 ? "s" : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="type-caption text-subtle">Devise</span>
          <select name="currency" defaultValue={currency} className={selectClass}>
            <option value="EUR">EUR</option>
            <option value="USD">USD</option>
          </select>
        </label>
        <button type="submit" className={adminButton.secondary}>
          Afficher
        </button>
      </form>

      <Table caption="Prix par ville">
        <thead>
          <tr>
            <Th>Ville</Th>
            <Th>Plan retenu (interne)</Th>
            <Th className="text-right">Coût</Th>
            <Th className="text-right">Prix calculé</Th>
            <Th>Prix forcé ({currency})</Th>
            <Th className="text-right">Prix client</Th>
            <Th className="text-right">Marge</Th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && <EmptyRow colSpan={7}>Aucune combinaison active.</EmptyRow>}
          {rows.map((r) => {
            const q = r.quote;
            const plan = q?.ranked[0]?.plan;
            return (
              <tr key={r.location.id}>
                <Td>
                  <Flag countryCode={r.location.countryCode} className="mr-1.5" />
                  {localize(r.location.city)}
                </Td>
                <Td>
                  {plan ? (
                    <span className="flex flex-col">
                      <span>
                        {providers.get(plan.providerCode)?.code} · <span className="font-mono text-[12px]">{plan.planCode}</span>
                      </span>
                      <span className="type-caption text-subtle">
                        {plan.vcpu} vCPU · {plan.ramGb} Go · {plan.diskGb} Go · {q!.ranked.length} candidat{q!.ranked.length > 1 ? "s" : ""}
                      </span>
                    </span>
                  ) : (
                    <StatusBadge>Indisponible pour cette durée</StatusBadge>
                  )}
                </Td>
                <Td className="text-right tabular-nums">{q ? formatMoney(q.price.cost, currency) : "—"}</Td>
                <Td className="text-right tabular-nums">{q ? formatMoney(q.price.computedAmount, currency) : "—"}</Td>
                <Td>
                  {q && (
                    <div className="flex items-center gap-3">
                      <OverrideForm
                        key={r.override?.amount ?? "none"}
                        offerId={r.offer.id}
                        locationId={r.location.id}
                        durationId={r.duration.id}
                        currency={currency}
                        current={r.override ? (r.override.amount / 100).toFixed(2).replace(".", ",") : null}
                      />
                      {r.override && <ToggleForm action={deleteOverrideAction} hidden={{ id: r.override.id }} label="Retirer" />}
                    </div>
                  )}
                </Td>
                <Td className="text-right font-normal tabular-nums">{q ? formatMoney(q.price.amount, currency) : "—"}</Td>
                <Td className="text-right">
                  {q ? (
                    <span className="flex flex-col items-end gap-1">
                      <span className="tabular-nums">
                        {formatMoney(q.price.margin, currency)} ({formatPercent(q.price.marginPercent)})
                      </span>
                      {q.price.margin < 0 ? (
                        <StatusBadge tone="danger">Vente à perte</StatusBadge>
                      ) : q.price.belowAlert ? (
                        <StatusBadge tone="warning">Marge faible</StatusBadge>
                      ) : null}
                    </span>
                  ) : (
                    "—"
                  )}
                </Td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </>
  );
}
