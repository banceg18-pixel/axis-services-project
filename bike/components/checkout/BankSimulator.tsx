"use client";

import { useState } from "react";
import { formatEUR } from "@/lib/money";

/**
 * LOCAL SANDBOX bank validation screen (stands in for the Bridge-hosted bank
 * page in live mode). Shows the pre-filled transfer — amount, reference and
 * beneficiary — and lets the payer validate or refuse. On action it calls the
 * sim-complete endpoint (which emits the Bridge webhooks), then redirects to the
 * merchant callback URL.
 */
export function BankSimulator({
  orderToken,
  found,
  amount,
  reference,
  payerName,
  beneficiaryName,
  beneficiaryIban,
}: {
  orderToken: string;
  found: boolean;
  amount: number;
  reference: string;
  payerName: string;
  beneficiaryName: string;
  beneficiaryIban: string;
}) {
  const [stage, setStage] = useState<"idle" | "processing">("idle");

  async function decide(decision: "approve" | "decline") {
    setStage("processing");
    try {
      const res = await fetch("/api/bank-sim/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderToken, decision }),
      });
      const data = await res.json();
      if (data?.callbackUrl) {
        window.location.href = data.callbackUrl as string;
        return;
      }
    } catch {
      /* fall through */
    }
    setStage("idle");
  }

  return (
    <div className="fixed inset-0 z-[60] overflow-auto bg-gradient-to-b from-[#0b2a4a] to-[#07243f] px-4 py-8 text-white">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BankIcon />
            <span className="font-heading text-lg font-semibold">Votre banque</span>
          </div>
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide">
            Simulation · Bridge
          </span>
        </div>

        <div className="rounded-card border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
          {!found ? (
            <div className="py-6 text-center">
              <h1 className="text-xl font-medium">Paiement introuvable</h1>
              <p className="mt-2 text-sm text-white/60">Cette demande de paiement a expiré ou est invalide.</p>
            </div>
          ) : stage === "processing" ? (
            <div className="flex flex-col items-center py-10 text-center" data-testid="bank-processing">
              <Spinner />
              <h1 className="mt-5 text-lg font-medium">Validation du virement…</h1>
              <p className="mt-2 text-sm text-white/60">Virement instantané — crédité en quelques secondes.</p>
            </div>
          ) : (
            <div data-testid="bank-form">
              <h1 className="text-lg font-medium">Confirmer le virement</h1>
              <p className="mt-1 text-sm text-white/60">Les informations sont pré-remplies par le marchand. Vérifiez puis validez.</p>

              <dl className="mt-5 space-y-3 text-sm">
                <Row label="Montant">
                  <span className="font-heading text-xl font-semibold text-sky-300" data-testid="bank-amount">{formatEUR(amount)}</span>
                </Row>
                <Row label="Bénéficiaire"><span>{beneficiaryName}</span></Row>
                <Row label="IBAN bénéficiaire"><span className="font-mono text-xs">{beneficiaryIban}</span></Row>
                <Row label="Référence"><span className="font-mono text-xs" data-testid="bank-reference">{reference}</span></Row>
                <Row label="Donneur d'ordre"><span>{payerName}</span></Row>
              </dl>

              <button type="button" onClick={() => decide("approve")} className="mt-6 w-full rounded-btn bg-sky-400 px-5 py-3 font-heading font-medium text-[#07243f] transition-colors hover:bg-sky-300" data-testid="bank-approve">
                Valider le virement
              </button>
              <button type="button" onClick={() => decide("decline")} className="mt-3 w-full text-center text-sm text-white/60 hover:text-white" data-testid="bank-decline">
                Refuser
              </button>

              <p className="mt-5 rounded-lg bg-white/5 p-3 text-center text-xs text-white/50">
                Écran de démonstration — aucune vraie banque, aucun débit réel. Reproduit le parcours de redirection bancaire de Bridge.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3 last:border-0">
      <dt className="text-white/50">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}
function BankIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-sky-300" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10 12 4l9 6" />
      <path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18" />
    </svg>
  );
}
function Spinner() {
  return (
    <svg className="h-10 w-10 animate-spin text-sky-300" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V1C5.9 1 1 5.9 1 12h3z" />
    </svg>
  );
}
