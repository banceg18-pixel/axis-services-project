// Checks the e-mail setup WITHOUT sending anything.
//
//   node scripts/check-mail.mjs
//
// It reads .env.local, opens an authenticated SMTP session (nodemailer verify())
// and reports what the customer would see as sender and shop identity. The
// password is never printed.
import { readFileSync } from "node:fs";
import nodemailer from "nodemailer";

function loadEnv(file) {
  const env = {};
  try {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match) env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    /* no file */
  }
  return env;
}

const env = { ...loadEnv(".env.local"), ...process.env };
const mask = (value) => (value ? value.replace(/^(.{2}).*(@.*)$/, "$1…$2") : "(vide)");

const problems = [];
const host = env.SMTP_HOST || "smtp.gmail.com";
const port = Number(env.SMTP_PORT || 465);

console.log("SMTP  :", host, port, port === 465 ? "(TLS implicite)" : "(STARTTLS)");
console.log("Compte:", mask(env.SMTP_USER), "| mot de passe:", env.SMTP_PASS ? "renseigné" : "(vide)");
console.log("Expéd.:", `${env.SHOP_NAME || "Maison Joubert"} <${mask(env.SMTP_FROM || env.SMTP_USER || env.SHOP_EMAIL)}>`);

if (!env.SMTP_USER || !env.SMTP_PASS) {
  problems.push("SMTP_USER / SMTP_PASS manquants : aucun e-mail ne partira.");
} else {
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
  });
  try {
    await transport.verify();
    console.log("Connexion SMTP : OK (authentification acceptée)");
  } catch (error) {
    problems.push(`Connexion SMTP refusée : ${error instanceof Error ? error.message : error}`);
  }
}

if (!env.SHOP_NAME) problems.push("SHOP_NAME est vide — il sera affiché comme Maison Joubert par défaut.");
if (!env.SHOP_ADDRESS || /exemple/i.test(env.SHOP_ADDRESS)) problems.push("SHOP_ADDRESS est encore un exemple (apparaît sur la facture et l'e-mail).");
if (!env.SHOP_EMAIL || /example\.com/i.test(env.SHOP_EMAIL)) problems.push("SHOP_EMAIL non défini (adresse de réponse des clients).");
if (!env.SHOP_IBAN) console.log("Info : SHOP_IBAN vide → le virement n'est pas proposé à la commande.");

if (problems.length) {
  console.log("\nÀ corriger :");
  for (const p of problems) console.log(" -", p);
  process.exitCode = 1;
} else {
  console.log("\nTout est en ordre.");
}
