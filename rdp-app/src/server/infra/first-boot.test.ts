import { describe, expect, it } from "vitest";
import { firstBootScript } from "./first-boot";

describe("firstBootScript", () => {
  const script = firstBootScript({ username: "Administrator", password: "Ab3!xYz9-Pq7=Rs2#Tu5", hostname: "MON-RDP" });

  it("is a cloudbase-init PowerShell script", () => {
    expect(script.startsWith("#ps1_sysnative\r\n")).toBe(true);
  });

  it("sets the password, opens RDP, blocks outbound SMTP and renames the machine", () => {
    expect(script).toContain("ConvertTo-SecureString 'Ab3!xYz9-Pq7=Rs2#Tu5'");
    expect(script).toContain("'fDenyTSConnections' -Value 0");
    expect(script).toContain("-LocalPort 3389 -Action Allow");
    expect(script).toContain("-RemotePort 25 -Action Block");
    expect(script).toContain("Rename-Computer -NewName 'MON-RDP'");
  });

  it("leaves the password alone when the provider sets it", () => {
    const providerScript = firstBootScript({ username: "Administrator", password: null, hostname: "MON-RDP" });
    expect(providerScript).not.toContain("ConvertTo-SecureString");
    expect(providerScript).toContain("-RemotePort 25 -Action Block");
  });

  it("refuses values that could escape the quotes", () => {
    expect(() => firstBootScript({ username: "Administrator", password: "a'; Remove-Item", hostname: "MON-RDP" })).toThrow();
    expect(() => firstBootScript({ username: "Administrator", password: "Ab3!xYz9", hostname: "BAD NAME" })).toThrow();
  });
});
