import "server-only";
import { providerFetch, tcpPortOpen } from "./api-log";
import {
  InfraError,
  type ApiContext,
  type CreateServerInput,
  type CreateServerResult,
  type InfraProvider,
  type InfraServerInfo,
  type ProviderBalance,
  type ProviderCatalogPlan,
} from "./types";

// Vultr API v2 (https://www.vultr.com/api/), Bearer API key. Billed by the
// hour: preferred for rentals under 30 days. Windows images get a random
// administrator password, returned once at creation (`default_password`):
// RDPFlex stores it (encrypted) and the first-boot script leaves it alone.
//
// NOT YET CALLED FOR REAL: to be validated with a test account before going
// live (docs/RDPFLEX_SPEC.md §13, phase 5 needs Chris's go-ahead).

const BASE = "https://api.vultr.com/v2";

type VultrInstance = {
  id: string;
  label: string;
  status: string; // pending | active | suspended | resizing
  power_status: string; // running | stopped
  server_status: string; // none | locked | installingbooting | isomounting | ok
  main_ip: string;
  v6_main_ip: string;
  default_password?: string;
};

type VultrOs = { id: number; name: string; family: string };
type VultrPlan = { id: string; vcpu_count: number; ram: number; disk: number; monthly_cost: number; type: string; locations: string[] };

let osCache: { at: number; list: VultrOs[] } | null = null;

const usable = (ip: string | undefined | null) => (ip && ip !== "0.0.0.0" && ip !== "::" ? ip : null);

export class VultrProvider implements InfraProvider {
  readonly code = "vultr" as const;
  readonly adminUsername = "Administrator";
  readonly passwordMode = "provider" as const;
  readonly automatic = true;

  constructor(
    private readonly apiKey: string,
    private readonly ctx: ApiContext = {},
  ) {}

  private async call<T>(operation: string, method: "GET" | "POST" | "DELETE" | "PATCH", path: string, body?: unknown, acceptStatus?: number[]) {
    return providerFetch<T>(this.code, this.ctx, {
      operation,
      method,
      url: `${BASE}${path}`,
      headers: { authorization: `Bearer ${this.apiKey}` },
      body,
      acceptStatus,
    });
  }

  /** Windows Server image id for a version ("2022", "2025"): Standard edition with desktop. */
  private async windowsOsId(version: string): Promise<number> {
    if (!osCache || Date.now() - osCache.at > 3_600_000) {
      const { data } = await this.call<{ os: VultrOs[] }>("listOs", "GET", "/os?per_page=500");
      osCache = { at: Date.now(), list: data.os };
    }
    const match = osCache.list.find((os) => os.family === "windows" && os.name.includes(version) && /standard/i.test(os.name) && !/core/i.test(os.name));
    if (!match) throw new InfraError(`No Windows Server ${version} image at Vultr`);
    return match.id;
  }

  async checkAvailability(regionCode: string, planCode: string): Promise<boolean> {
    const { data } = await this.call<{ available_plans: string[] }>("checkAvailability", "GET", `/regions/${encodeURIComponent(regionCode)}/availability`);
    return data.available_plans.includes(planCode);
  }

  async findServerByLabel(label: string): Promise<string | null> {
    const { data } = await this.call<{ instances: VultrInstance[] }>("findServerByLabel", "GET", `/instances?label=${encodeURIComponent(label)}`);
    return data.instances.find((i) => i.label === label)?.id ?? null;
  }

  async createServer(input: CreateServerInput): Promise<CreateServerResult> {
    const osId = await this.windowsOsId(input.windowsVersion);
    const { data } = await this.call<{ instance: VultrInstance }>("createServer", "POST", "/instances", {
      region: input.regionCode,
      plan: input.planCode,
      os_id: osId,
      label: input.label,
      hostname: input.hostname,
      user_data: Buffer.from(input.firstBootScript, "utf8").toString("base64"),
      enable_ipv6: true,
      backups: "disabled",
      activation_email: false,
      tags: ["rdpflex"],
    });
    if (!data.instance?.id) throw new InfraError("Vultr did not return an instance id");
    return { providerServerId: data.instance.id, username: this.adminUsername, password: data.instance.default_password };
  }

  async getServer(providerServerId: string): Promise<InfraServerInfo> {
    const { status, data } = await this.call<{ instance: VultrInstance }>("getServer", "GET", `/instances/${encodeURIComponent(providerServerId)}`, undefined, [404]);
    if (status === 404 || !data?.instance) return { state: "missing", ipv4: null, ipv6: null, osReady: false };
    const i = data.instance;
    const ipv4 = usable(i.main_ip);
    if (i.status === "pending") return { state: "pending", ipv4, ipv6: usable(i.v6_main_ip), osReady: false };
    if (i.power_status === "stopped") return { state: "stopped", ipv4, ipv6: usable(i.v6_main_ip), osReady: i.server_status === "ok" };
    return { state: ipv4 ? "running" : "pending", ipv4, ipv6: usable(i.v6_main_ip), osReady: i.server_status === "ok" };
  }

  checkRdp(target: { ipv4: string; port: number }): Promise<boolean> {
    return tcpPortOpen(target.ipv4, target.port);
  }

  async rebootServer(id: string): Promise<void> {
    await this.call("rebootServer", "POST", `/instances/${encodeURIComponent(id)}/reboot`);
  }

  async stopServer(id: string): Promise<void> {
    await this.call("stopServer", "POST", `/instances/${encodeURIComponent(id)}/halt`);
  }

  async startServer(id: string): Promise<void> {
    await this.call("startServer", "POST", `/instances/${encodeURIComponent(id)}/start`);
  }

  async deleteServer(id: string): Promise<void> {
    // Already gone: nothing left to bill.
    await this.call("deleteServer", "DELETE", `/instances/${encodeURIComponent(id)}`, undefined, [404]);
  }

  async getBalance(): Promise<ProviderBalance> {
    const { data } = await this.call<{ account: { balance: number; pending_charges: number } }>("getBalance", "GET", "/account");
    // Vultr reports prepaid credit as a negative balance; pending charges are not billed yet.
    return { amount: Math.round((-data.account.balance - data.account.pending_charges) * 100) / 100, currency: "USD" };
  }

  async listPlans(): Promise<ProviderCatalogPlan[]> {
    const { data } = await this.call<{ plans: VultrPlan[] }>("listPlans", "GET", "/plans?type=all&per_page=500");
    return data.plans.flatMap((p) =>
      p.locations.map((region) => ({
        planCode: p.id,
        regionCode: region,
        vcpu: p.vcpu_count,
        ramGb: Math.round(p.ram / 1024),
        diskGb: p.disk,
        cost: p.monthly_cost,
        currency: "USD",
        available: true,
      })),
    );
  }
}
