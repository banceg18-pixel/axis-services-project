// Order confirmation email template — Maison Joubert branding & legal info
import type { Invoice } from "../invoice";

function escape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value) + " €";
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

/** Content-ID under which the mailer attaches the logo image. */
export const LOGO_CID = "logo@maisonjoubert";

export function renderOrderConfirmation(
  invoice: Invoice,
  options: { logo?: boolean } = {}
): RenderedEmail {
  const { shop } = invoice;

  // Subject as requested
  const subject = "Rappel : confirmez votre commande";

  // Greeting: "Cher Monsieur, chère Madame [NOM],"
  const lastName = invoice.customer.lastName || invoice.customer.name || "";
  const salutationName = lastName ? lastName.toUpperCase() : "";
  const greeting = salutationName
    ? `Cher Monsieur, chère Madame ${escape(salutationName)},`
    : "Cher Monsieur, chère Madame,";
  const textGreeting = salutationName
    ? `Cher Monsieur, chère Madame ${salutationName},`
    : "Cher Monsieur, chère Madame,";

  // Bank details (renseignées via l'admin)
  const beneficiary = shop.beneficiary || shop.companyName || "";
  const iban = shop.iban || "";
  const bic = shop.bic || "";
  const bankName = shop.bankName || "";
  const country = shop.bankCountry || "France";
  const vat = shop.vat || "";
  const formattedAmount = formatMoney(invoice.amountDue > 0 ? invoice.amountDue : invoice.total);
  const orderRef = invoice.orderReference;

  // Shop identity — read from environment via shop object
  const shopName = shop.name || "Maison Joubert";
  const shopAddress = shop.addressLines?.join(" | ") || "";
  const shopPhone = shop.phone || "";
  const shopEmail = shop.email || "contacts@maisonjoubert.shop";

  // Legal details (renseignées via l'admin)
  const legalCompany = shop.companyName || "";
  const legalForm = shop.legalForm || "";
  const legalCapital = shop.capital || "";
  const legalSiren = shop.siren || "";
  const legalSiret = shop.siret || "";
  const legalRcs = shop.rcs || "";

  // ────────── HTML bank table (for virement) ──────────
  const bankTableHtml = `
    <table style="width:100%;max-width:540px;border-collapse:collapse;margin:16px 0 24px;font-size:14px;line-height:26px;color:#222;">
      <tbody>
        <tr>
          <td style="padding:3px 0;width:170px;font-weight:bold;color:#222;vertical-align:top;">Bénéficiaire :</td>
          <td style="padding:3px 0;color:#222;">${escape(beneficiary)}</td>
        </tr>
        <tr>
          <td style="padding:3px 0;font-weight:bold;color:#222;vertical-align:top;">IBAN :</td>
          <td style="padding:3px 0;font-weight:bold;color:#111;letter-spacing:0.5px;">${escape(iban)}</td>
        </tr>
        <tr>
          <td style="padding:3px 0;font-weight:bold;color:#222;vertical-align:top;">BIC / SWIFT :</td>
          <td style="padding:3px 0;color:#222;">${escape(bic)}</td>
        </tr>
        <tr>
          <td style="padding:3px 0;font-weight:bold;color:#222;vertical-align:top;">Banque :</td>
          <td style="padding:3px 0;color:#222;">${escape(bankName)}</td>
        </tr>
        <tr>
          <td style="padding:3px 0;font-weight:bold;color:#222;vertical-align:top;">Pays :</td>
          <td style="padding:3px 0;color:#222;">${escape(country)}</td>
        </tr>
        <tr>
          <td style="padding:3px 0;font-weight:bold;color:#222;vertical-align:top;">TVA :</td>
          <td style="padding:3px 0;color:#222;">${escape(vat)}</td>
        </tr>
        <tr>
          <td style="padding:3px 0;font-weight:bold;color:#222;vertical-align:top;">Montant à payer :</td>
          <td style="padding:3px 0;color:#222;font-weight:bold;">${formattedAmount}</td>
        </tr>
        <tr>
          <td style="padding:3px 0;font-weight:bold;color:#222;vertical-align:top;">Communication :</td>
          <td style="padding:3px 0;color:#222;">${escape(orderRef)}</td>
        </tr>
        <tr>
          <td style="padding:3px 0;font-weight:bold;color:#222;vertical-align:top;">Encours :</td>
          <td style="padding:3px 0;color:#222;">${formattedAmount}</td>
        </tr>
        <tr>
          <td style="padding:3px 0;font-weight:bold;color:#222;vertical-align:top;">Description :</td>
          <td style="padding:3px 0;color:#222;">${escape(orderRef)}</td>
        </tr>
      </tbody>
    </table>`;

  // ────────── HTML body — exact wording from the user ──────────
  const ps = 'style="margin:0 0 16px;color:#222;font-size:14px;line-height:22px;"';

  const htmlBody = `
      <p ${ps}>${greeting}</p>

      <p ${ps}>
        Nous vous remercions pour votre commande et votre confiance.
      </p>

      <p ${ps}>
        Comme indiqué lors de la validation, votre commande est bien enregistrée et actuellement en cours de traitement. Vous avez sélectionné le règlement par virement.
      </p>

      <p ${ps}>
        S'agissant d'une transaction sur des métaux précieux, nos opérations sont soumises à une stricte traçabilité financière ainsi qu'aux contrôles et audits réguliers de notre commissaire aux comptes.
      </p>

      <p ${ps}>
        Par ailleurs, la nature du marché implique une réservation des cours en temps réel. Afin de garantir et de bloquer définitivement le cours de votre achat, nous vous prions d'effectuer votre virement dans un délai de <strong>48 heures</strong> à compter de la réception de ce message.
      </p>

      <p ${ps}>
        Passé ce délai de 48 heures, et conformément à nos conditions générales de vente, la commande sera automatiquement annulée. Les prix initialement fixés ne pourront être maintenus et devront être réajustés selon le cours actuel du marché.
      </p>

      <p ${ps}>
        Vous pouvez effectuer votre virement à :
      </p>

      ${bankTableHtml}

      <p ${ps}>
        Dès que vous aurez effectué le paiement, vous recevrez une confirmation.
      </p>

      <p ${ps}>
        Si vous avez des questions ou des remarques, vous pouvez nous joindre avec ces coordonnées.
      </p>

      <p ${ps}>
        Nous espérons vous avoir suffisamment informé et vous remercions pour votre commande.
      </p>

      <p style="margin:24px 0 6px;color:#222;font-size:14px;line-height:22px;">
        Cordialement,
      </p>

      <p style="margin:0 0 4px;color:#222;font-size:14px;line-height:22px;">
        ${escape(shopName)},
      </p>`;

  // ────────── Full HTML document ──────────
  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escape(subject)}</title>
