// Sends orders and contact requests to the Laravel back office
// (Refonte/backoffice, POST /api/site/requests). They show up there under
// « Commandes » with the status Reçu.

export interface BackofficeRequest {
  type: "order" | "contact";
  ref: string;
  customer: { firstName: string; lastName?: string; email: string; phone?: string };
  items?: { name: string; sku?: string; url?: string; quantity: number; unitPrice: number }[];
  need?: string;
  message?: string;
  note?: string;
}

export const isBackofficeConfigured = () =>
  Boolean(process.env.BACKOFFICE_URL && process.env.BACKOFFICE_API_KEY);

/** Returns true when the back office stored the request. Never throws. */
export async function sendToBackoffice(req: BackofficeRequest): Promise<boolean> {
  if (!isBackofficeConfigured()) return false;
  try {
    const res = await fetch(`${process.env.BACKOFFICE_URL!.replace(/\/+$/, "")}/api/site/requests`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.BACKOFFICE_API_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(req),
      // A sleeping free-tier host can take ~1 min to wake; don't hold the visitor that long.
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("Back office refused request", req.ref, res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (e) {
    console.error("Back office unreachable", req.ref, e);
    return false;
  }
}
