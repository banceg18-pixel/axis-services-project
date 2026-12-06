// RDPFlex — initial catalog and settings.
//
// Run: `npm run db:seed` (idempotent: upserts everything).
//
// ⚠ Provider plans, costs, exchange rate and pricing settings below are
// EXAMPLES, chosen without the real cost file. They are flagged `isExample`
// and the admin shows a warning until they are replaced.
//
// Development accounts are only created when APP_ENV=development and
// SEED_DEV_USERS=true. The example catalog is never seeded in production.

import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient, type BillingUnit, type ProviderCode } from "@prisma/client";
import { EXAMPLE_SETTING_KEYS, SETTING_KEYS, defaultSettings } from "../src/domain/settings";
import { hashPassword } from "../src/lib/password";

try {
  process.loadEnvFile();
} catch {
  // No .env file: variables come from the environment.
}

const APP_ENV = process.env.APP_ENV ?? "development";
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

// ------------------------------------------------------------------
// Providers (internal names, never shown to customers)
// ------------------------------------------------------------------

const PROVIDERS: Array<{ code: ProviderCode; name: string; billingUnit: BillingUnit }> = [
  { code: "vultr", name: "Vultr", billingUnit: "hourly" },
  { code: "contabo", name: "Contabo", billingUnit: "monthly" },
  { code: "ovh", name: "OVHcloud", billingUnit: "monthly" },
];

// ------------------------------------------------------------------
// Cities (real city of each data center)
// ------------------------------------------------------------------

type CitySeed = { slug: string; countryCode: string; fr: string; en: string; lat: number; lng: number };

const CITIES: CitySeed[] = [
  { slug: "paris", countryCode: "FR", fr: "Paris", en: "Paris", lat: 48.8566, lng: 2.3522 },
  { slug: "gravelines", countryCode: "FR", fr: "Gravelines", en: "Gravelines", lat: 50.9865, lng: 2.1281 },
  { slug: "frankfurt", countryCode: "DE", fr: "Francfort", en: "Frankfurt", lat: 50.1109, lng: 8.6821 },
  { slug: "nuremberg", countryCode: "DE", fr: "Nuremberg", en: "Nuremberg", lat: 49.4521, lng: 11.0767 },
  { slug: "amsterdam", countryCode: "NL", fr: "Amsterdam", en: "Amsterdam", lat: 52.3676, lng: 4.9041 },
  { slug: "london", countryCode: "GB", fr: "Londres", en: "London", lat: 51.5072, lng: -0.1276 },
  { slug: "portsmouth", countryCode: "GB", fr: "Portsmouth", en: "Portsmouth", lat: 50.8198, lng: -1.088 },
  { slug: "warsaw", countryCode: "PL", fr: "Varsovie", en: "Warsaw", lat: 52.2297, lng: 21.0122 },
  { slug: "new-york", countryCode: "US", fr: "New York", en: "New York", lat: 40.7128, lng: -74.006 },
  { slug: "piscataway", countryCode: "US", fr: "Piscataway", en: "Piscataway", lat: 40.5549, lng: -74.4643 },
  { slug: "dallas", countryCode: "US", fr: "Dallas", en: "Dallas", lat: 32.7767, lng: -96.797 },
  { slug: "los-angeles", countryCode: "US", fr: "Los Angeles", en: "Los Angeles", lat: 34.0522, lng: -118.2437 },
  { slug: "st-louis", countryCode: "US", fr: "Saint-Louis", en: "St. Louis", lat: 38.627, lng: -90.1994 },
  { slug: "toronto", countryCode: "CA", fr: "Toronto", en: "Toronto", lat: 43.6532, lng: -79.3832 },
  { slug: "beauharnois", countryCode: "CA", fr: "Beauharnois", en: "Beauharnois", lat: 45.3151, lng: -73.8779 },
  { slug: "sao-paulo", countryCode: "BR", fr: "São Paulo", en: "São Paulo", lat: -23.5505, lng: -46.6333 },
  { slug: "johannesburg", countryCode: "ZA", fr: "Johannesburg", en: "Johannesburg", lat: -26.2041, lng: 28.0473 },
  { slug: "mumbai", countryCode: "IN", fr: "Bombay", en: "Mumbai", lat: 19.076, lng: 72.8777 },
  { slug: "singapore", countryCode: "SG", fr: "Singapour", en: "Singapore", lat: 1.3521, lng: 103.8198 },
  { slug: "tokyo", countryCode: "JP", fr: "Tokyo", en: "Tokyo", lat: 35.6762, lng: 139.6503 },
  { slug: "sydney", countryCode: "AU", fr: "Sydney", en: "Sydney", lat: -33.8688, lng: 151.2093 },
];

// ------------------------------------------------------------------
// Provider plans — EXAMPLE figures
// ------------------------------------------------------------------

