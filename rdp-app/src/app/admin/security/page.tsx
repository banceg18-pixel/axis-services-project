import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TwoFactorSetup } from "@/components/admin/TwoFactorSetup";
import { VerifyEmailNotice } from "@/components/auth/AccountActions";
import { AuthCard } from "@/components/auth/AuthCard";
import { Logo } from "@/components/layout/Logo";
import { requireUser, staffAccessIssue } from "@/server/session";

export const metadata: Metadata = { title: "Sécurité du compte — Back-office RDPFlex", robots: { index: false } };

/**
 * Staff gate: before reaching the back-office, a staff member must verify
 * their email address and enable two-factor authentication.
 */
export default async function AdminSecurityPage() {
  const user = await requireUser("/admin/security");
  const issue = staffAccessIssue(user);
  if (issue === "not-staff") redirect("/espace");
  if (issue === null) redirect("/admin");

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-canvas px-5 py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-clip">
        <div className="bg-lines absolute inset-0 opacity-10" />
      </div>
      <div className="relative z-[1] flex w-full max-w-[560px] flex-col items-center gap-10">
        <Logo href="/" />
        {issue === "email-unverified" ? (
          <AuthCard title="Confirmez votre adresse e-mail" subtitle="L'accès au back-office demande une adresse e-mail vérifiée.">
            <VerifyEmailNotice email={user.email} callbackURL="/admin/security" />
          </AuthCard>
        ) : (
          <AuthCard
            title="Activez la double authentification"
            subtitle="Obligatoire pour accéder au back-office. Vous aurez besoin d'une application d'authentification sur votre téléphone."
          >
            <TwoFactorSetup />
          </AuthCard>
        )}
      </div>
    </div>
  );
}
