// Pure helpers of the provisioning engine (docs/RDPFLEX_SPEC.md §7):
// Windows hostname, delivery deadlines, service end date, the customer-facing
// delivery steps and the .rdp connection file. Unit-tested.

import type { OrderStatus } from "./order-state";

const DAY_MS = 86_400_000;

/**
 * Windows computer name from the RDP name chosen by the customer: NetBIOS
 * rules (15 characters at most, letters, digits and hyphens, not only
 * digits, no hyphen at either end). Falls back to the order reference.
 */
export function windowsHostname(serverName: string | null | undefined, reference: string): string {
  const clean = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toUpperCase()
      .replace(/[^A-Z0-9-]+/g, "-")
      .replace(/-{2,}/g, "-")
      .slice(0, 15)
      .replace(/^-+|-+$/g, "");
  const fromName = serverName ? clean(serverName) : "";
  if (fromName && !/^\d+$/.test(fromName)) return fromName;
  const fromReference = clean(reference);
  return /^\d+$/.test(fromReference) || !fromReference ? `RDP-${fromReference}`.slice(0, 15) : fromReference;
}

/** An attempt at one provider failed when it is not ready within the delay. */
export function isAttemptTimedOut(startedAt: Date, now: Date, maxDeliveryMinutes: number): boolean {
  return now.getTime() - startedAt.getTime() > maxDeliveryMinutes * 60_000;
}

/** The rental period starts when the server is delivered, not when it is paid. */
export function serviceEnd(readyAt: Date, durationDays: number): Date {
  return new Date(readyAt.getTime() + durationDays * DAY_MS);
}

/** Steps shown to the customer while the order is being delivered. */
export const DELIVERY_STEPS = ["paid", "creating", "configuring", "verifying", "ready"] as const;
export type DeliveryStep = (typeof DELIVERY_STEPS)[number];

/** Index of the current delivery step, or null when the order is not being delivered. */
export function deliveryStepIndex(status: OrderStatus): number | null {
  switch (status) {
    case "paid":
      return 0;
    case "provisioning":
      return 1;
    case "configuring":
      return 2;
    case "verifying":
      return 3;
    case "active":
    case "suspended":
      return 4;
    default:
      return null;
  }
}

/** Orders the provisioning engine still has to move forward. */
export const IN_FLIGHT_STATUSES: readonly OrderStatus[] = ["paid", "provisioning", "configuring", "verifying"];

export type RdpFileInput = { host: string; port: number; username: string };

/**
 * Remote Desktop connection file (.rdp): address and user prefilled, never
 * the password. CRLF line endings, as written by mstsc.
 */
export function buildRdpFile({ host, port, username }: RdpFileInput): string {
  const address = port === 3389 ? host : `${host}:${port}`;
  return [
    `full address:s:${address}`,
    `username:s:${username}`,
    "prompt for credentials:i:1",
    "administrative session:i:1",
    "screen mode id:i:2",
    "use multimon:i:0",
    "session bpp:i:32",
    "authentication level:i:2",
    "enablecredsspsupport:i:1",
    "redirectclipboard:i:1",
    "autoreconnection enabled:i:1",
    "",
  ].join("\r\n");
}
