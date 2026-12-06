import "server-only";
import { AccountLinkEmail } from "@/emails/AccountLinkEmail";
import { sendEmail } from "@/lib/email";
import { translator } from "@/i18n/translator";

type AuthEmailUser = { id: string; email: string; name: string };

function accountLinkEmail(kind: "verify" | "reset", user: AuthEmailUser, url: string) {
  const t = translator();
  return (
    <AccountLinkEmail
      preview={t(`emails.${kind}.preview`)}
      title={t(`emails.${kind}.title`)}
      greeting={t(`emails.${kind}.greeting`, { name: user.name })}
      body={t(`emails.${kind}.body`)}
      cta={t(`emails.${kind}.cta`)}
      url={url}
      ignore={t("emails.ignore")}
      linkFallback={t("emails.linkFallback")}
      footer={t("emails.footer")}
    />
  );
}

export async function sendVerificationEmail(user: AuthEmailUser, url: string): Promise<void> {
  await sendEmail({
    to: user.email,
    subject: translator()("emails.verify.subject"),
    template: "auth.verify",
    react: accountLinkEmail("verify", user, url),
    userId: user.id,
  });
}

export async function sendPasswordResetEmail(user: AuthEmailUser, url: string): Promise<void> {
  await sendEmail({
    to: user.email,
    subject: translator()("emails.reset.subject"),
    template: "auth.reset",
    react: accountLinkEmail("reset", user, url),
    userId: user.id,
  });
}
