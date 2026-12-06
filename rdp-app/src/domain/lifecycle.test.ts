import { describe, expect, it } from "vitest";
import { daysLeft, deletionDate, planLifecycle } from "./lifecycle";

const settings = { reminderDays: [7, 3, 1], gracePeriodDays: 3 };
const expiresAt = new Date("2026-11-05T10:00:00Z");
const at = (iso: string) => new Date(iso);

describe("planLifecycle", () => {
  it("does nothing long before the end date", () => {
    expect(planLifecycle({ orderStatus: "active", expiresAt, sentReminders: [] }, at("2026-10-20T10:00:00Z"), settings)).toEqual({ kind: "none" });
  });

  it("sends each reminder once, on its day", () => {
    const d7 = at("2026-10-29T10:00:00Z");
    expect(planLifecycle({ orderStatus: "active", expiresAt, sentReminders: [] }, d7, settings)).toEqual({ kind: "remind", daysBefore: 7, skip: [] });
    expect(planLifecycle({ orderStatus: "active", expiresAt, sentReminders: [7] }, d7, settings)).toEqual({ kind: "none" });
    const d3 = at("2026-11-02T10:00:00Z");
    expect(planLifecycle({ orderStatus: "active", expiresAt, sentReminders: [7] }, d3, settings)).toEqual({ kind: "remind", daysBefore: 3, skip: [] });
    const d1 = at("2026-11-04T12:00:00Z");
    expect(planLifecycle({ orderStatus: "active", expiresAt, sentReminders: [7, 3] }, d1, settings)).toEqual({ kind: "remind", daysBefore: 1, skip: [] });
  });

  it("only sends the most urgent reminder after an outage", () => {
    expect(planLifecycle({ orderStatus: "active", expiresAt, sentReminders: [] }, at("2026-11-04T12:00:00Z"), settings)).toEqual({
      kind: "remind",
      daysBefore: 1,
      skip: [3, 7],
    });
  });

  it("suspends at the end date", () => {
    expect(planLifecycle({ orderStatus: "active", expiresAt, sentReminders: [7, 3, 1] }, expiresAt, settings)).toEqual({ kind: "suspend" });
  });

  it("deletes at the end of the grace period, not before", () => {
    const suspended = { orderStatus: "suspended" as const, expiresAt, sentReminders: [] };
    expect(planLifecycle(suspended, at("2026-11-08T09:59:59Z"), settings)).toEqual({ kind: "none" });
    expect(planLifecycle(suspended, at("2026-11-08T10:00:00Z"), settings)).toEqual({ kind: "delete" });
  });

  it("keeps a server suspended early (dispute, abuse) until its end date plus grace", () => {
    expect(planLifecycle({ orderStatus: "suspended", expiresAt, sentReminders: [] }, at("2026-10-20T10:00:00Z"), settings)).toEqual({ kind: "none" });
  });

  it("ignores other statuses", () => {
    expect(planLifecycle({ orderStatus: "deleted", expiresAt, sentReminders: [] }, at("2027-01-01T00:00:00Z"), settings)).toEqual({ kind: "none" });
  });
});

describe("dates", () => {
  it("computes the deletion date and the days left", () => {
    expect(deletionDate(expiresAt, 3).toISOString()).toBe("2026-11-08T10:00:00.000Z");
    expect(daysLeft(expiresAt, at("2026-11-04T12:00:00Z"))).toBe(1);
    expect(daysLeft(expiresAt, at("2026-10-06T10:00:00Z"))).toBe(30);
    expect(daysLeft(expiresAt, at("2026-12-01T00:00:00Z"))).toBe(0);
  });
});
