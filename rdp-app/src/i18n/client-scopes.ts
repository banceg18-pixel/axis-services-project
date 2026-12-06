/**
 * Translations sent to the browser. Only client components need them, so
 * each part of the site gets the namespaces its client components use, not
 * the whole of messages/fr.json (≈ 50 KB in every page otherwise). Server
 * components read every message on the server and are not affected.
 * Adding `useTranslations("x")` to a client component: add "x" to its scope.
 */
export const CLIENT_SCOPES = {
  /** Header, mobile menu, shared labels, email verification notice. */
  base: ["common", "site", "account"],
  home: ["features", "faq", "pricing", "process"],
  funnel: ["funnel", "order", "auth"],
  auth: ["auth"],
  space: ["space"],
  abuse: ["abuse"],
  admin: ["auth", "abuse"],
} as const;

export type ClientScope = Exclude<keyof typeof CLIENT_SCOPES, "base">;
