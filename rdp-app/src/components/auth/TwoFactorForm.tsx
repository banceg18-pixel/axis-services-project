"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { AuthCard } from "./AuthCard";
import { useAuthError } from "./useAuthError";

/** Second step of sign-in when two-factor authentication is enabled. */
export function TwoFactorForm({ callbackUrl }: { callbackUrl: string }) {
  const t = useTranslations("auth.twoFactor");
  const toMessage = useAuthError();
  const router = useRouter();
  const [useBackup, setUseBackup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(event.currentTarget);
    const code = String(form.get("code") ?? "").replace(/\s/g, "");
    const trustDevice = form.get("trustDevice") === "on";
    const { error: authError } = useBackup
      ? await authClient.twoFactor.verifyBackupCode({ code, trustDevice })
      : await authClient.twoFactor.verifyTotp({ code, trustDevice });
    if (authError) {
      setError(toMessage(authError));
      setPending(false);
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <AuthCard title={t("title")} subtitle={useBackup ? t("backupSubtitle") : t("subtitle")}>
      <form onSubmit={onSubmit} className="flex flex-col gap-5" key={useBackup ? "backup" : "totp"}>
        <Field
          label={useBackup ? t("backupCode") : t("code")}
          name="code"
          type="text"
          required
          autoFocus
          autoComplete="one-time-code"
          inputMode={useBackup ? "text" : "numeric"}
          pattern={useBackup ? undefined : "[0-9 ]{6,7}"}
          className="font-mono tracking-[0.2em]"
        />
        <Checkbox name="trustDevice" label={t("trustDevice")} />
        {error && <Notice tone="danger">{error}</Notice>}
        <SubmitButton pending={pending} pendingLabel={t("pending")}>
          {t("submit")}
        </SubmitButton>
      </form>
      <button
        type="button"
        onClick={() => {
          setUseBackup(!useBackup);
          setError(null);
        }}
        className="type-caption cursor-pointer text-center text-navy underline underline-offset-2"
      >
        {useBackup ? t("useApp") : t("useBackup")}
      </button>
    </AuthCard>
  );
}
