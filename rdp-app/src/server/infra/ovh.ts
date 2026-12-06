import "server-only";
import { createHash } from "node:crypto";
import { providerFetch, tcpPortOpen } from "./api-log";
import { InfraError, type ApiContext, type CreateServerResult, type InfraProvider, type InfraServerInfo, type ProviderCatalogPlan } from "./types";

// OVHcloud API (https://api.ovh.com/), signed requests (application key and
// secret + consumer key). VPS billed by the month.
//
// NOT AUTOMATIC (docs/RDPFLEX_SPEC.md §7): a VPS is ordered through a
// shopping cart paid from the OVHcloud account, there is no API to set or
// read the Windows administrator password (OVHcloud emails it to the account
// owner) and no first-boot user data. Following the spec, OVHcloud is kept
// out of automatic delivery; the adapter manages servers created by hand
// (status, reboot, power, end of contract) so they can be followed in the
// admin. Alternative to study: OVHcloud Public Cloud (OpenStack API, hourly
// billing, Windows images with cloudbase-init).

const ENDPOINTS: Record<string, string> = {
  "ovh-eu": "https://eu.api.ovh.com/1.0",
  "ovh-ca": "https://ca.api.ovh.com/1.0",
  "ovh-us": "https://api.us.ovhcloud.com/1.0",
};

export type OvhCredentials = { endpoint: string; applicationKey: string; applicationSecret: string; consumerKey: string };

/** OVHcloud request signature: "$1$" + SHA-1 of secret+consumer+method+url+body+timestamp. */
export function ovhSignature(input: { applicationSecret: string; consumerKey: string; method: string; url: string; body: string; timestamp: number }): string {
  const raw = [input.applicationSecret, input.consumerKey, input.method, input.url, input.body, String(input.timestamp)].join("+");
  return `$1$${createHash("sha1").update(raw).digest("hex")}`;
}

type OvhVps = { name: string; state: string; displayName?: string };

let clockDelta: { at: number; seconds: number } | null = null;

export class OvhProvider implements InfraProvider {
  readonly code = "ovh" as const;
  readonly adminUsername = "Administrator";
  readonly passwordMode = "provider" as const;
  readonly automatic = false;
  private readonly base: string;

  constructor(
    private readonly credentials: OvhCredentials,
    private readonly ctx: ApiContext = {},
  ) {
    const base = ENDPOINTS[credentials.endpoint];
    if (!base) throw new InfraError(`Unknown OVHcloud endpoint "${credentials.endpoint}"`);
    this.base = base;
  }

  /** Signed requests must carry the API's clock: the difference is measured once an hour. */
  private async timestamp(): Promise<number> {
    if (!clockDelta || Date.now() - clockDelta.at > 3_600_000) {
      const { data } = await providerFetch<number>(this.code, this.ctx, { operation: "time", method: "GET", url: `${this.base}/auth/time` });
      clockDelta = { at: Date.now(), seconds: Number(data) - Math.floor(Date.now() / 1000) };
    }
    return Math.floor(Date.now() / 1000) + clockDelta.seconds;
  }

  private async call<T>(operation: string, method: "GET" | "POST" | "PUT" | "DELETE", path: string, body?: unknown, acceptStatus?: number[]) {
    const url = `${this.base}${path}`;
    const payload = body === undefined ? "" : JSON.stringify(body);
    const timestamp = await this.timestamp();
    return providerFetch<T>(this.code, this.ctx, {
      operation,
      method,
      url,
      headers: {
        "x-ovh-application": this.credentials.applicationKey,
        "x-ovh-consumer": this.credentials.consumerKey,
        "x-ovh-timestamp": String(timestamp),
        "x-ovh-signature": ovhSignature({ ...this.credentials, method, url, body: payload, timestamp }),
        ...(payload ? { "content-type": "application/json" } : {}),
      },
      ...(payload ? { rawBody: payload } : {}),
      acceptStatus,
    });
  }

  async checkAvailability(): Promise<boolean> {
    return false;
  }

  async findServerByLabel(): Promise<string | null> {
    return null;
  }

  async createServer(): Promise<CreateServerResult> {
    throw new InfraError("OVHcloud VPS are not ordered automatically (no API for the Windows password): order by hand");
  }

  async getServer(serviceName: string): Promise<InfraServerInfo> {
    const path = `/vps/${encodeURIComponent(serviceName)}`;
    const vps = await this.call<OvhVps>("getServer", "GET", path, undefined, [404]);
    if (vps.status === 404) return { state: "missing", ipv4: null, ipv6: null, osReady: false };
    const ips = await this.call<string[]>("getServerIps", "GET", `${path}/ips`);
    const ipv4 = ips.data.find((ip) => ip.includes(".")) ?? null;
    const ipv6 = ips.data.find((ip) => ip.includes(":")) ?? null;
    const state = vps.data.state;
    if (state === "running") return { state: "running", ipv4, ipv6, osReady: true };
    if (state === "stopped") return { state: "stopped", ipv4, ipv6, osReady: true };
    if (state === "maintenance" || state === "rescued") return { state: "error", ipv4, ipv6, osReady: false };
    return { state: "pending", ipv4, ipv6, osReady: false };
  }

  checkRdp(target: { ipv4: string; port: number }): Promise<boolean> {
    return tcpPortOpen(target.ipv4, target.port);
  }

  async rebootServer(serviceName: string): Promise<void> {
    await this.call("rebootServer", "POST", `/vps/${encodeURIComponent(serviceName)}/reboot`);
  }

  async stopServer(serviceName: string): Promise<void> {
    await this.call("stopServer", "POST", `/vps/${encodeURIComponent(serviceName)}/stop`);
  }

  async startServer(serviceName: string): Promise<void> {
    await this.call("startServer", "POST", `/vps/${encodeURIComponent(serviceName)}/start`);
  }

  /** End of contract: no renewal, deletion by OVHcloud at the end of the paid month; powered off meanwhile. */
  async deleteServer(serviceName: string): Promise<void> {
    await this.stopServer(serviceName).catch(() => undefined);
    await this.call("deleteServer", "PUT", `/vps/${encodeURIComponent(serviceName)}/serviceInfos`, {
      renew: { automatic: false, deleteAtExpiration: true, forced: false },
    });
  }

  async getBalance(): Promise<null> {
    // Billed on the payment method of the account: no prepaid balance to watch.
    return null;
  }

  async listPlans(): Promise<ProviderCatalogPlan[]> {
    return [];
  }
}
