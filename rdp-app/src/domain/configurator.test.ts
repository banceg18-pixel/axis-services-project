import { describe, expect, it } from "vitest";
import { configuratorOptions, type PlanShape } from "./configurator";

const shapes: PlanShape[] = [
  { vcpu: 2, ramGb: 4, diskGb: 80, windowsVersions: ["2022", "2025"] },
  { vcpu: 4, ramGb: 8, diskGb: 75, windowsVersions: ["2022", "2025"] },
  { vcpu: 4, ramGb: 8, diskGb: 160, windowsVersions: ["2022"] },
  { vcpu: 8, ramGb: 24, diskGb: 200, windowsVersions: ["2022", "2025"] },
];

describe("configuratorOptions", () => {
  it("lists every real vCPU tier and picks the smallest by default", () => {
    const o = configuratorOptions(shapes);
    expect(o.vcpu).toEqual([2, 4, 8]);
    expect(o.choice).toEqual({ vcpu: 2, ramGb: 4, diskGb: 75, windowsVersion: "2022" });
  });

  it("only offers memory available on plans with enough vCPU", () => {
    const o = configuratorOptions(shapes, { vcpu: 8 });
    expect(o.ramGb).toEqual([24]);
    expect(o.diskGb).toEqual([200]);
  });

  it("cascades storage and Windows versions from the previous choices", () => {
    const o = configuratorOptions(shapes, { vcpu: 4, ramGb: 8, diskGb: 160 });
    expect(o.diskGb).toEqual([75, 160, 200]);
    // 4/8/160 only has 2022, but 8/24/200 also qualifies (>= every resource) and has 2025.
    expect(o.windowsVersion).toEqual(["2022", "2025"]);
  });

  it("replaces a choice that is no longer possible", () => {
    const o = configuratorOptions(shapes, { vcpu: 8, ramGb: 4, diskGb: 80 });
    expect(o.choice).toEqual({ vcpu: 8, ramGb: 24, diskGb: 200, windowsVersion: "2022" });
  });

  it("never proposes a combination without a plan", () => {
    const o = configuratorOptions(shapes, { vcpu: 4, ramGb: 24 });
    for (const disk of o.diskGb) {
      expect(shapes.some((s) => s.vcpu >= 4 && s.ramGb >= 24 && s.diskGb >= disk)).toBe(true);
    }
  });

  it("returns nothing when there is no plan", () => {
    expect(configuratorOptions([]).choice).toBeNull();
  });
});
