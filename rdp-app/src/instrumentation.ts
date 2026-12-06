import type { Instrumentation } from "next";

// Error tracking without a third-party service (docs/RDPFLEX_SPEC.md §12,
// "Sentry ou équivalent"): every server error is written as one JSON line
// (collected by the host's logs) and the admins get an email, at most once
// every 10 minutes for the same error. A Sentry DSN can replace this later
// (docs/RUNBOOK.md).

const lastAlert = new Map<string, number>();
const ALERT_EVERY_MS = 10 * 60_000;

export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  const err = error as Error & { digest?: string };
  const entry = {
    level: "error",
    at: new Date().toISOString(),
    message: err.message,
    digest: err.digest,
    method: request.method,
    path: request.path,
    route: context.routePath,
    kind: context.routeType,
    stack: err.stack?.split("\n").slice(0, 8).join("\n"),
  };
  console.error(JSON.stringify(entry));

  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const key = `${context.routePath}:${err.message}`.slice(0, 300);
  const last = lastAlert.get(key) ?? 0;
  if (Date.now() - last < ALERT_EVERY_MS) return;
  lastAlert.set(key, Date.now());
  try {
    const { sendAdminAlert } = await import("@/server/notifications");
    await sendAdminAlert({
      title: `Erreur serveur — ${context.routePath}`,
      lines: [`${request.method} ${request.path}`, err.message, err.digest ? `Référence : ${err.digest}` : "", "Détail dans les journaux du serveur (JSON, niveau error)."].filter(Boolean),
    });
  } catch {
    // The alert must never hide the original error.
  }
};
