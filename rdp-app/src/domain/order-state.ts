// Order state machine (docs/RDPFLEX_SPEC.md §7). Every status change goes
// through `assertTransition`; the server records each transition with a
// timestamp in server_events (src/server/order-state.ts).

export const ORDER_STATUSES = [
  "draft",
  "quoted",
  "awaiting_payment",
  "paid",
  "provisioning",
  "configuring",
  "verifying",
  "active",
  "suspended",
  "deleted",
  "failed",
  "refunded",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/**
 * Allowed transitions. Notes:
 * - awaiting_payment → quoted: the Stripe session expired or was abandoned; the customer can pay again.
 * - configuring / verifying → provisioning: the next provider is tried (same city, then same country).
 * - paid → failed: no provider can deliver the configuration at all.
 * - active / suspended / deleted → refunded: refund decided by an admin.
 * - provisioning / configuring / verifying → refunded: refund (admin, dispute) during the delivery;
 *   the server being created is then released at the provider.
 */
export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  draft: ["quoted"],
  quoted: ["awaiting_payment"],
  awaiting_payment: ["paid", "quoted"],
  paid: ["provisioning", "failed", "refunded"],
  provisioning: ["configuring", "failed", "refunded"],
  configuring: ["verifying", "provisioning", "failed", "refunded"],
  verifying: ["active", "provisioning", "failed", "refunded"],
  active: ["suspended", "deleted", "refunded"],
  suspended: ["active", "deleted", "refunded"],
  deleted: ["refunded"],
  failed: ["refunded"],
  refunded: [],
};

/** Statuses in which the customer has paid and a server is (being) delivered. */
export const PAID_STATUSES: readonly OrderStatus[] = ["paid", "provisioning", "configuring", "verifying", "active", "suspended"];

export class InvalidTransitionError extends Error {
  constructor(
    readonly from: OrderStatus,
    readonly to: OrderStatus,
  ) {
    super(`Invalid order transition: ${from} → ${to}`);
    this.name = "InvalidTransitionError";
  }
}

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_TRANSITIONS[from].includes(to);
}

export function assertTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransition(from, to)) throw new InvalidTransitionError(from, to);
}

export function isTerminal(status: OrderStatus): boolean {
  return ORDER_TRANSITIONS[status].length === 0;
}
