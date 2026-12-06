"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { AuthCard } from "./AuthCard";
import { useAuthError } from "./useAuthError";

export function ForgotPasswordForm() {
  const t = useTranslations("auth.forgot");
  const toMessage = useAuthError();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(event.currentTarget);
    const { error: authError } = await authClient.requestPasswordReset({
      email: String(form.get("email") ?? "").trim(),
      redirectTo: "/reinitialiser-mot-de-passe",
    });
    setPending(false);
    // Same message whether or not the account exists; only rate limiting is reported.
    if (authError?.status === 429) setError(toMessage(authError));
    else setSent(true);
  }

  return (
    <AuthCard title={t("title")} subtitle={sent ? undefined : t("subtitle")}>
      {sent ? (
        <Notice tone="success">{t("sent")}</Notice>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <Field label={t("email")} name="email" type="email" autoComplete="email" required />
          {error && <Notice tone="danger">{error}</Notice>}
          <SubmitButton pending={pending} pendingLabel={t("pending")}>
            {t("submit")}
          </SubmitButton>
        </form>
      )}
      <Link href="/connexion" className="type-caption text-center text-navy underline underline-offset-2">
        {t("back")}
      </Link>
    </AuthCard>
  );
}
