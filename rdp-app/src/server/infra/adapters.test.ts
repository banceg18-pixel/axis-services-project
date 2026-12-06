import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Live provider adapters against a fake fetch: request shapes, status
// mapping, and secrets never written to the API journal. No network call.

const logs: Array<Record<string, unknown>> = [];
vi.mock("@/lib/db", () => ({
  prisma: {
    providerApiLog: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        logs.push(data);
        return data;
      }),
    },
  },
}));

const { VultrProvider } = await import("./vultr");
const { ContaboProvider, resetContaboCache } = await import("./contabo");
const { OvhProvider, ovhSignature } = await import("./ovh");

type Route = { method: string; match: RegExp; status?: number; body: unknown };
let routes: Route[] = [];
const calls: Array<{ method: string; url: string; headers: Record<string, string>; body: string | undefined }> = [];

function respond(method: string, match: RegExp, body: unknown, status = 200) {
  routes.push({ method, match, body, status });
}

beforeEach(() => {
  routes = [];
  calls.length = 0;
  logs.length = 0;
  resetContaboCache();
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const method = init.method ?? "GET";
    const body = init.body instanceof URLSearchParams ? init.body.toString() : (init.body as string | undefined);
    calls.push({ method, url, headers: init.headers as Record<string, string>, body });
    const route = routes.find((r) => r.method === method && r.match.test(url));
    if (!route) return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    return new Response(route.body === null ? "" : JSON.stringify(route.body), { status: route.status });
  });
});

afterEach(() => vi.unstubAllGlobals());

const script = "#ps1_sysnative\r\nSet-LocalUser secret";

describe("VultrProvider", () => {
  const vultr = new VultrProvider("vultr-key", { orderId: "o1", serverId: "s1" });

  it("creates a Windows Server Standard instance and returns the provider password", async () => {
    respond("GET", /\/v2\/os/, {
      os: [
        { id: 1, name: "Windows 2022 Core x64", family: "windows" },
        { id: 2, name: "Windows 2022 Standard x64", family: "windows" },
        { id: 3, name: "Ubuntu 24.04 LTS x64", family: "ubuntu" },
      ],
    });
    respond("POST", /\/v2\/instances$/, { instance: { id: "inst-1", default_password: "Vultr!Pass1" } }, 202);

    const result = await vultr.createServer({
      regionCode: "cdg",
      planCode: "vc2-4c-8gb",
      windowsVersion: "2022",
      hostname: "MON-RDP",
      label: "s1",
      password: "ignored",
      firstBootScript: script,
    });

    expect(result).toEqual({ providerServerId: "inst-1", username: "Administrator", password: "Vultr!Pass1" });
    const create = calls.find((c) => c.method === "POST");
    expect(create?.headers.authorization).toBe("Bearer vultr-key");
    const body = JSON.parse(create?.body ?? "{}");
    expect(body).toMatchObject({ region: "cdg", plan: "vc2-4c-8gb", os_id: 2, label: "s1", hostname: "MON-RDP", backups: "disabled" });
    expect(Buffer.from(body.user_data, "base64").toString("utf8")).toBe(script);
    // Neither the script nor the password reach the journal.
    const journal = JSON.stringify(logs);
    expect(journal).not.toContain("Vultr!Pass1");
    expect(journal).not.toContain(body.user_data);
    expect(journal).not.toContain("vultr-key");
    expect(logs.every((l) => l.orderId === "o1" && l.providerCode === "vultr")).toBe(true);
  });

  it("maps the instance status", async () => {
    respond("GET", /\/instances\/pending/, { instance: { status: "pending", power_status: "running", server_status: "none", main_ip: "0.0.0.0", v6_main_ip: "" } });
    respond("GET", /\/instances\/booting/, { instance: { status: "active", power_status: "running", server_status: "installingbooting", main_ip: "203.0.113.5", v6_main_ip: "" } });
    respond("GET", /\/instances\/ready/, { instance: { status: "active", power_status: "running", server_status: "ok", main_ip: "203.0.113.5", v6_main_ip: "2001:db8::5" } });
    expect(await vultr.getServer("pending")).toEqual({ state: "pending", ipv4: null, ipv6: null, osReady: false });
    expect(await vultr.getServer("booting")).toEqual({ state: "running", ipv4: "203.0.113.5", ipv6: null, osReady: false });
    expect(await vultr.getServer("ready")).toEqual({ state: "running", ipv4: "203.0.113.5", ipv6: "2001:db8::5", osReady: true });
    expect(await vultr.getServer("gone")).toMatchObject({ state: "missing" });
  });

  it("reads the prepaid credit and the availability", async () => {
    respond("GET", /\/account$/, { account: { balance: -120.5, pending_charges: 20.25 } });
    respond("GET", /\/regions\/cdg\/availability/, { available_plans: ["vc2-4c-8gb"] });
    expect(await vultr.getBalance()).toEqual({ amount: 100.25, currency: "USD" });
    expect(await vultr.checkAvailability("cdg", "vc2-4c-8gb")).toBe(true);
    expect(await vultr.checkAvailability("cdg", "vc2-8c-32gb")).toBe(false);
  });

  it("treats an already deleted instance as deleted", async () => {
    await expect(vultr.deleteServer("gone")).resolves.toBeUndefined();
  });
});

