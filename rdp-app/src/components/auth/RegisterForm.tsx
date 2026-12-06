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

export function RegisterForm({ callbackUrl }: { callbackUrl: string }) {
  const t = useTranslations("auth.register");
  const toMessage = useAuthError();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(event.currentTarget);
    const { error: authError } = await authClient.signUp.email({
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
      // Where the link in the verification email lands.
      callbackURL: "/espace?verified=1",
    });
    if (authError) {
      setError(toMessage(authError));
      setPending(false);
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <AuthCard title={t("title")} subtitle={t("subtitle")}>
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <Field label={t("name")} name="name" type="text" autoComplete="name" required maxLength={80} placeholder={t("namePlaceholder")} />
        <Field label={t("email")} name="email" type="email" autoComplete="email" required />
        <Field
          label={t("password")}
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          hint={t("passwordHint")}
        />
        {error && <Notice tone="danger">{error}</Notice>}
        <SubmitButton pending={pending} pendingLabel={t("pending")}>
          {t("submit")}
        </SubmitButton>
      </form>
      <p className="type-caption text-center text-muted">
        {t("haveAccount")}{" "}
        <Link href={`/connexion?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-navy underline underline-offset-2">
          {t("signIn")}
        </Link>
      </p>
    </AuthCard>
  );
}
