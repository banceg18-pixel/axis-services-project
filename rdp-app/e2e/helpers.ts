import { createHmac } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { expect, type Page } from "@playwright/test";

// Shared steps of the end-to-end scenarios.

try {
  process.loadEnvFile();
} catch {
  // variables already in the environment
}

export const normalize = (s: string) => s.replace(/[\s  ]+/g, " ").trim();
/** "22,99 €" or "24,99 $US" found in a text. */
export const priceIn = (text: string) => normalize(text).match(/\d[\d ]*,\d{2} (?:€|\$US|\$)/)?.[0] ?? null;
/** Regex matching a formatted price whatever the kind of spaces used. */
export const priceRegex = (price: string) => new RegExp(price.replace(/ /g, "[\\s\\u00a0\\u202f]"));

export async function pickFirst(page: Page, name: string) {
  await page.locator(`label:has(input[name="${name}"])`).first().click();
}

export async function pickDuration(page: Page, days: number) {
  const card = page.locator(`label:has(input[name="duree"][value="${days}"])`);
  await card.click();
  const price = priceIn(await card.innerText());
  expect(price, `price shown for ${days} days`).not.toBeNull();
  return price as string;
}

export async function registerInFunnel(page: Page) {
  const email = `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@rdpflex.test`;
  await page.getByRole("tab", { name: "Créer un compte" }).click();
  await page.getByLabel("Nom").fill("Client E2E");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe").fill("Client-e2e-2026");
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page.getByLabel("Pays de facturation")).toBeVisible();
  return email;
}

export async function confirmDetails(page: Page, serverName = "") {
  await page.getByLabel("Pays de facturation").selectOption("FR");
  if (serverName) await page.getByLabel("Nom de votre RDP (facultatif)").fill(serverName);
  await page.getByRole("checkbox", { name: /conditions générales de vente/ }).check();
  await page.getByRole("checkbox", { name: /politique d'utilisation acceptable/ }).check();
  await page.getByRole("button", { name: "Voir le récapitulatif" }).click();
  await page.waitForURL(/\/commande\/RDP-[A-Z0-9]{6}$/);
}

/** New customer + Basique order (first city, 30 days) up to the summary page. */
export async function quotedOrder(page: Page, currency: "EUR" | "USD" = "EUR") {
  await page.goto(`/commander?offre=basique&devise=${currency}`);
  await pickFirst(page, "ville");
  await page.getByRole("button", { name: "Continuer" }).click();
  const price = await pickDuration(page, 30);
  await page.getByRole("button", { name: "Continuer" }).click();
  const email = await registerInFunnel(page);
  await confirmDetails(page);
  const reference = page.url().split("/").pop() as string;
  return { email, reference, price };
}

export async function withDb<T>(fn: (prisma: PrismaClient) => Promise<T>): Promise<T> {
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    return await fn(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

/** Stands in for clicking the link of the verification email. */
export const verifyEmail = (email: string) => withDb((db) => db.user.update({ where: { email }, data: { emailVerified: true } }));

/** Signed webhook of the simulated provider (same derivation as src/server/payments/mock.ts). */
export function signMockWebhook(body: string, timestamp = Math.floor(Date.now() / 1000)): string {
  const secret = createHmac("sha256", process.env.AUTH_SECRET as string).update("rdpflex-mock-payment-webhooks").digest("hex");
  return `t=${timestamp},v1=${createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex")}`;
}

export type MockProviderSimulation = {
  createSeconds: number;
  configureSeconds: number;
  verifySeconds: number;
  failingProviders: string[];
  unavailableProviders: string[];
};

const FAST_SIMULATION: MockProviderSimulation = { createSeconds: 1, configureSeconds: 1, verifySeconds: 1, failingProviders: [], unavailableProviders: [] };

/** Behaviour of the simulated providers, read by the worker at each step. */
export function setSimulation(partial: Partial<MockProviderSimulation> = {}) {
  const value = { ...FAST_SIMULATION, ...partial };
  return withDb((db) =>
    db.setting.upsert({ where: { key: "simulation.mockProvider" }, update: { value }, create: { key: "simulation.mockProvider", value } }),
  );
}

/** Customer pays a quoted order by card on the simulated payment page. */
export async function payByCard(page: Page, price: string) {
  await page.getByRole("button", { name: /^Payer \d/ }).click();
  await page.waitForURL(/\/paiement-simule\/mock_cs_/);
  await page.getByRole("button", { name: `Payer ${price}` }).click();
  await page.waitForURL(/paiement=retour/);
}

/** Simulated clock + immediate lifecycle run (test-only endpoint, refused in production). */
export async function runLifecycleAt(page: Page, clockOffsetHours: number) {
  const body = JSON.stringify({ clockOffsetHours });
  const secret = createHmac("sha256", process.env.AUTH_SECRET as string).update("rdpflex-dev-api").digest("hex");
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = `t=${timestamp},v1=${createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex")}`;
  const response = await page.request.post("/api/dev/lifecycle", { data: body, headers: { "content-type": "application/json", "x-rdpflex-signature": signature } });
  expect(response.status()).toBe(200);
  return (await response.json()) as { report: { reminders: number; suspended: number; deleted: number; reconciled: number; errors: number } };
}

export const E2E_ADMIN = { email: "e2e-admin@rdpflex.test", password: "Admin-e2e-2026!" };

/**
 * Signs in as an admin with two-factor authentication. The admin is created
 * directly in the e2e database (bcrypt password, TOTP secret encrypted like
 * Better Auth does), then goes through the real sign-in and 2FA pages.
 */
export async function adminLogin(page: Page) {
  const { symmetricEncrypt } = await import("better-auth/crypto");
  const { createOTP } = await import("@better-auth/utils/otp");
  const bcrypt = (await import("bcryptjs")).default;
  const secret = "E2EADMINTOTPSECRETE2EADMINTOTP12";
  const key = process.env.AUTH_SECRET as string;
  await withDb(async (db) => {
    const user = await db.user.upsert({
      where: { email: E2E_ADMIN.email },
      update: { role: "admin", emailVerified: true, twoFactorEnabled: true },
      create: { id: "e2e-admin", name: "Admin E2E", email: E2E_ADMIN.email, role: "admin", emailVerified: true, twoFactorEnabled: true },
    });
    await db.account.deleteMany({ where: { userId: user.id } });
    await db.account.create({ data: { id: "e2e-admin-credential", accountId: user.id, providerId: "credential", userId: user.id, password: await bcrypt.hash(E2E_ADMIN.password, 10) } });
    await db.twoFactor.deleteMany({ where: { userId: user.id } });
    await db.twoFactor.create({
      data: { id: "e2e-admin-2fa", userId: user.id, secret: await symmetricEncrypt({ key, data: secret }), backupCodes: await symmetricEncrypt({ key, data: "[]" }) },
    });
  });
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill(E2E_ADMIN.email);
  await page.getByLabel("Mot de passe").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL(/\/connexion\/2fa/);
  await page.getByLabel("Code").fill(await createOTP(secret).totp());
  await page.getByRole("button", { name: "Vérifier" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/connexion"));
}
