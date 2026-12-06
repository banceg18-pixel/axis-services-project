"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { funnelParams, type FunnelState } from "@/domain/funnel";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { cn } from "@/lib/cn";
import { createQuoteAction, type QuoteFormState } from "@/server/quotes";

const legalLink = (href: string) =>
  function LegalLink(chunks: React.ReactNode) {
    return (
      <a href={href} target="_blank" rel="noopener" className="text-navy underline underline-offset-2">
        {chunks}
      </a>
    );
  };

/** Signed out: create an account or sign in, then come back to this step. */
export function AccountAuth({ returnTo }: { returnTo: string }) {
  const t = useTranslations("funnel.account");
  const [tab, setTab] = useState<"register" | "login">("register");
  return (
    <div className="flex flex-col gap-5">
      <div role="tablist" aria-label={t("title")} className="flex border-[0.5px] border-line">
        {(["register", "login"] as const).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "type-nav flex-1 px-4 py-3 transition-colors",
              tab === key ? "bg-night text-white" : "cursor-pointer bg-white text-ink hover:bg-surface-2",
            )}
          >
            {key === "register" ? t("tabRegister") : t("tabLogin")}
          </button>
        ))}
      </div>
      <div role="tabpanel">{tab === "register" ? <RegisterForm callbackUrl={returnTo} /> : <LoginForm callbackUrl={returnTo} />}</div>
    </div>
  );
}

/** Signed in: billing country, optional RDP name, acceptance of the terms; freezes the quote. */
export function AccountDetails({
  state,
  email,
  billingCountry,
  countries,
}: {
  state: FunnelState;
  email: string;
  billingCountry: string | null;
  countries: Array<{ value: string; label: string }>;
}) {
  const t = useTranslations("funnel.account");
  const tf = useTranslations("funnel");
  const [result, action, pending] = useActionState<QuoteFormState, FormData>(createQuoteAction, { status: "idle" });
  const e = result.errors ?? {};
  const hidden = [...funnelParams({ ...state, step: undefined }).entries()];
  // Submitted through a transition so React does not clear the form when the server returns errors.
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => action(form));
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {hidden.map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <p className="type-body text-muted">{t("signedInAs", { email })}</p>
      <Select
        label={t("billingCountry")}
        name="billingCountry"
        defaultValue={billingCountry ?? ""}
        required
        error={e.billingCountry}
        options={[{ value: "", label: t("chooseCountry") }, ...countries]}
      />
      <Field label={t("serverName")} name="serverName" maxLength={15} autoComplete="off" hint={t("serverNameHint")} error={e.serverName} />
      <div className="flex flex-col gap-3">
        <Checkbox name="acceptTerms" required error={e.acceptTerms} label={t.rich("acceptTerms", { link: legalLink("/cgv") })} />
        <Checkbox name="acceptAup" required error={e.acceptAup} label={t.rich("acceptAup", { link: legalLink("/utilisation-acceptable") })} />
      </div>
      {result.status === "error" && result.message && <Notice tone="danger">{result.message}</Notice>}
      <div className="flex flex-col-reverse items-stretch gap-3 md:flex-row md:items-center md:justify-between">
        <Link href={`/commander?${funnelParams({ ...state, step: "duree" }).toString()}`} className="type-caption-regular text-center text-navy underline underline-offset-2">
          {tf("back")}
        </Link>
        <SubmitButton pending={pending} pendingLabel={t("pending")} className="md:w-auto">
          {t("submit")}
        </SubmitButton>
      </div>
    </form>
  );
}
