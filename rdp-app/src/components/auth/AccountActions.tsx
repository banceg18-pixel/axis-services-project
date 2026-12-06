"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Notice } from "@/components/ui/Notice";
import { useAuthError } from "./useAuthError";

export function LogoutButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await authClient.signOut();
        router.push("/");
        router.refresh();
      }}
      className="type-button w-auto cursor-pointer border-[0.5px] border-line bg-white px-8 py-3.5 text-ink transition-colors hover:bg-surface-2 disabled:opacity-60"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

/** Banner shown until the email address is verified, with a resend button. */
export function VerifyEmailNotice({ email, callbackURL }: { email: string; callbackURL: string }) {
  const t = useTranslations("account");
  const toMessage = useAuthError();
  const [state, setState] = useState<"idle" | "pending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  return (
    <Notice tone="warning" title={t("verifyTitle")}>
      <p>{t("verifyBody", { email })}</p>
      {state === "sent" ? (
        <p className="mt-2">{t("verifySent")}</p>
      ) : (
        <button
          type="button"
          disabled={state === "pending"}
          onClick={async () => {
            setState("pending");
            setError(null);
            const { error: authError } = await authClient.sendVerificationEmail({ email, callbackURL });
            if (authError) {
              setError(toMessage(authError));
              setState("idle");
            } else setState("sent");
          }}
          className="mt-2 cursor-pointer underline underline-offset-2 disabled:opacity-60"
        >
          {t("verifyResend")}
        </button>
      )}
      {error && <p className="mt-2">{error}</p>}
    </Notice>
  );
}
