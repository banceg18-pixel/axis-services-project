// Single submission path for every form of the clone (footer/blog newsletter, home contact, Contact sales).
// With NEXT_PUBLIC_FORM_ENDPOINT: POST JSON there. Without: simulated success after a short delay.
// Never posts to Framer (the original targets api.framer.com/forms/v1/...).

export type FormPayload = { form: string; fields: Record<string, string> };

export const SIMULATED_DELAY_MS = 600;

export async function submitForm(payload: FormPayload, endpoint = process.env.NEXT_PUBLIC_FORM_ENDPOINT): Promise<void> {
  if (!endpoint) {
    await new Promise((r) => setTimeout(r, SIMULATED_DELAY_MS));
    return;
  }
  if (/(^|\.)framer\.(com|app|website)(\/|:|$)/i.test(new URL(endpoint, "http://localhost").hostname + "/"))
    throw new Error("submitForm: Framer endpoints are not allowed");
  const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error(`submitForm: HTTP ${res.status}`);
}
