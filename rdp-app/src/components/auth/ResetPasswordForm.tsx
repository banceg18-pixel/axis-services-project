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

export function ResetPasswordForm({ token }: { token: string | null }) {
  const t = useTranslations("auth.reset");
  const toMessage = useAuthError();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!token) {
    return (
      <AuthCard title={t("title")}>
        <Notice tone="danger">{t("invalidLink")}</Notice>
        <Link href="/mot-de-passe-oublie" className="type-caption text-center text-navy underline underline-offset-2">
          {t("requestNew")}
        </Link>
      </AuthCard>
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password !== String(form.get("confirm") ?? "")) {
      setError(t("mismatch"));
      return;
    }
    setPending(true);
    const { error: authError } = await authClient.resetPassword({ newPassword: password, token: token as string });
    setPending(false);
    if (authError) setError(toMessage(authError));
    else setDone(true);
  }

  return (
    <AuthCard title={t("title")} subtitle={done ? undefined : t("subtitle")}>
      {done ? (
        <>
          <Notice tone="success">{t("success")}</Notice>
          <Link href="/connexion" className="type-button flex items-center justify-center bg-night px-8 py-3.5 text-white">
            {t("toLogin")}
          </Link>
        </>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <Field label={t("password")} name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
          <Field label={t("confirm")} name="confirm" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
          {error && <Notice tone="danger">{error}</Notice>}
          <SubmitButton pending={pending} pendingLabel={t("pending")}>
            {t("submit")}
          </SubmitButton>
        </form>
      )}
    </AuthCard>
  );
}