type PlanTemplate = { planCode: string; vcpu: number; ramGb: number; diskGb: number; planCost: number; windowsLicenseCost: number };

/** Vultr: hourly prices in USD. */
const VULTR_PLANS: PlanTemplate[] = [
  { planCode: "vc2-2c-4gb", vcpu: 2, ramGb: 4, diskGb: 80, planCost: 0.03, windowsLicenseCost: 0.024 },
  { planCode: "vc2-4c-8gb", vcpu: 4, ramGb: 8, diskGb: 160, planCost: 0.06, windowsLicenseCost: 0.048 },
  { planCode: "vc2-6c-16gb", vcpu: 6, ramGb: 16, diskGb: 320, planCost: 0.119, windowsLicenseCost: 0.072 },
  { planCode: "vc2-8c-32gb", vcpu: 8, ramGb: 32, diskGb: 640, planCost: 0.238, windowsLicenseCost: 0.096 },
];
const VULTR_REGIONS: Record<string, string> = {
  paris: "cdg",
  frankfurt: "fra",
  amsterdam: "ams",
  london: "lhr",
  warsaw: "waw",
  piscataway: "ewr",
  dallas: "dfw",
  "los-angeles": "lax",
  toronto: "yto",
  "sao-paulo": "sao",
  johannesburg: "jnb",
  mumbai: "bom",
  singapore: "sgp",
  tokyo: "nrt",
  sydney: "syd",
};

/** Contabo: monthly prices in EUR. */
const CONTABO_PLANS: PlanTemplate[] = [
  { planCode: "cloud-vps-10", vcpu: 4, ramGb: 8, diskGb: 75, planCost: 4.5, windowsLicenseCost: 10 },
  { planCode: "cloud-vps-20", vcpu: 6, ramGb: 12, diskGb: 100, planCost: 7, windowsLicenseCost: 12 },
  { planCode: "cloud-vps-30", vcpu: 8, ramGb: 24, diskGb: 200, planCost: 14, windowsLicenseCost: 16 },
  { planCode: "cloud-vps-40", vcpu: 12, ramGb: 48, diskGb: 250, planCost: 25, windowsLicenseCost: 24 },
];
/** Region code and monthly location fee (EUR). */
const CONTABO_REGIONS: Record<string, { region: string; fee: number }> = {
  nuremberg: { region: "EU", fee: 0 },
  portsmouth: { region: "UK", fee: 0.9 },
  "new-york": { region: "US-east", fee: 1.6 },
  "st-louis": { region: "US-central", fee: 1.6 },
  mumbai: { region: "IND", fee: 2 },
  singapore: { region: "SIN", fee: 3 },
  tokyo: { region: "JPN", fee: 3 },
  sydney: { region: "AUS", fee: 3 },
};

/** OVHcloud: monthly prices in EUR. */
const OVH_PLANS: PlanTemplate[] = [
  { planCode: "vps-2025-model1", vcpu: 4, ramGb: 8, diskGb: 75, planCost: 5.5, windowsLicenseCost: 8 },
  { planCode: "vps-2025-model2", vcpu: 6, ramGb: 12, diskGb: 100, planCost: 8.5, windowsLicenseCost: 12 },
  { planCode: "vps-2025-model3", vcpu: 8, ramGb: 24, diskGb: 200, planCost: 16.5, windowsLicenseCost: 16 },
  { planCode: "vps-2025-model4", vcpu: 12, ramGb: 48, diskGb: 300, planCost: 30, windowsLicenseCost: 24 },
];
const OVH_REGIONS: Record<string, string> = {
  gravelines: "GRA",
  london: "UK",
  warsaw: "WAW",
  beauharnois: "BHS",
  mumbai: "MUM",
  singapore: "SGP",
  sydney: "SYD",
};

// ------------------------------------------------------------------
// Offers and durations (starting values from docs/RDPFLEX_SPEC.md §5)
// ------------------------------------------------------------------

const OFFERS = [
  {
    slug: "basique",
    name: { fr: "Basique", en: "Basic" },
    description: {
      fr: "Pour la bureautique, la navigation et les applications légères.",
      en: "For office work, browsing and light applications.",
    },
    badge: null,
    minVcpu: 4,
    minRamGb: 8,
    minDiskGb: 75,
    highlighted: false,
    sortOrder: 0,
  },
  {
    slug: "recommande",
    name: { fr: "Recommandé", en: "Recommended" },
    description: {
      fr: "Pour un usage quotidien soutenu et plusieurs applications ouvertes.",
      en: "For sustained daily use with several applications open.",
    },
    badge: { fr: "Recommandé", en: "Recommended" },
    minVcpu: 6,
    minRamGb: 12,
    minDiskGb: 100,
    highlighted: true,
    sortOrder: 1,
  },
  {
    slug: "premium",
    name: { fr: "Premium", en: "Premium" },
    description: {
      fr: "Pour les traitements lourds, les sessions longues et le multitâche intensif.",
      en: "For heavy workloads, long sessions and intensive multitasking.",
    },
    badge: null,
    minVcpu: 8,
    minRamGb: 24,
    minDiskGb: 200,
    highlighted: false,
    sortOrder: 2,
  },
];

