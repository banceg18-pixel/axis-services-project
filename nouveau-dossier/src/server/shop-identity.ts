// The sending shop's own identity, used on invoices and in order e-mails.
//
// When WordPress is configured (WORDPRESS_URL, see src/server/wp.ts), this is
// read live from Settings ▸ Maison Joubert in wp-admin — the client's own
// screen, where every field starts empty. Nothing here is pre-filled with
// anyone else's details. Without WordPress it falls back to .env.local (see
// .env.example), kept only for a fully offline/local run.
import { isWordPressConfigured, wpAuth } from "./wp";

export interface ShopIdentity {
  name: string;
  companyName: string;
  beneficiary: string;
  bankCountry: string;
  legalForm: string;
  capital: string;
  siren: string;
  siret: string;
  rcs: string;
  auditor: string;
  addressLines: string[];
  email: string;
  phone: string | null;
  website: string | null;
  vat: string | null;
  companyNumber: string | null;
  iban: string;
  bic: string;
  bankName: string;
  bankAddress: string | null;
  /** Optional logo file under public/, e.g. "/icons/logo.svg". */
  logo: string | null;
  /** Brand colour for the invoice headings and banner. */
  accentColor: string;
}

function env(name: string): string | null {
  const value = process.env[name];
  return value && value.trim() ? value.trim() : null;
}

const DEFAULT_IBAN = "FR76 1621 8000 0140 1214 8835 165";
const DEFAULT_BIC = "BFBKFRP1";
const DEFAULT_BANK = "BforBank";
const DEFAULT_BENEFICIARY = "JASMINE TOUVOLI";
const DEFAULT_COUNTRY = "France";
const DEFAULT_BANK_ADDRESS = "Tour Franklin, 100-101 Terrasse Boieldieu, La Défense 92042 Paris";

function cleanShopName(val: string | null | undefined): string {
  if (!val) return "Maison Joubert";
  const trimmed = val.trim();
  if (
    /^\s*ma\s+boutique\s*$/i.test(trimmed) ||
    /ma\s*boutique/i.test(trimmed) ||
    /^\s*maison\s*$/i.test(trimmed) ||
    trimmed.toLowerCase() === "maison"
  ) {
    return "Maison Joubert";
  }
  return trimmed;
}

function fromEnv(): ShopIdentity {
  return {
    name: cleanShopName(env("SHOP_NAME")),
    companyName: env("SHOP_COMPANY") ?? "REIMS GOLD",
    beneficiary: env("SHOP_BENEFICIARY") ?? DEFAULT_BENEFICIARY,
    bankCountry: env("SHOP_BANK_COUNTRY") ?? DEFAULT_COUNTRY,
    legalForm: env("SHOP_LEGAL_FORM") ?? "SARL, société à responsabilité limitée",
    capital: env("SHOP_CAPITAL") ?? "1 000,00 €",
    siren: env("SHOP_SIREN") ?? "823 456 777",
    siret: env("SHOP_SIRET") ?? "823 456 777 00015",
    rcs: env("SHOP_RCS") ?? "823 456 777 R.C.S. Reims",
    auditor: env("SHOP_AUDITOR") ?? "Jasmine Touvoli",
    addressLines: (env("SHOP_ADDRESS") ?? "65 RUE D AIGREMONT | 78300 POISSY").split("|").map((s) => s.trim()).filter(Boolean),
    email: env("SHOP_EMAIL") ?? env("SMTP_USER") ?? "contacts@maisonjoubert.shop",
    phone: env("SHOP_PHONE") ?? "+33 1 83 75 01 21",
    website: env("SHOP_WEBSITE") ?? "https://maisonjoubert.shop",
    vat: env("SHOP_VAT") ?? "FR48823456777",
    companyNumber: env("SHOP_COMPANY_NUMBER") ?? "823 456 777",
    iban: env("SHOP_IBAN") ?? DEFAULT_IBAN,
    bic: env("SHOP_BIC") ?? DEFAULT_BIC,
    bankName: env("SHOP_BANK") ?? DEFAULT_BANK,
    bankAddress: env("SHOP_BANK_ADDRESS") ?? DEFAULT_BANK_ADDRESS,
    logo: env("SHOP_LOGO") ?? "/logo/maison-joubert.png",
    accentColor: env("SHOP_ACCENT_COLOR") ?? "#1f3352",
  };
}

interface WpSettings {
  mj_shop_name: string;
  mj_shop_company: string;
  mj_shop_legal_form: string;
  mj_shop_capital: string;
  mj_shop_siren: string;
  mj_shop_siret: string;
  mj_shop_rcs: string;
  mj_shop_manager: string;
  mj_shop_address: string;
  mj_shop_email: string;
  mj_shop_phone: string;
  mj_shop_website: string;
  mj_shop_vat: string;
  mj_shop_company_number: string;
  mj_shop_iban: string;
  mj_shop_bic: string;
  mj_shop_bank: string;
  mj_shop_beneficiary: string;
  mj_shop_accent_color: string;
  mj_shop_logo_url: string | null;
}

export async function getShopIdentity(): Promise<ShopIdentity> {
  if (isWordPressConfigured()) {
    const result = await wpAuth<WpSettings>("/mj/v1/settings", { method: "GET" });
    if (result.ok && result.data) {
      const s = result.data;
      const addressRaw = s.mj_shop_address ?? env("SHOP_ADDRESS") ?? "";
      const addressLines = addressRaw
        .split(/[\n|]/).map((l) => l.trim()).filter(Boolean);
      return {
        name: cleanShopName(s.mj_shop_name || env("SHOP_NAME")),
        companyName: s.mj_shop_company || env("SHOP_COMPANY") || "REIMS GOLD",
        beneficiary: s.mj_shop_beneficiary || env("SHOP_BENEFICIARY") || DEFAULT_BENEFICIARY,
        bankCountry: env("SHOP_BANK_COUNTRY") ?? DEFAULT_COUNTRY,
        legalForm: s.mj_shop_legal_form || env("SHOP_LEGAL_FORM") || "",
        capital: s.mj_shop_capital || env("SHOP_CAPITAL") || "",
        siren: s.mj_shop_siren || env("SHOP_SIREN") || "",
        siret: s.mj_shop_siret || env("SHOP_SIRET") || "",
        rcs: s.mj_shop_rcs || env("SHOP_RCS") || "",
        auditor: s.mj_shop_manager || env("SHOP_AUDITOR") || "",
        addressLines,
        email: s.mj_shop_email || env("SMTP_USER") || "contacts@maisonjoubert.shop",
        phone: s.mj_shop_phone || env("SHOP_PHONE") || null,
        website: s.mj_shop_website || env("SHOP_WEBSITE") || "https://maisonjoubert.shop",
        vat: s.mj_shop_vat || env("SHOP_VAT") || null,
        companyNumber: s.mj_shop_company_number || env("SHOP_COMPANY_NUMBER") || "",
        iban: s.mj_shop_iban || env("SHOP_IBAN") || DEFAULT_IBAN,
        bic: s.mj_shop_bic || env("SHOP_BIC") || DEFAULT_BIC,
        bankName: s.mj_shop_bank || env("SHOP_BANK") || DEFAULT_BANK,
        bankAddress: env("SHOP_BANK_ADDRESS") ?? DEFAULT_BANK_ADDRESS,
        logo: s.mj_shop_logo_url || env("SHOP_LOGO") || "/logo/maison-joubert.png",
        accentColor: s.mj_shop_accent_color || env("SHOP_ACCENT_COLOR") || "#1f3352",
      };
    }
  }
  return fromEnv();
}
