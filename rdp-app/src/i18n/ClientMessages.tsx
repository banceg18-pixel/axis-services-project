import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";
import { CLIENT_SCOPES, type ClientScope } from "./client-scopes";

/** Passes the browser only the translations of the given scopes (src/i18n/client-scopes.ts). */
export async function ClientMessages({ scopes = [], children }: { scopes?: ClientScope[]; children: ReactNode }) {
  const messages = await getMessages();
  const names = new Set<string>([...CLIENT_SCOPES.base, ...scopes.flatMap((s) => CLIENT_SCOPES[s])]);
  const picked = Object.fromEntries(Object.entries(messages).filter(([key]) => names.has(key)));
  return <NextIntlClientProvider messages={picked}>{children}</NextIntlClientProvider>;
}