</head>
<body style="margin:0;padding:20px;background:#f5f6f8;font-family:Arial,Helvetica,sans-serif;color:#222;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:4px;padding:36px 32px;">
    <div style="text-align:center;margin-bottom:32px;">
      ${
        options.logo
          ? `<img src="cid:${LOGO_CID}" alt="${escape(shopName)}" width="170" style="display:inline-block;border:0;height:auto;max-width:170px;">`
          : `<span style="font-size:22px;font-weight:bold;color:#1f3352;">${escape(shopName)}</span>`
      }
    </div>

    ${htmlBody}

    <div style="margin:28px 0 32px;color:#222;font-size:14px;line-height:22px;">
      <strong>${escape(shopName)}</strong><br>
      ${escape(shopAddress)} | ${escape(shopPhone)}<br>
      <a href="mailto:${escape(shopEmail)}" style="color:#222;text-decoration:none;">${escape(shopEmail)}</a>
    </div>

    <div style="margin-top:36px;padding-top:20px;border-top:1px solid #e5e7eb;color:#555;font-size:12px;line-height:19px;">
      <p style="margin:0 0 12px;">
        Attention, ceci est un message généré automatiquement. Il est impossible d'y répondre. Veuillez contacter le service clientèle pour toute question.
      </p>
      <p style="margin:0 0 16px;">
        Toutes les transactions sont soumises aux conditions générales. Vous pouvez les consulter <a href="${escape(shop.website ?? "https://www.maisonjoubert.com")}/conditions-de-vente/" style="color:#0066cc;text-decoration:underline;">ici</a>.
      </p>
      <p style="margin:0 0 4px;color:#777;font-size:11px;line-height:16px;">
        <strong>${escape(shopName)}</strong> est exploité par <strong>${escape(legalCompany)}</strong> (${escape(legalForm)}) — Capital social : ${escape(legalCapital)}<br>
        TVA : ${escape(vat)}<br>
        SIRET : ${escape(legalSiret)} | SIREN : ${escape(legalSiren)}<br>
        RCS : ${escape(legalRcs)}<br>
        IBAN : ${escape(iban)}<br>
        BIC / SWIFT : ${escape(bic)}<br>
        Banque : ${escape(bankName)} (${escape(country)})
      </p>
    </div>
  </div>
