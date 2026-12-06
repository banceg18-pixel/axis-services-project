// What the customer sees of an order's life in the customer space: a short
// status with its badge tone, and which actions are open. Delivery details
// (provider, attempts) never show here.

import type { OrderStatus } from "./order-state";

export type CustomerStatus = "awaiting" | "delivering" | "active" | "suspended" | "deleted" | "failed" | "refunded";
export type Tone = "neutral" | "success" | "warning" | "danger" | "info";

export function customerStatus(status: OrderStatus): CustomerStatus {
  switch (status) {
    case "draft":
    case "quoted":
    case "awaiting_payment":
      return "awaiting";
    case "paid":
    case "provisioning":
    case "configuring":
    case "verifying":
      return "delivering";
    case "active":
      return "active";
    case "suspended":
      return "suspended";
    case "deleted":
      return "deleted";
    case "failed":
      return "failed";
    case "refunded":
      return "refunded";
  }
}

export const CUSTOMER_TONE: Record<CustomerStatus, Tone> = {
  awaiting: "neutral",
  delivering: "info",
  active: "success",
  suspended: "warning",
  deleted: "neutral",
  failed: "danger",
  refunded: "neutral",
};

/** An RDP can be renewed while it exists (active, or suspended before deletion). */
export function canRenew(status: OrderStatus, disputed: boolean): boolean {
  return (status === "active" || status === "suspended") && !disputed;
}

/** Access details (IP, password, .rdp file, reboot) are only given for a running server. */
export function canUseAccess(status: OrderStatus): boolean {
  return status === "active";
}

/** Shown in "Mes RDP" (current ones), the others go to "RDP terminés" or "Commandes à finaliser". */
export function isCurrentRdp(status: OrderStatus): boolean {
  const s = customerStatus(status);
  return s === "delivering" || s === "active" || s === "suspended";
}
