"use client";

import { useTranslations } from "next-intl";
import { startTransition, useActionState, type FormEvent } from "react";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";
import { reportAbusePublicAction, type AbuseFormState } from "@/server/abuse-actions";

const idle: AbuseFormState = { status: "idle" };

export function AbuseReportForm() {
  const t = useTranslations("abuse");
  const [state, dispatch, pending] = useActionState(reportAbusePublicAction, idle);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => dispatch(form));
  };
  if (state.status === "success") return <Notice tone="success">{state.message}</Notice>;
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label={t("ip")} name="ip" required inputMode="decimal" hint={t("ipHint")} error={state.errors?.ip} />
      <Field label={t("email")} name="email" type="email" autoComplete="email" hint={t("emailHint")} error={state.errors?.email} />
      <Textarea label={t("description")} name="description" rows={6} required hint={t("descriptionHint")} error={state.errors?.description} />
      {/* Hidden from people, filled by bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Site web
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state.status === "error" && state.message && <Notice tone="danger">{state.message}</Notice>}
      <SubmitButton pending={pending} pendingLabel={t("sending")} className="md:w-auto md:self-start">
        {t("send")}
      </SubmitButton>
    </form>
  );
}