</body>
</html>`;

  // ────────── Plain-text version ──────────
  const text = [
    textGreeting,
    "",
    "Nous vous remercions pour votre commande et votre confiance.",
    "",
    "Comme indiqué lors de la validation, votre commande est bien enregistrée et actuellement en cours de traitement. Vous avez sélectionné le règlement par virement.",
    "",
    "S'agissant d'une transaction sur des métaux précieux, nos opérations sont soumises à une stricte traçabilité financière ainsi qu'aux contrôles et audits réguliers de notre commissaire aux comptes.",
    "",
    "Par ailleurs, la nature du marché implique une réservation des cours en temps réel. Afin de garantir et de bloquer définitivement le cours de votre achat, nous vous prions d'effectuer votre virement dans un délai de 48 heures à compter de la réception de ce message.",
    "",
    "Passé ce délai de 48 heures, et conformément à nos conditions générales de vente, la commande sera automatiquement annulée. Les prix initialement fixés ne pourront être maintenus et devront être réajustés selon le cours actuel du marché.",
    "",
    "Vous pouvez effectuer votre virement à :",
    "",
    `Bénéficiaire : ${beneficiary}`,
    `IBAN : ${iban}`,
    `BIC / SWIFT : ${bic}`,
    `Banque : ${bankName}`,
    `Pays : ${country}`,
    `TVA : ${vat}`,
    `Montant à payer : ${formattedAmount}`,
    `Communication : ${orderRef}`,
    `Encours : ${formattedAmount}`,
    `Description : ${orderRef}`,
    "",
    "Dès que vous aurez effectué le paiement, vous recevrez une confirmation.",
    "",
    "Si vous avez des questions ou des remarques, vous pouvez nous joindre avec ces coordonnées.",
    "",
    "Nous espérons vous avoir suffisamment informé et vous remercions pour votre commande.",
    "",
    "Cordialement,",
    `${shopName},`,
    "",
    shopName,
    `${shopAddress} | ${shopPhone}`,
    shopEmail,
    "",
    "------------------------------------------------------------",
    "Attention, ceci est un message généré automatiquement. Il est impossible d'y répondre. Veuillez contacter le service clientèle pour toute question.",
    "",
    "Toutes les transactions sont soumises aux conditions générales. Vous pouvez les consulter ici.",
    "",
    `${shopName} est exploité par ${legalCompany} (${legalForm}) — Capital : ${legalCapital}`,
    `TVA : ${vat}`,
    `SIRET : ${legalSiret} | SIREN : ${legalSiren}`,
    `RCS : ${legalRcs}`,
    `IBAN : ${iban}`,
    `BIC / SWIFT : ${bic}`,
    `Banque : ${bankName} (${country})`,
  ].join("\n");

  return { subject, html, text };
}