describe("ContaboProvider", () => {
  const contabo = new ContaboProvider({ clientId: "cid", clientSecret: "csecret", user: "api@rdpflex.test", password: "ApiPass!" }, { orderId: "o2" });

  it("imposes the RDPFlex password through a secret and creates a monthly instance", async () => {
    respond("POST", /openid-connect\/token/, { access_token: "tok-123", expires_in: 300 });
    respond("GET", /\/compute\/images/, { data: [{ imageId: "img-2019", name: "windows-server-2019-se" }, { imageId: "img-2022", name: "windows-server-2022-se" }] });
    respond("POST", /\/v1\/secrets/, { data: [{ secretId: 77 }] }, 201);
    respond("POST", /\/compute\/instances$/, { data: [{ instanceId: 9001, displayName: "s2", status: "provisioning" }] }, 201);

    const result = await contabo.createServer({
      regionCode: "EU",
      planCode: "V91",
      windowsVersion: "2022",
      hostname: "MON-RDP",
      label: "s2",
      password: "Rdp-Pass-2026!",
      firstBootScript: script,
    });

    expect(result).toEqual({ providerServerId: "9001", username: "administrator" });
    const create = calls.find((c) => c.method === "POST" && /compute\/instances$/.test(c.url));
    expect(JSON.parse(create?.body ?? "{}")).toMatchObject({ imageId: "img-2022", productId: "V91", region: "EU", period: 1, displayName: "s2", defaultUser: "administrator", rootPassword: 77 });
    expect(create?.headers.authorization).toBe("Bearer tok-123");
    expect(create?.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);

    const journal = JSON.stringify(logs);
    for (const secret of ["Rdp-Pass-2026!", "ApiPass!", "csecret", "tok-123", "Set-LocalUser secret"]) expect(journal).not.toContain(secret);
  });

  it("maps the instance status", async () => {
    respond("POST", /openid-connect\/token/, { access_token: "tok", expires_in: 300 });
    respond("GET", /\/compute\/instances\/1$/, { data: [{ instanceId: 1, status: "installing", ipConfig: { v4: { ip: "203.0.113.9" } } }] });
    respond("GET", /\/compute\/instances\/2$/, { data: [{ instanceId: 2, status: "running", ipConfig: { v4: { ip: "203.0.113.9" }, v6: { ip: "2001:db8::9" } } }] });
    respond("GET", /\/compute\/instances\/3$/, { data: [{ instanceId: 3, status: "error" }] });
    expect(await contabo.getServer("1")).toMatchObject({ state: "pending", osReady: false });
    expect(await contabo.getServer("2")).toEqual({ state: "running", ipv4: "203.0.113.9", ipv6: "2001:db8::9", osReady: true });
    expect(await contabo.getServer("3")).toMatchObject({ state: "error" });
  });
});

describe("OvhProvider", () => {
  it("signs requests like the OVHcloud API expects", () => {
    // SHA-1 of "AS+CK+GET+https://eu.api.ovh.com/1.0/vps++1791270000".
    expect(
      ovhSignature({ applicationSecret: "AS", consumerKey: "CK", method: "GET", url: "https://eu.api.ovh.com/1.0/vps", body: "", timestamp: 1_791_270_000 }),
    ).toBe("$1$8542b20dabf6719a76d38cf1874ea1e839edcb5f");
  });

  it("follows a server ordered by hand, with signed calls", async () => {
    const now = Math.floor(Date.now() / 1000);
    respond("GET", /\/auth\/time$/, now);
    respond("GET", /\/vps\/vps-abc\.vps\.ovh\.net$/, { name: "vps-abc.vps.ovh.net", state: "running" });
    respond("GET", /\/vps\/vps-abc\.vps\.ovh\.net\/ips$/, ["2001:db8::1", "203.0.113.20"]);
    const ovh = new OvhProvider({ endpoint: "ovh-eu", applicationKey: "AK", applicationSecret: "AS", consumerKey: "CK" });
    expect(await ovh.getServer("vps-abc.vps.ovh.net")).toEqual({ state: "running", ipv4: "203.0.113.20", ipv6: "2001:db8::1", osReady: true });
    const signed = calls.find((c) => c.url.endsWith("/vps/vps-abc.vps.ovh.net"));
    expect(signed?.headers["x-ovh-application"]).toBe("AK");
    expect(signed?.headers["x-ovh-signature"]).toMatch(/^\$1\$[0-9a-f]{40}$/);
    expect(JSON.stringify(logs)).not.toContain("CK");
  });

  it("is kept out of automatic delivery", async () => {
    const ovh = new OvhProvider({ endpoint: "ovh-eu", applicationKey: "AK", applicationSecret: "AS", consumerKey: "CK" });
    expect(ovh.automatic).toBe(false);
    await expect(ovh.createServer()).rejects.toThrow(/not ordered automatically/);
  });
});
