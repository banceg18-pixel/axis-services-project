"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { saveDurationAction, saveFxRateAction, saveOverrideAction } from "@/server/admin/catalog-actions";
import { adminButton } from "../Buttons";
import { useActionForm } from "./FormParts";

const inputClass =
  "type-body w-24 border-[0.5px] border-line bg-white px-2 py-1.5 text-ink outline-none focus:border-periwinkle aria-[invalid=true]:border-danger-fg";

function InlineMessage({ text, tone }: { text?: string; tone: "success" | "error" }) {
  if (!text) return null;
  return <span className={`type-caption ${tone === "success" ? "text-success-fg" : "text-danger-fg"}`}>{text}</span>;
}

/** One editable duration (or an empty row to add one). */
export function DurationRowForm({
  duration,
}: {
  duration: { id: string; days: number; discountPercent: number; active: boolean; sortOrder: number } | null;
}) {
  const { state, onSubmit, pending, errors } = useActionForm(saveDurationAction);
  const firstError = Object.values(errors)[0];
  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-4 border-b-[0.5px] border-line px-4 py-3 last:border-b-0">
      {duration && <input type="hidden" name="id" value={duration.id} />}
      <input type="hidden" name="sortOrder" value={duration?.sortOrder ?? 0} />
      <label className="flex items-center gap-2">
        <span className="type-caption text-subtle">Jours</span>
        <input name="days" type="number" min={1} max={365} required defaultValue={duration?.days} aria-invalid={!!errors.days} className={inputClass} />
      </label>
      <label className="flex items-center gap-2">
        <span className="type-caption text-subtle">Remise (%)</span>
        <input name="discountPercent" inputMode="decimal" defaultValue={duration?.discountPercent ?? 0} aria-invalid={!!errors.discountPercent} className={inputClass} />
      </label>
      <Checkbox name="active" label="Active" defaultChecked={duration?.active ?? true} />
      <button type="submit" disabled={pending} className={adminButton.secondary}>
        {pending ? "…" : duration ? "Enregistrer" : "Ajouter"}
      </button>
      <InlineMessage text={state.status === "error" ? firstError ?? state.message : state.message} tone={state.status === "error" ? "error" : "success"} />
    </form>
  );
}

/** Forced price for one offer × city × duration × currency. */
export function OverrideForm({
  offerId,
  locationId,
  durationId,
  currency,
  current,
}: {
  offerId: string;
  locationId: string;
  durationId: string;
  currency: string;
  /** Current forced price in major units, if any. */
  current: string | null;
}) {
  const { state, onSubmit, pending, errors } = useActionForm(saveOverrideAction);
  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2">
      <input type="hidden" name="offerId" value={offerId} />
      <input type="hidden" name="locationId" value={locationId} />
      <input type="hidden" name="durationId" value={durationId} />
      <input type="hidden" name="currency" value={currency} />
      <input
        name="amount"
        inputMode="decimal"
        placeholder="—"
        defaultValue={current ?? ""}
        aria-label="Prix forcé"
        aria-invalid={!!errors.amount}
        className={inputClass}
      />
      <button type="submit" disabled={pending} className={adminButton.quiet}>
        {pending ? "…" : "Forcer"}
      </button>
      {state.status === "error" && <InlineMessage text={errors.amount ?? state.message} tone="error" />}
    </form>
  );
}

export function FxRateForm({ rate }: { rate: number }) {
  const { state, onSubmit, pending, errors } = useActionForm(saveFxRateAction);
  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2">
        <span className="type-body text-ink">1 EUR =</span>
        <input name="rate" inputMode="decimal" required defaultValue={rate} aria-invalid={!!errors.rate} className={inputClass} />
        <span className="type-body text-ink">USD</span>
      </label>
      <button type="submit" disabled={pending} className={adminButton.primary}>
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>
      <InlineMessage text={errors.rate ?? state.message} tone={state.status === "error" ? "error" : "success"} />
    </form>
  );
}
