// SMTP delivery for the shop's transactional e-mails.
//
// Credentials come from the environment (.env.local), never from source. With
// Gmail, SMTP_USER is the address and SMTP_PASS is a 16-character app password
// (Google account → Security → App passwords). When nothing is configured the
// mailer stays disabled and the API simply skips sending, so the checkout keeps
// working in development.
import nodemailer, { type Transporter } from "nodemailer";
import { buildInvoice } from "./invoice";
import { renderInvoicePdf } from "./invoice-pdf";
import { LOGO_CID, renderOrderConfirmation } from "./emails/order-confirmation";
import { readFileSync } from "node:fs";
import path from "node:path";
import { getShopIdentity } from "./shop-identity";
import type { Order } from "./types";

export interface MailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
  /** Set for an inline image referenced in the HTML as src="cid:…". */
  cid?: string;
}

let cached: Transporter | null | undefined;

function env(name: string): string | null {
  const value = process.env[name];
  return value && value.trim() ? value.trim() : null;
}

export function isMailerConfigured(): boolean {
  return Boolean(env("SMTP_USER") && env("SMTP_PASS"));
}

function transporter(): Transporter | null {
  if (cached !== undefined) return cached;

  const user = env("SMTP_USER");
  const pass = env("SMTP_PASS");
  if (!user || !pass) {
    cached = null;
    return cached;
  }

  const host = env("SMTP_HOST") ?? "smtp.hostinger.com";
  const port = Number(env("SMTP_PORT") ?? 465);
  cached = nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
    auth: { user, pass },
  });
  return cached;
}

/** "Maison Joubert <compte@gmail.com>" — the sender the customer sees. */
export async function fromHeader(): Promise<string> {
  const shop = await getShopIdentity();
  const address = env("SMTP_FROM") ?? env("SMTP_USER") ?? shop.email;
  const name = "Maison Joubert";
  return `${name} <${address}>`;
}

export interface SendResult {
  sent: boolean;
  skipped?: string;
  messageId?: string;
}

export async function sendMail(options: {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: MailAttachment[];
  replyTo?: string;
}): Promise<SendResult> {
  const transport = transporter();
  if (!transport) return { sent: false, skipped: "SMTP non configuré (voir .env.local)" };

  const shop = await getShopIdentity();
  const info = await transport.sendMail({
    from: await fromHeader(),
    to: options.to,
    replyTo: options.replyTo ?? shop.email,
    subject: options.subject,
    text: options.text,
    html: options.html,
    attachments: options.attachments,
  });
  return { sent: true, messageId: info.messageId };
}

