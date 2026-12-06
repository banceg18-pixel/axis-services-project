import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { ProviderCode } from "@prisma/client";
import { getSetting } from "@/server/settings";
import { logApiCall } from "./api-log";
import { InfraError, type ApiContext, type CreateServerInput, type CreateServerResult, type InfraProvider, type InfraServerInfo, type ProviderCatalogPlan } from "./types";

// Simulated provider (PROVIDERS_MODE=mock): stands in for every provider of
// the catalog, costs nothing, and follows the delays and failures set in
// /admin/simulation. Stateless: the creation time is encoded in the server id,
// so a worker restart does not lose simulated servers. Its calls are logged
// like real ones (method "MOCK") so the admin timeline looks the same.

type Simulation = Awaited<ReturnType<typeof simulation>>;

const simulation = () => getSetting("simulation.mockProvider");

const PREFIX = "mock";

function createdAt(providerServerId: string): number | null {
  const [prefix, , ts] = providerServerId.split("-");
  const value = Number(ts);
  return prefix === PREFIX && Number.isFinite(value) ? value : null;
}

/** Documentation addresses (RFC 5737 / RFC 3849): never routable. */
function fakeAddresses(providerServerId: string) {
  const digest = createHash("sha256").update(providerServerId).digest();
  return { ipv4: `203.0.113.${(digest[0] % 250) + 2}`, ipv6: `2001:db8::${digest.readUInt16BE(1).toString(16)}` };
}

export class MockInfraProvider implements InfraProvider {
  readonly adminUsername = "Administrator";
  readonly passwordMode = "ours";
  readonly automatic = true;

  constructor(
    readonly code: ProviderCode,
    private readonly ctx: ApiContext = {},
  ) {}

  private async call<T>(operation: string, request: unknown, run: (sim: Simulation) => T | Promise<T>): Promise<T> {
    const started = performance.now();
    const sim = await simulation();
    try {
      const result = await run(sim);
      await logApiCall({
        providerCode: this.code,
        ctx: this.ctx,
        operation,
        method: "MOCK",
        url: `mock://${this.code}/${operation}`,
        requestBody: request,
        responseStatus: 200,
        responseBody: result ?? null,
        durationMs: performance.now() - started,
      });
      return result;
    } catch (e) {
      await logApiCall({
        providerCode: this.code,
        ctx: this.ctx,
        operation,
        method: "MOCK",
        url: `mock://${this.code}/${operation}`,
        requestBody: request,
        responseStatus: 500,
        durationMs: performance.now() - started,
        error: e instanceof Error ? e.message : String(e),
      });
      throw e;
    }
  }

  checkAvailability(regionCode: string, planCode: string): Promise<boolean> {
    return this.call("checkAvailability", { regionCode, planCode }, (sim) => !sim.unavailableProviders.includes(this.code));
  }

  async findServerByLabel(): Promise<string | null> {
    return null;
  }

  createServer(input: CreateServerInput): Promise<CreateServerResult> {
    const { password: _password, firstBootScript: _script, ...request } = input;
    return this.call("createServer", { ...request, password: "***", firstBootScript: "***" }, (sim) => {
      if (sim.failingProviders.includes(this.code)) throw new InfraError("Simulated failure: the provider refused the creation");
      return { providerServerId: `${PREFIX}-${this.code}-${Date.now()}-${randomBytes(4).toString("hex")}`, username: this.adminUsername };
    });
  }

  getServer(providerServerId: string): Promise<InfraServerInfo> {
    return this.call("getServer", { providerServerId }, (sim) => {
      const created = createdAt(providerServerId);
      if (created === null) return { state: "missing" as const, ipv4: null, ipv6: null, osReady: false };
      const elapsed = (Date.now() - created) / 1000;
      if (elapsed < sim.createSeconds) return { state: "pending" as const, ipv4: null, ipv6: null, osReady: false };
      return { state: "running" as const, ...fakeAddresses(providerServerId), osReady: elapsed >= sim.createSeconds + sim.configureSeconds };
    });
  }

  checkRdp(target: { providerServerId: string; ipv4: string; port: number }): Promise<boolean> {
    return this.call("checkRdp", target, (sim) => {
      const created = createdAt(target.providerServerId);
      return created !== null && (Date.now() - created) / 1000 >= sim.createSeconds + sim.configureSeconds + sim.verifySeconds;
    });
  }

  rebootServer(providerServerId: string): Promise<void> {
    return this.call("rebootServer", { providerServerId }, () => undefined);
  }

  stopServer(providerServerId: string): Promise<void> {
    return this.call("stopServer", { providerServerId }, () => undefined);
  }

  startServer(providerServerId: string): Promise<void> {
    return this.call("startServer", { providerServerId }, () => undefined);
  }

  deleteServer(providerServerId: string): Promise<void> {
    return this.call("deleteServer", { providerServerId }, () => undefined);
  }

  getBalance() {
    return this.call("getBalance", null, () => ({ amount: 250, currency: this.code === "vultr" ? "USD" : "EUR" }));
  }

  async listPlans(): Promise<ProviderCatalogPlan[]> {
    // The simulated catalog is the seeded one: nothing to sync.
    return [];
  }
}
