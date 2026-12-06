import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { buildReceiptPdf, pdfSafe } from "./receipt-pdf";

describe("buildReceiptPdf", () => {
  it("builds a one-page A4 receipt, French text and euros included", async () => {
    const bytes = await buildReceiptPdf({
      number: "R-AB12CD34",
      paidAt: new Date("2026-10-06T09:41:00Z"),
      seller: { name: "RDPFlex", address: "", registration: "", vatNumber: "" },
      customer: { name: "Client Démo", email: "client@rdpflex.test", country: "France" },
      lines: [{ label: "Serveur RDP Windows — Offre Basique", detail: "4 vCPU · 8 Go · 75 Go · Paris · 30 jours · commande RDP-AB12CD", amount: "117,99 €" }],
      total: "117,99 €",
      method: "carte bancaire",
      refunded: null,
      footer: "Reçu de paiement émis par RDPFlex.",
    });
    expect(Buffer.from(bytes.slice(0, 5)).toString()).toBe("%PDF-");
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(1);
    expect(doc.getTitle()).toBe("Reçu R-AB12CD34");
  });

  it("replaces the spaces WinAnsi cannot encode", () => {
    expect(pdfSafe("117,99 € le 6 octobre")).toBe("117,99 € le 6 octobre");
  });
});
