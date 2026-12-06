// Renders an Invoice to a PDF: a header (logo + order data), a grouped
// customer/delivery panel, an itemised table and a legal footer — the same
// navy + gold two-tone the site and the confirmation e-mail use, so all three
// read as one brand instead of three unrelated documents.
//
// pdfkit draws it programmatically (no headless browser at runtime); the
// barcode is a real Code128 produced by bwip-js.
import PDFDocument from "pdfkit";
import bwipjs from "bwip-js";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import type { Invoice } from "./invoice";

const PAGE_MARGIN = 48;
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const LINE = "#e5e7eb";
const PANEL = "#f5f6f8";
const GREEN = "#27794b";
/** The site's champagne accent (public/logo/maison-joubert.svg) — the second
 *  brand colour, so the invoice isn't navy-only like a generic document. */
const GOLD = "#cdb27a";
const GOLD_TINT = "#f7f1e3";

function euro(value: number, currency = "EUR"): string {
  // The PDF's built-in Helvetica has no glyph for the no-break / narrow no-break
  // spaces Intl uses as thousands separator (they print as "/"): use plain spaces.
  return new Intl.NumberFormat("fr-BE", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  })
    .format(value)
    .replace(/[  ]/g, " ");
}

async function barcodePng(text: string): Promise<Buffer | null> {
  try {
    return await bwipjs.toBuffer({
      bcid: "code128",
      text,
      scale: 2,
      height: 9,
      includetext: false,
      backgroundcolor: "FFFFFF",
    });
  } catch {
    return null;
  }
}

