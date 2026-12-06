import "server-only";
import type { ProviderCode } from "@prisma/client";
import { env } from "@/lib/env";
import { ContaboProvider } from "./contabo";
import { MockInfraProvider } from "./mock";
import { OvhProvider } from "./ovh";
import { InfraError, type ApiContext, type InfraProvider } from "./types";
import { VultrProvider } from "./vultr";

// Provider factory. PROVIDERS_MODE=mock: every catalog provider is simulated
// (nothing is created, nothing is paid). PROVIDERS_MODE=live: the real APIs;
// a provider without credentials is reported as not configured and never
// picked for a delivery.

class UnconfiguredProvider implements InfraProvider {
  readonly adminUsername = "Administrator";
  readonly passwordMode = "ours" as const;
  readonly automatic = false;

  constructor(readonly code: ProviderCode) {}

  private fail(): never {
    throw new InfraError(`Provider "${this.code}" is not configured (missing API credentials)`);
  }

  checkAvailability = async () => false;
  findServerByLabel = async () => null;
  createServer = async () => this.fail();
  getServer = async () => this.fail();
  checkRdp = async () => false;
  rebootServer = async () => this.fail();
  stopServer = async () => this.fail();
  startServer = async () => this.fail();
  deleteServer = async () => this.fail();
  getBalance = async () => this.fail();
  listPlans = async () => [];
}

export function getInfraProvider(code: ProviderCode, ctx: ApiContext = {}): InfraProvider {
  const config = env();
  if (config.PROVIDERS_MODE === "mock") return new MockInfraProvider(code, ctx);
  switch (code) {
    case "vultr":
      return config.VULTR_API_KEY ? new VultrProvider(config.VULTR_API_KEY, ctx) : new UnconfiguredProvider(code);
    case "contabo":
      return config.CONTABO_CLIENT_ID && config.CONTABO_CLIENT_SECRET && config.CONTABO_API_USER && config.CONTABO_API_PASSWORD
        ? new ContaboProvider(
            { clientId: config.CONTABO_CLIENT_ID, clientSecret: config.CONTABO_CLIENT_SECRET, user: config.CONTABO_API_USER, password: config.CONTABO_API_PASSWORD },
            ctx,
          )
        : new UnconfiguredProvider(code);
    case "ovh":
      return config.OVH_APPLICATION_KEY && config.OVH_APPLICATION_SECRET && config.OVH_CONSUMER_KEY
        ? new OvhProvider(
            {
              endpoint: config.OVH_ENDPOINT ?? "ovh-eu",
              applicationKey: config.OVH_APPLICATION_KEY,
              applicationSecret: config.OVH_APPLICATION_SECRET,
              consumerKey: config.OVH_CONSUMER_KEY,
            },
            ctx,
          )
        : new UnconfiguredProvider(code);
  }
}

/** Whether the provider can deliver automatically in the current mode (admin display). */
export function providerAutomation(code: ProviderCode): { automatic: boolean; configured: boolean } {
  const provider = getInfraProvider(code);
  return { automatic: provider.automatic, configured: !(provider instanceof UnconfiguredProvider) };
}

export { InfraError } from "./types";
export type { InfraProvider } from "./types";
