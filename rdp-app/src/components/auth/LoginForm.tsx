"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { AuthCard } from "./AuthCard";
import { useAuthError } from "./useAuthError";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const t = useTranslations("auth.login");
  const toMessage = useAuthError();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(event.currentTarget);
    const { data, error: authError } = await authClient.signIn.email({
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    });
    if (authError) {
      setError(toMessage(authError));
      setPending(false);
      return;
    }
    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
      router.push(`/connexion/2fa?callbackUrl=${encodeURIComponent(callbackUrl)}`);
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <AuthCard title={t("title")} subtitle={t("subtitle")}>
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <Field label={t("email")} name="email" type="email" autoComplete="email" required placeholder={t("emailPlaceholder")} />
        <Field label={t("password")} name="password" type="password" autoComplete="current-password" required />
        <Link href="/mot-de-passe-oublie" className="type-caption -mt-2 self-end text-navy underline underline-offset-2">
          {t("forgot")}
        </Link>
        {error && <Notice tone="danger">{error}</Notice>}
        <SubmitButton pending={pending} pendingLabel={t("pending")}>
          {t("submit")}
        </SubmitButton>
      </form>
      <p className="type-caption text-center text-muted">
        {t("noAccount")}{" "}
        <Link href={`/inscription?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-navy underline underline-offset-2">
          {t("createAccount")}
        </Link>
      </p>
    </AuthCard>
  );
}