const DURATIONS = [1, 7, 30, 90];

// ------------------------------------------------------------------

async function seedProviders() {
  for (const p of PROVIDERS) {
    await prisma.provider.upsert({
      where: { code: p.code },
      update: { name: p.name, billingUnit: p.billingUnit },
      create: p,
    });
  }
}

async function seedDurations() {
  for (const [i, days] of DURATIONS.entries()) {
    await prisma.duration.upsert({ where: { days }, update: {}, create: { days, sortOrder: i } });
  }
}

async function seedSettings() {
  for (const key of SETTING_KEYS) {
    const isExample = EXAMPLE_SETTING_KEYS.includes(key);
    await prisma.setting.upsert({
      where: { key },
      update: {},
      create: { key, value: defaultSettings[key] as Prisma.InputJsonValue, isExample },
    });
  }
}

async function seedExampleCatalog() {
  const locationIds = new Map<string, string>();
  for (const [i, c] of CITIES.entries()) {
    const location = await prisma.location.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        slug: c.slug,
        countryCode: c.countryCode,
        city: { fr: c.fr, en: c.en },
        latitude: c.lat,
        longitude: c.lng,
        sortOrder: i,
      },
    });
    locationIds.set(c.slug, location.id);
  }

  const plans: Prisma.ProviderPlanCreateManyInput[] = [];
  const add = (providerCode: ProviderCode, citySlug: string, regionCode: string, billingUnit: BillingUnit, costCurrency: string, t: PlanTemplate, locationFee = 0) => {
    const locationId = locationIds.get(citySlug);
    if (!locationId) throw new Error(`Unknown city ${citySlug}`);
    plans.push({
      providerCode,
      planCode: t.planCode,
      regionCode,
      locationId,
      vcpu: t.vcpu,
      ramGb: t.ramGb,
      diskGb: t.diskGb,
      billingUnit,
      costCurrency,
      planCost: t.planCost,
      windowsLicenseCost: t.windowsLicenseCost,
      locationFee,
      windowsVersions: ["2022", "2025"],
      isExample: true,
    });
  };
  for (const [city, region] of Object.entries(VULTR_REGIONS)) for (const t of VULTR_PLANS) add("vultr", city, region, "hourly", "USD", t);
  for (const [city, { region, fee }] of Object.entries(CONTABO_REGIONS)) for (const t of CONTABO_PLANS) add("contabo", city, region, "monthly", "EUR", t, fee);
  for (const [city, region] of Object.entries(OVH_REGIONS)) for (const t of OVH_PLANS) add("ovh", city, region, "monthly", "EUR", t);
  await prisma.providerPlan.createMany({ data: plans, skipDuplicates: true });

  for (const offer of OFFERS) {
    const data = { ...offer, badge: offer.badge ?? Prisma.DbNull };
    await prisma.offer.upsert({ where: { slug: offer.slug }, update: {}, create: data });
  }

  await prisma.fxRate.upsert({
    where: { base_quote: { base: "EUR", quote: "USD" } },
    update: {},
    create: { base: "EUR", quote: "USD", rate: 1.09, isExample: true },
  });

  return plans.length;
}

/** Development accounts. Passwords are for local use only. */
const DEV_USERS = [
  { email: "admin@rdpflex.test", name: "Admin RDPFlex", role: "admin" as const, password: "Admin-dev-2026!" },
  { email: "client@rdpflex.test", name: "Client Démo", role: "client" as const, password: "Client-dev-2026!" },
];

async function seedDevUsers() {
  for (const u of DEV_USERS) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (existing) continue;
    const id = randomUUID();
    await prisma.user.create({
      data: {
        id,
        email: u.email,
        name: u.name,
        role: u.role,
        emailVerified: true,
        accounts: { create: { id: randomUUID(), accountId: id, providerId: "credential", password: await hashPassword(u.password) } },
      },
    });
  }
}

async function main() {
  await seedProviders();
  await seedDurations();
  await seedSettings();

  if (APP_ENV === "production") {
    console.log("Seed (production): providers, durations and settings only. Enter the catalog from the admin.");
    return;
  }

  const planCount = await seedExampleCatalog();
  console.log(`Seed OK — ${CITIES.length} cities, ${planCount} example provider plans, ${OFFERS.length} offers, ${DURATIONS.length} durations.`);

  // Demo accounts: local development and the staging demo, never production.
  if ((APP_ENV === "development" || APP_ENV === "staging") && process.env.SEED_DEV_USERS === "true") {
    await seedDevUsers();
    console.log(`Development accounts ready (${DEV_USERS.map((u) => u.email).join(", ")}).`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
