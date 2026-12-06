// Single entry point for the contact form. Posts JSON to NEXT_PUBLIC_FORM_ENDPOINT when set,
// otherwise simulates success after a short delay (no data leaves the browser). Never posts to Framer.
export type FormFields = Record<string, string>;

export async function submitForm(data: FormFields): Promise<void> {
  const endpoint = process.env.NEXT_PUBLIC_FORM_ENDPOINT;
  if (!endpoint) {
    await new Promise((r) => setTimeout(r, 1200));
    return;
  }
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Form endpoint responded ${res.status}`);
}
