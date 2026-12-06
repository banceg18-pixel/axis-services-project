"use client";

import { useTranslations } from "next-intl";

type AuthClientError = { code?: string; status?: number; message?: string } | null | undefined;

/** Turns a Better Auth client error into a translated, user-facing message. */
export function useAuthError() {
  const t = useTranslations("auth.errors");
  return (error: AuthClientError): string | null => {
    if (!error) return null;
    if (error.status === 429) return t("TOO_MANY_REQUESTS");
    const code = error.code as Parameters<typeof t>[0] | undefined;
    if (code && t.has(code)) return t(code);
    return t("default");
  };
}
