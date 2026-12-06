// Free configurator (docs/RDPFLEX_SPEC.md §5): real tiers built from the
// active provider plans, chosen in cascade (vCPU → memory → storage →
// Windows version). An option is only offered if at least one plan has
// every resource >= the selection, so an impossible combination is never
// proposed.

export type PlanShape = {
  vcpu: number;
  ramGb: number;
  diskGb: number;
  windowsVersions: string[];
};

export type ConfigChoice = {
  vcpu: number;
  ramGb: number;
  diskGb: number;
  windowsVersion: string;
};

export type ConfiguratorOptions = {
  vcpu: number[];
  ramGb: number[];
  diskGb: number[];
  windowsVersion: string[];
  /** The choice made valid: a value that is no longer offered falls back to the smallest one. */
  choice: ConfigChoice | null;
};

const sortedNumbers = (values: number[]) => [...new Set(values)].sort((a, b) => a - b);

function pick<T>(options: T[], wanted: T | undefined): T | undefined {
  return wanted !== undefined && options.includes(wanted) ? wanted : options[0];
}

export function configuratorOptions(shapes: PlanShape[], wanted: Partial<ConfigChoice> = {}): ConfiguratorOptions {
  const vcpuOptions = sortedNumbers(shapes.map((s) => s.vcpu));
  const vcpu = pick(vcpuOptions, wanted.vcpu);
  if (vcpu === undefined) return { vcpu: [], ramGb: [], diskGb: [], windowsVersion: [], choice: null };

  const byCpu = shapes.filter((s) => s.vcpu >= vcpu);
  const ramOptions = sortedNumbers(byCpu.map((s) => s.ramGb));
  const ramGb = pick(ramOptions, wanted.ramGb) as number;

  const byRam = byCpu.filter((s) => s.ramGb >= ramGb);
  const diskOptions = sortedNumbers(byRam.map((s) => s.diskGb));
  const diskGb = pick(diskOptions, wanted.diskGb) as number;

  const byDisk = byRam.filter((s) => s.diskGb >= diskGb);
  const windowsOptions = [...new Set(byDisk.flatMap((s) => s.windowsVersions))].sort();
  const windowsVersion = pick(windowsOptions, wanted.windowsVersion) as string;

  return {
    vcpu: vcpuOptions,
    ramGb: ramOptions,
    diskGb: diskOptions,
    windowsVersion: windowsOptions,
    choice: { vcpu, ramGb, diskGb, windowsVersion },
  };
}