/** Resolves an optional logo (PNG/JPG only — pdfkit cannot embed SVG). */
function logoBuffer(logo: string | null): Buffer | null {
  if (!logo || /\.svg$/i.test(logo)) return null;
  const file = path.join(process.cwd(), "public", logo.replace(/^\//, ""));
  if (!existsSync(file)) return null;
  try {
    return readFileSync(file);
  } catch {
    return null;
  }
}

export async function renderInvoicePdf(invoice: Invoice): Promise<Buffer> {
  const { shop } = invoice;
  const shopName = "Maison Joubert";
  const accent = shop.accentColor;
  const barcode = await barcodePng(invoice.orderReference);
  const logo = logoBuffer(shop.logo);

  const doc = new PDFDocument({
    size: "A4",
    margin: PAGE_MARGIN,
    info: {
      Title: `Facture ${invoice.number}`,
      Author: shopName,
    },
  });

  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const done = new Promise<Buffer>((resolve) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
  });

  const left = PAGE_MARGIN;
  const right = doc.page.width - PAGE_MARGIN;
  const contentWidth = right - left;

  /* ---------------------------------------------------------- header */

  doc.font("Helvetica-Bold").fontSize(11).fillColor(accent).text("Données commande", left, left);

  if (logo) {
    try {
      doc.image(logo, right - 110, left - 10, { fit: [110, 68], align: "right" });
    } catch {
      /* fall through to the text logo */
    }
  }
  if (!logo) {
    doc.font("Helvetica-Bold").fontSize(18).fillColor(accent).text(shopName, right - 220, left - 4, {
      width: 220,
      align: "right",
    });
  }

  let y = left + 22;
  const field = (label: string, value: string) => {
    doc.font("Helvetica-Bold").fontSize(9).fillColor(INK).text(label, left, y, { width: 130 });
    doc.font("Helvetica").fontSize(9).fillColor(INK).text(value, left + 135, y, { width: 200 });
    y += 15;
  };
  field("Numéro de facture :", invoice.number);
  field("Numéro de commande :", invoice.orderReference);
  field("Date de la commande :", invoice.orderDate);

  // A thin gold rule closes the header — the brand's second colour, echoed
  // again on the total below, so the navy accent isn't the only one at work.
  y += 14;
  doc.moveTo(left, y).lineTo(right, y).strokeColor(GOLD).lineWidth(2).stroke();
  y += 20;

  /* ---------------------------------------------------- customer + barcode */

  // Customer, delivery and payment share one panel (light background, rounded
  // corners) instead of floating separately — this is what previously made
  // the barcode look disconnected from the rest of the header. pdfkit paints
  // in call order, so the panel itself is drawn first, sized from measured
  // content heights, then every label/value on top of it.
  const panelTop = y;
  const col2 = left + 300;
  const col2Width = right - 16 - col2;

  const customerLines = [
    invoice.customer.name,
    ...invoice.customer.addressLines,
    `Email : ${invoice.customer.email}`,
    ...(invoice.customer.phone ? [`Tél : ${invoice.customer.phone}`] : []),
  ].join("\n");
  const customerHeight = doc.font("Helvetica").fontSize(9).heightOfString(customerLines, { width: 260, lineGap: 3 });

  const blockY = panelTop + 32;
  let payY = blockY + 26 + (invoice.delivery.detail ? 13 : 0) + 8;
  const barcodeY = payY + 34;
  const col2Bottom = barcode ? barcodeY + 44 : payY + 26;

  const panelBottom = Math.max(blockY + customerHeight, col2Bottom) + 16;
  doc
    .roundedRect(left, panelTop, contentWidth, panelBottom - panelTop, 6)
    .lineWidth(1)
    .fillColor(PANEL)
    .fillAndStroke(PANEL, LINE);

  doc.font("Helvetica-Bold").fontSize(10).fillColor(accent).text("Vos coordonnées", left + 16, panelTop + 14);
  doc.font("Helvetica-Bold").fontSize(10).fillColor(accent).text("Réception", col2, panelTop + 14);

  doc.font("Helvetica").fontSize(9).fillColor(INK).text(customerLines, left + 16, blockY, { width: 260, lineGap: 3 });

  doc.font("Helvetica-Bold").fontSize(9).fillColor(INK).text("Mode de livraison", col2, blockY);
  doc.font("Helvetica").fontSize(9).text(invoice.delivery.method, col2, blockY + 13, { width: col2Width });
  if (invoice.delivery.detail) {
    doc.text(invoice.delivery.detail, col2, blockY + 26, { width: col2Width });
  }
  doc.font("Helvetica-Bold").fontSize(9).fillColor(INK).text("Mode de paiement", col2, payY);
  doc.font("Helvetica").fontSize(9).text(invoice.paymentMethod, col2, payY + 13, { width: col2Width });

  if (barcode) {
    try {
      doc.image(barcode, col2, barcodeY, { fit: [col2Width, 30] });
      doc
        .font("Helvetica")
        .fontSize(7.5)
        .fillColor(MUTED)
        .text(invoice.orderReference, col2, barcodeY + 32, { width: col2Width, align: "center" });
    } catch {
      /* barcode is decorative — skip on failure */
    }
  }

  y = panelBottom + 24;

  /* ----------------------------------------------------------- banner */

  doc.rect(left, y, 168, 24).fill(accent);
  doc.font("Helvetica-Bold").fontSize(12).fillColor("#ffffff").text("FACTURE D'ACHAT", left + 12, y + 6);
  y += 34;

  // Factual status line — not a payment-pressure notice.
  if (invoice.paid) {
    doc.font("Helvetica-Bold").fontSize(10).fillColor(GREEN).text("Commande payée — merci !", left, y);
  } else {
    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor(INK)
      .text(`Montant à régler : ${euro(invoice.amountDue, invoice.currency)}`, left, y);
  }
  y += 26;

  /* ------------------------------------------------------------ table */

  // Right-aligned money columns are laid out from the right edge so they never
  // overlap: [amount] ends at the margin, [unit] ends just before it.
  const amountX = right - 72;
  const amountW = 72;
  const unitX = amountX - 70;
  const unitW = 66;
  const cols = {
    qty: left,
    desc: left + 42,
    ref: left + 218,
    tax: left + 278,
    descW: 168,
  };
  const headerY = y;
  doc.font("Helvetica-Bold").fontSize(9).fillColor(INK);
  doc.text("Quantité", cols.qty, headerY);
  doc.text("Description", cols.desc, headerY);
  doc.text("Article", cols.ref, headerY);
  doc.text("TVA", cols.tax, headerY, { width: unitX - cols.tax - 8 });
  doc.text("À l'unité", unitX, headerY, { width: unitW, align: "right" });
  doc.text("Montant", amountX, headerY, { width: amountW, align: "right" });
  y = headerY + 16;
  doc.moveTo(left, y).lineTo(right, y).strokeColor(accent).lineWidth(1.5).stroke();
  y += 8;

  for (const line of invoice.lines) {
    const descHeight = doc.font("Helvetica").fontSize(9).heightOfString(line.description, { width: cols.descW });
    doc.font("Helvetica-Bold").fontSize(9).fillColor(INK).text(`${line.quantity}x`, cols.qty, y);
    doc.font("Helvetica").fontSize(9).fillColor(INK).text(line.description, cols.desc, y, { width: cols.descW });
    doc.fillColor(MUTED).fontSize(8).text(line.reference ?? "", cols.ref, y, { width: 56 });
    doc.text(line.taxLabel, cols.tax, y, { width: unitX - cols.tax - 8 });
    doc.fillColor(INK).fontSize(9).text(euro(line.unitPrice, invoice.currency), unitX, y, {
      width: unitW,
      align: "right",
    });
    doc.text(euro(line.lineTotal, invoice.currency), amountX, y, { width: amountW, align: "right" });
    y += Math.max(descHeight, 12) + 10;
    doc.moveTo(left, y - 4).lineTo(right, y - 4).strokeColor(LINE).lineWidth(0.5).stroke();
  }

  /* ----------------------------------------------------------- totals */

  y += 10;
  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(INK)
    .text("Frais de livraison", left + 230, y, { width: unitX + unitW - (left + 230) - 8, align: "right" });
  doc.text(invoice.shipping === 0 ? "Gratuit" : euro(invoice.shipping, invoice.currency), amountX, y, {
    width: amountW,
    align: "right",
  });
  y += 20;

  // The total gets its own gold-tinted band — the single figure that matters
  // most on the page, and the one clear echo of "Total" the confirmation
  // e-mail also uses (previously this row said "Montant" while the e-mail
  // said "Total" for the same number — now both agree).
  const bandHeight = 30;
  doc.rect(left, y - 6, contentWidth, bandHeight).fill(GOLD_TINT);
  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor(accent)
    .text("Total", left + 16, y + 2, { width: 200 });
  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor(accent)
    .text(euro(invoice.total, invoice.currency), amountX - 16, y + 2, { width: amountW + 16, align: "right" });
  y += bandHeight + 16;

  /* ------------------------------------------------------------ notes */

  doc.font("Helvetica").fontSize(8).fillColor(MUTED);
  const notes: string[] = [];
  if (!invoice.paid && invoice.paymentMethod.toLowerCase().includes("virement")) {
    const iban = shop.iban || "";
    const bic = shop.bic || "";
    const bank = shop.bankName || "";
    const beneficiary = shop.beneficiary || shop.companyName || "";
    notes.push(
      `Règlement par virement sous 48h à : ${beneficiary} — IBAN : ${iban} (BIC/SWIFT ${bic}) — Banque : ${bank}.`
    );
    notes.push(
      `Communication obligatoire : ${invoice.orderReference}.`
    );
  }
  notes.push("Ventes soumises aux conditions générales de vente consultables sur le site (page « Conditions de vente »).");
  for (const note of notes) {
    doc.text(`• ${note}`, left, y, { width: contentWidth });
    y = doc.y + 3;
  }

  /* ----------------------------------------------------------- footer */

  const footerY = doc.page.height - PAGE_MARGIN - 34;
  doc.moveTo(left, footerY - 8).lineTo(right, footerY - 8).strokeColor(GOLD).lineWidth(1).stroke();

  // Every part below is only shown once the operator has actually supplied it
  // (see shop-identity.ts) — never a stand-in company's real registration
  // details or a named individual who hasn't confirmed that role.
  const isRealCompanyName = shop.companyName && !shop.companyName.startsWith("[");
  if (isRealCompanyName) {
    doc
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .fillColor(INK)
      .text(`${shopName} est un nom commercial exploité par ${shop.companyName}`, left, footerY, {
        width: contentWidth,
        align: "center",
      });
  }

  const footerParts = [
    isRealCompanyName && shop.legalForm && !shop.legalForm.startsWith("[") ? shop.legalForm : null,
    shop.capital ? `Capital ${shop.capital}` : null,
    shop.siret ? `SIRET ${shop.siret}` : (shop.siren ? `SIREN ${shop.siren}` : null),
    shop.rcs ? shop.rcs : null,
    shop.vat ? `TVA ${shop.vat}` : null,
    shop.iban ? `IBAN ${shop.iban}` : null,
    shop.bic ? `BIC ${shop.bic}` : null,
    shop.email ? `Email : ${shop.email}` : null,
  ].filter(Boolean);

  if (footerParts.length > 0) {
    doc
      .font("Helvetica")
      .fontSize(7)
      .fillColor(MUTED)
      .text(footerParts.join("  |  "), left, footerY + (isRealCompanyName ? 11 : 0), {
        width: contentWidth,
        align: "center",
      });
  }

  doc.end();
  return done;
}
