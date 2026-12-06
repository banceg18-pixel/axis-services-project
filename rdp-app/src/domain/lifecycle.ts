// Life of a delivered RDP after delivery (docs/RDPFLEX_SPEC.md §7 and §8):
// expiry reminders, suspension at the end date, deletion at the end of the
// grace period. Pure and unit-tested; the worker applies the actions.

import type { OrderStatus } from "./order-state";

const DAY_MS = 86_400_000;

export type LifecycleSettings = {
  /** Reminders, in days before the end date (e.g. [7, 3, 1]). */
  reminderDays: number[];
  /** Days between the end date and the deletion at the provider. */
  gracePeriodDays: number;
};

export type LifecycleInput = {
  orderStatus: OrderStatus;
  expiresAt: Date;
  /** Reminders already sent for this end date (days before). */
  sentReminders: number[];
};

export type LifecycleAction =
  | { kind: "none" }
  /** `skip`: reminders that came due at the same time and are superseded by this one. */
  | { kind: "remind"; daysBefore: number; skip: number[] }
  | { kind: "suspend" }
  | { kind: "delete" };

export function deletionDate(expiresAt: Date, gracePeriodDays: number): Date {
  return new Date(expiresAt.getTime() + gracePeriodDays * DAY_MS);
}

/** Whole days left before the end date, rounded up (0 once expired). */
export function daysLeft(expiresAt: Date, now: Date): number {
  return Math.max(0, Math.ceil((expiresAt.getTime() - now.getTime()) / DAY_MS));
}

export function planLifecycle(input: LifecycleInput, now: Date, settings: LifecycleSettings): LifecycleAction {
  const t = now.getTime();
  const end = input.expiresAt.getTime();

  if (input.orderStatus === "active") {
    if (t >= end) return { kind: "suspend" };
    const due = [...new Set(settings.reminderDays)]
      .filter((d) => d > 0 && t >= end - d * DAY_MS && !input.sentReminders.includes(d))
      .sort((a, b) => a - b);
    if (due.length === 0) return { kind: "none" };
    // Only the most urgent reminder is sent (e.g. after a worker outage).
    return { kind: "remind", daysBefore: due[0], skip: due.slice(1) };
  }

  if (input.orderStatus === "suspended") {
    // A server suspended before its end date (dispute, abuse) is kept until then.
    if (t >= deletionDate(input.expiresAt, settings.gracePeriodDays).getTime()) return { kind: "delete" };
  }

  return { kind: "none" };
}
