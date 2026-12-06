import { render } from "@react-email/render";
import { describe, expect, it } from "vitest";
import { translator } from "@/i18n/translator";
import type { BuiltEmail } from "./builders";
import { SAMPLE_PASSWORD, sampleEmails } from "./samples";

// Every customer email is rendered here: content checks, and the global
// acceptance criterion "no provider name reaches the customer"
// (docs/RDPFLEX_SPEC.md §13) applied to emails.

const t = translator();
const emails: Record<string, BuiltEmail> = Object.fromEntries(sampleEmails(t).map((s) => [s.key, s.email]));
const access = { password: SAMPLE_PASSWORD };

const text = (email: BuiltEmail) => render(email.react, { plainText: true });

describe("customer emails", () => {
  it.each(Object.entries(emails))("%s never names an infrastructure provider", async (_name, email) => {
    const [html, plain] = await Promise.all([render(email.react), text(email)]);
    for (const content of [email.subject, html, plain, ...(email.attachments ?? []).map((a) => a.content)]) {
      expect(content).not.toMatch(/vultr|contabo|ovh/i);
    }
  });

  it("gives the access, the .rdp file and the guide when the RDP is ready", async () => {
    const email = emails.ready;
    const plain = await text(email);
    expect(email.subject).toBe("Votre RDP MON-RDP est prêt");
    for (const value of ["Paris", "203.0.113.10", "3389", "Administrator", "Ab3!xYz9-Pq7=Rs2#Tu5", "Windows Server 2022", "Windows App", "Remmina", "mot de passe"]) {
      expect(plain).toContain(value);
    }
    expect(email.attachments?.[0]).toMatchObject({ filename: "MON-RDP.rdp", contentType: "application/x-rdp" });
    expect(email.attachments?.[0].content).toContain("full address:s:203.0.113.10");
    expect(email.attachments?.[0].content).not.toContain(access.password);
  });

  it("keeps the password out of the email when the admin setting says so", async () => {
    const plain = await text(emails.readyNoPassword);
    expect(plain).not.toContain(access.password);
    expect(plain).toContain("Dans votre espace client");
  });

  it("announces the reminder, the suspension and the deletion dates", async () => {
    expect(emails.reminder.subject).toBe("Votre RDP MON-RDP expire dans 3 jours");
    expect(await text(emails.reminder)).toContain("8 novembre 2026");
    expect(await text(emails.suspended)).toContain("8 novembre 2026");
    expect(await text(emails.suspendedByUs)).toContain("Signalement d'abus");
  });
});
