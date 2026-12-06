import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PasswordForm, ProfileForm } from "@/components/account/AccountForms";
import { TwoFactorSetup } from "@/components/admin/TwoFactorSetup";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("space.account");
  return { title: t("metaTitle"), robots: { index: false } };
}

function Panel({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-[0.5px] border-line bg-white p-6 md:grid-cols-[240px_1fr]">
      <div className="flex flex-col items-start gap-2">
        <h2 className="type-title text-ink">{title}</h2>
        {aside}
      </div>
      <div className="flex max-w-[480px] flex-col gap-4">{children}</div>
    </section>
  );
}

/** Profile, password, optional two-factor authentication. */
export default async function AccountPage() {
  const user = await requireUser("/espace/compte");
  const t = await getTranslations("space.account");
  return (
    <>
      <h1 className="type-heading text-ink">{t("title")}</h1>
      <Panel title={t("profile")}>
        <ProfileForm name={user.name} email={user.email} />
      </Panel>
      <Panel title={t("password")}>
        <PasswordForm />
      </Panel>
      <Panel title={t("twoFactor")} aside={user.twoFactorEnabled ? <StatusBadge tone="success">{t("enabled")}</StatusBadge> : <StatusBadge>{t("disabled")}</StatusBadge>}>
        {user.twoFactorEnabled ? <p className="type-body text-subtle">{t("twoFactorOn")}</p> : (
          <>
            <p className="type-body text-subtle">{t("twoFactorOff")}</p>
            <TwoFactorSetup doneHref="/espace/compte" />
          </>
        )}
      </Panel>
    </>
  );
}