/** Confirms whether the SMTP credentials actually authenticate. */
export async function verifyMailer(): Promise<{ ok: boolean; error?: string }> {
  const transport = transporter();
  if (!transport) return { ok: false, error: "SMTP non configuré" };
  try {
    await transport.verify();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

/** The PNG logo under public/ (e-mail clients cannot show SVG), or null. */
function readLogo(logo: string | null): Buffer | null {
  if (!logo || /\.svg$/i.test(logo)) return null;
  try {
    return readFileSync(path.join(process.cwd(), "public", logo.replace(/^\//, "")));
  } catch {
    return null;
  }
}

/** Builds the invoice PDF + confirmation e-mail for an order and sends it. */
export async function sendOrderConfirmation(order: Order): Promise<SendResult> {
  const invoice = await buildInvoice(order);
  const logo = readLogo(invoice.shop.logo);
  const email = renderOrderConfirmation(invoice, { logo: Boolean(logo) });
  const pdf = await renderInvoicePdf(invoice);

  return sendMail({
    to: order.customer.email,
    subject: email.subject,
    html: email.html,
    text: email.text,
    attachments: [
      { filename: `Facture d'achat ${invoice.orderReference}.pdf`, content: pdf, contentType: "application/pdf" },
      ...(logo
        ? [{ filename: "logo.png", content: logo, contentType: "image/png", cid: LOGO_CID }]
        : []),
    ],
  });
}

export async function sendContactNotification(message: {
  reference: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
}): Promise<SendResult> {
  const shop = await getShopIdentity();
  const notifySubject = `[Contact ${message.reference}] ${message.firstName} ${message.lastName} — ${message.subject}`;
  const notifyText = `Nouveau message de contact reçu sur ${shop.name} :

Référence : ${message.reference}
Client : ${message.firstName} ${message.lastName}
Email : ${message.email}
Téléphone : ${message.phone || "Non renseigné"}
Sujet : ${message.subject}

Message :
${message.message}
`;
  const notifyHtml = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px;">
      <h2 style="color: #1f3352; border-bottom: 2px solid #1f3352; padding-bottom: 8px;">Nouveau message de contact</h2>
      <p><strong>Référence :</strong> ${message.reference}</p>
      <p><strong>Client :</strong> ${message.firstName} ${message.lastName}</p>
      <p><strong>Email :</strong> <a href="mailto:${message.email}">${message.email}</a></p>
      <p><strong>Téléphone :</strong> ${message.phone || "Non renseigné"}</p>
      <p><strong>Sujet :</strong> ${message.subject}</p>
      <div style="background: #f7f9fa; border-left: 4px solid #1f3352; padding: 12px 16px; margin: 16px 0;">
        <p style="margin: 0; white-space: pre-wrap;">${message.message}</p>
      </div>
    </div>
  `;

  // Notification to shop team
  await sendMail({
    to: shop.email,
    replyTo: message.email,
    subject: notifySubject,
    text: notifyText,
    html: notifyHtml,
  }).catch(() => undefined);

  // Acknowledgment to the sender
  return sendMail({
    to: message.email,
    subject: `Votre message à ${shop.name} (Réf. ${message.reference})`,
    text: `Bonjour ${message.firstName} ${message.lastName},\n\nNous avons bien reçu votre demande concernant « ${message.subject} ».\nNotre équipe vous répondra sous 1 jour ouvrable.\n\nRappel de votre message :\n${message.message}\n\nCordialement,\nL'équipe ${shop.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px;">
        <h2 style="color: #1f3352;">Confirmation de réception</h2>
        <p>Bonjour ${message.firstName} ${message.lastName},</p>
        <p>Nous vous confirmons la bonne réception de votre message (référence : <strong>${message.reference}</strong>).</p>
        <p>Notre équipe l'examine avec attention et vous répondra sous 1 jour ouvrable.</p>
        <div style="background: #f7f9fa; border-left: 4px solid #1f3352; padding: 12px 16px; margin: 16px 0;">
          <p style="margin: 0; white-space: pre-wrap;">${message.message}</p>
        </div>
        <p>Cordialement,<br><strong>L'équipe ${shop.name}</strong></p>
      </div>
    `,
  });
}

export async function sendAppointmentNotification(appointment: {
  reference: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  locationTitle: string;
  date: string;
  time: string;
  purpose: string;
}): Promise<SendResult> {
  const shop = await getShopIdentity();
  const notifySubject = `[Rendez-vous ${appointment.reference}] ${appointment.firstName} ${appointment.lastName} — ${appointment.date} à ${appointment.time}`;
  const notifyText = `Nouveau rendez-vous réservé sur ${shop.name} :

Référence : ${appointment.reference}
Client : ${appointment.firstName} ${appointment.lastName}
Email : ${appointment.email}
Téléphone : ${appointment.phone || "Non renseigné"}
Bureau : ${appointment.locationTitle}
Date : ${appointment.date}
Heure : ${appointment.time}
Motif : ${appointment.purpose}
`;
  const notifyHtml = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px;">
      <h2 style="color: #1f3352; border-bottom: 2px solid #1f3352; padding-bottom: 8px;">Nouveau rendez-vous réservé</h2>
      <p><strong>Référence :</strong> ${appointment.reference}</p>
      <p><strong>Client :</strong> ${appointment.firstName} ${appointment.lastName}</p>
      <p><strong>Email :</strong> <a href="mailto:${appointment.email}">${appointment.email}</a></p>
      <p><strong>Téléphone :</strong> ${appointment.phone || "Non renseigné"}</p>
      <p><strong>Bureau :</strong> ${appointment.locationTitle}</p>
      <p><strong>Date & heure :</strong> ${appointment.date} à ${appointment.time}</p>
      <p><strong>Motif :</strong> ${appointment.purpose}</p>
    </div>
  `;

  await sendMail({
    to: shop.email,
    replyTo: appointment.email,
    subject: notifySubject,
    text: notifyText,
    html: notifyHtml,
  }).catch(() => undefined);

  return sendMail({
    to: appointment.email,
    subject: `Confirmation de votre rendez-vous — ${shop.name} (${appointment.date} à ${appointment.time})`,
    text: `Bonjour ${appointment.firstName} ${appointment.lastName},\n\nVotre rendez-vous est confirmé pour le ${appointment.date} à ${appointment.time} au bureau : ${appointment.locationTitle}.\nRéférence : ${appointment.reference}\n\nCordialement,\nL'équipe ${shop.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px;">
        <h2 style="color: #1f3352;">Votre rendez-vous est confirmé</h2>
        <p>Bonjour ${appointment.firstName} ${appointment.lastName},</p>
        <p>Nous vous confirmons votre rendez-vous chez <strong>${shop.name}</strong> :</p>
        <ul>
          <li><strong>Bureau :</strong> ${appointment.locationTitle}</li>
          <li><strong>Date :</strong> ${appointment.date}</li>
          <li><strong>Heure :</strong> ${appointment.time}</li>
          <li><strong>Référence :</strong> ${appointment.reference}</li>
        </ul>
        <p>Nos spécialistes vous recevront dans les meilleures conditions.</p>
        <p>Cordialement,<br><strong>L'équipe ${shop.name}</strong></p>
      </div>
    `,
  });
}

export async function sendEstimationNotification(estimation: {
  reference: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  material: string;
  weightGrams: number;
  low: number;
  high: number;
}): Promise<SendResult | null> {
  const shop = await getShopIdentity();
  const name = [estimation.firstName, estimation.lastName].filter(Boolean).join(" ") || "Visiteur";
  const subject = `[Estimation ${estimation.reference}] ${name} — ${estimation.material} (${estimation.weightGrams}g)`;
  const text = `Nouvelle demande d'estimation reçue sur ${shop.name} :

Référence : ${estimation.reference}
Contact : ${name}
Email : ${estimation.email || "Non renseigné"}
Téléphone : ${estimation.phone || "Non renseigné"}
Métal : ${estimation.material}
Poids : ${estimation.weightGrams} g
Fourchette estimée : ${estimation.low} € – ${estimation.high} €
`;

  await sendMail({
    to: shop.email,
    replyTo: estimation.email || undefined,
    subject,
    text,
    html: `<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222;">
      <h2 style="color: #1f3352;">Nouvelle demande d'estimation</h2>
      <p><strong>Référence :</strong> ${estimation.reference}</p>
      <p><strong>Contact :</strong> ${name} (${estimation.email || ""})</p>
      <p><strong>Téléphone :</strong> ${estimation.phone || "Non renseigné"}</p>
      <p><strong>Détails :</strong> ${estimation.material} - ${estimation.weightGrams} g</p>
      <p><strong>Fourchette indicative :</strong> ${estimation.low} € – ${estimation.high} €</p>
    </div>`,
  }).catch(() => undefined);

  if (estimation.email) {
    return sendMail({
      to: estimation.email,
      subject: `Votre estimation indicative — ${shop.name} (Réf. ${estimation.reference})`,
      text: `Bonjour ${name},\n\nVoici votre estimation indicative pour vos métaux précieux (${estimation.material}, ${estimation.weightGrams}g) : de ${estimation.low} € à ${estimation.high} €.\n\nNos experts restent à votre disposition en bureau pour une expertise définitive gratuite.\n\nCordialement,\nL'équipe ${shop.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px;">
          <h2 style="color: #1f3352;">Votre estimation indicative</h2>
          <p>Bonjour ${name},</p>
          <p>Nous avons bien calculé l'estimation indicative pour vos objets en <strong>${estimation.material}</strong> (${estimation.weightGrams} g) :</p>
          <p style="font-size: 20px; font-weight: bold; color: #1f3352;">${estimation.low} € – ${estimation.high} €</p>
          <p>Cette estimation s'appuie sur le cours actuel des métaux précieux. L'offre définitive vous sera faite gratuitement lors de votre rendez-vous en bureau après examen de vos objets.</p>
          <p>Cordialement,<br><strong>L'équipe ${shop.name}</strong></p>
        </div>
      `,
    });
  }
  return null;
}

