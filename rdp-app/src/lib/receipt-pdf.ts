import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";

// Payment receipt (docs/RDPFLEX_SPEC.md §8, "reçus téléchargeables"): one A4
// page in the site's language (ink on white, hairlines, no colour fill).
// Built with the standard Helvetica font (WinAnsi): accents and € are
// supported; the special spaces produced by Intl are replaced.

export type ReceiptData = {
  number: string;
  paidAt: Date;
  seller: { name: string; address: string; registration: string; vatNumber: string };
  customer: { name: string; email: string; country: string | null };
  lines: Array<{ label: string; detail?: string; amount: string }>;
  total: string;
  method: string;
  refunded?: string | null;
  footer: string;
};

const INK = rgb(0.098, 0.098, 0.106);
const SUBTLE = rgb(0.4, 0.4, 0.42);
const LINE = rgb(0.882, 0.882, 0.882);

/** WinAnsi cannot encode narrow or non-breaking spaces (Intl money and dates). */
export const pdfSafe = (text: string) => text.replace(/[   ]/g, " ").replace(/[‘’]/g, "'");

function text(page: PDFPage, value: string, x: number, y: number, font: PDFFont, size: number, color = INK) {
  page.drawText(pdfSafe(value), { x, y, size, font, color });
}

function rightText(page: PDFPage, value: string, right: number, y: number, font: PDFFont, size: number, color = INK) {
  const safe = pdfSafe(value);
  page.drawText(safe, { x: right - font.widthOfTextAtSize(safe, size), y, size, font, color });
}

function hairline(page: PDFPage, y: number) {
  page.drawLine({ start: { x: 56, y }, end: { x: 539, y }, thickness: 0.5, color: LINE });
}

export async function buildReceiptPdf(data: ReceiptData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(pdfSafe(`Reçu ${data.number}`));
  pdf.setAuthor(pdfSafe(data.seller.name));
  pdf.setCreationDate(data.paidAt);
  const page = pdf.addPage([595.28, 841.89]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" }).format(data.paidAt);

  let y = 780;
  text(page, "RDPFlex", 56, y, bold, 20);
  rightText(page, "Reçu de paiement", 539, y + 4, regular, 12, SUBTLE);
  rightText(page, data.number, 539, y - 12, bold, 11);
  y -= 44;
  hairline(page, y);

  y -= 28;
  text(page, "Vendeur", 56, y, regular, 9, SUBTLE);
  text(page, "Client", 310, y, regular, 9, SUBTLE);
  y -= 16;
  const sellerLines = [data.seller.name, data.seller.address, data.seller.registration, data.seller.vatNumber ? `TVA : ${data.seller.vatNumber}` : ""].filter(Boolean);
  const customerLines = [data.customer.name, data.customer.email, data.customer.country ?? ""].filter(Boolean);
  for (let i = 0; i < Math.max(sellerLines.length, customerLines.length); i++) {
    if (sellerLines[i]) text(page, sellerLines[i], 56, y, regular, 10);
    if (customerLines[i]) text(page, customerLines[i], 310, y, regular, 10);
    y -= 14;
  }

  y -= 14;
  text(page, `Payé le ${date}`, 56, y, regular, 10);
  rightText(page, `Moyen de paiement : ${data.method}`, 539, y, regular, 10);
  y -= 24;
  hairline(page, y);
  y -= 18;
  text(page, "Désignation", 56, y, regular, 9, SUBTLE);
  rightText(page, "Montant", 539, y, regular, 9, SUBTLE);
  y -= 10;
  hairline(page, y);

  for (const line of data.lines) {
    y -= 20;
    text(page, line.label, 56, y, regular, 11);
    rightText(page, line.amount, 539, y, regular, 11);
    if (line.detail) {
      y -= 14;
      text(page, line.detail, 56, y, regular, 9, SUBTLE);
    }
    y -= 10;
    hairline(page, y);
  }

  y -= 28;
  text(page, "Total payé", 330, y, regular, 11);
  rightText(page, data.total, 539, y, bold, 16);
  if (data.refunded) {
    y -= 22;
    text(page, "Remboursé", 330, y, regular, 10, SUBTLE);
    rightText(page, data.refunded, 539, y, regular, 10, SUBTLE);
  }

  text(page, data.footer, 56, 56, regular, 8, SUBTLE);
  return pdf.save();
}
