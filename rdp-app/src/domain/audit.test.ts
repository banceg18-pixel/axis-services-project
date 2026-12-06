import { describe, expect, it } from "vitest";
import { auditDiff } from "./audit";

describe("auditDiff", () => {
  it("keeps only changed fields", () => {
    const diff = auditDiff(
      { id: "o1", name: { fr: "Basique" }, minVcpu: 4, active: true, updatedAt: new Date(1) },
      { id: "o1", name: { fr: "Essentiel" }, minVcpu: 4, active: false, updatedAt: new Date(2) },
    );
    expect(diff).toEqual({
      before: { name: { fr: "Basique" }, active: true },
      after: { name: { fr: "Essentiel" }, active: false },
    });
  });

  it("normalizes decimals and dates", () => {
    const decimal = (n: number) => ({ toNumber: () => n });
    const diff = auditDiff({ rate: decimal(1.09) }, { rate: decimal(1.1) });
    expect(diff).toEqual({ before: { rate: 1.09 }, after: { rate: 1.1 } });
  });

  it("records full snapshots on creation, without secrets", () => {
    const diff = auditDiff(null, { id: "u1", email: "a@b.c", password: "hash", createdAt: new Date(0) });
    expect(diff).toEqual({ before: null, after: { id: "u1", email: "a@b.c" } });
  });
});
