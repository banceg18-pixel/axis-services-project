"use client";

import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { useState, type FormEvent } from "react";
import { useAuthError } from "@/components/auth/useAuthError";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { authClient } from "@/lib/auth-client";

type Step = { name: "password" } | { name: "scan"; qr: string; secret: string; backupCodes: string[] };

/** Two-step TOTP activation: confirm the password, then scan and confirm a code. */
/** `doneHref`: where to go once enabled (the back-office for staff, the account page for customers). */
export function TwoFactorSetup({ doneHref = "/admin" }: { doneHref?: string }) {
  const router = useRouter();
  const toMessage = useAuthError();
  const [step, setStep] = useState<Step>({ name: "password" });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    const { data, error: authError } = await authClient.twoFactor.enable({ password, issuer: "RDPFlex" });
    setPending(false);
    if (authError || !data || data.method !== "totp") {
      setError(toMessage(authError));
      return;
    }
    const secret = new URL(data.totpURI).searchParams.get("secret") ?? "";
    const qr = await QRCode.toDataURL(data.totpURI, { margin: 1, width: 192, color: { dark: "#19191b", light: "#ffffff" } });
    setStep({ name: "scan", qr, secret, backupCodes: data.backupCodes });
  }

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const code = String(new FormData(event.currentTarget).get("code") ?? "").replace(/\s/g, "");
    const { error: authError } = await authClient.twoFactor.verifyTotp({ code });
    if (authError) {
      setError(toMessage(authError));
      setPending(false);
      return;
    }
    router.push(doneHref);
    router.refresh();
  }

  if (step.name === "password") {
    return (
      <form onSubmit={start} className="flex flex-col gap-5">
        <Field label="Mot de passe du compte" name="password" type="password" autoComplete="current-password" required />
        {error && <Notice tone="danger">{error}</Notice>}
        <SubmitButton pending={pending} pendingLabel="Préparation…">
          Continuer
        </SubmitButton>
      </form>
    );
  }

  return (
    <form onSubmit={confirm} className="flex flex-col gap-5">
      <ol className="type-body flex list-decimal flex-col gap-2 pl-5 text-ink">
        <li>Ouvrez votre application d&apos;authentification (Google Authenticator, Microsoft Authenticator, 1Password…).</li>
        <li>Scannez ce QR code, ou saisissez la clé à la main.</li>
        <li>Entrez le code à 6 chiffres affiché.</li>
      </ol>
      <div className="flex flex-col items-start gap-4 md:flex-row md:items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={step.qr} alt="QR code d'activation de la double authentification" width={192} height={192} className="border-[0.5px] border-line" />
        <div className="flex flex-col gap-1">
          <span className="type-caption text-subtle">Clé</span>
          <code className="font-mono text-[13px] break-all text-ink">{step.secret}</code>
        </div>
      </div>
      <Notice tone="warning" title="Codes de secours">
        <p>Conservez-les en lieu sûr : chacun permet une connexion si vous perdez votre téléphone. Ils ne seront plus affichés.</p>
        <ul className="mt-2 grid grid-cols-2 gap-1 font-mono text-[13px] md:grid-cols-5">
          {step.backupCodes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </Notice>
      <Field label="Code à 6 chiffres" name="code" inputMode="numeric" autoComplete="one-time-code" required className="font-mono tracking-[0.2em]" />
      {error && <Notice tone="danger">{error}</Notice>}
      <SubmitButton pending={pending} pendingLabel="Vérification…">
        Activer la double authentification
      </SubmitButton>
    </form>
  );
}
