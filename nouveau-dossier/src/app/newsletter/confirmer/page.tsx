import type { Metadata } from "next";
import { BRAND_NAME } from "@/content/brand";
import NewsletterNotice from "@/components/newsletter/NewsletterNotice";
import { isValidToken, setStatus } from "@/server/newsletter";

export const metadata: Metadata = { title: `Newsletter | ${BRAND_NAME}`, robots: { index: false } };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ email?: string; token?: string }> };

/** The link of the confirmation e-mail: pending → confirmed. */
export default async function NewsletterConfirmPage({ searchParams }: Props) {
  const { email = "", token } = await searchParams;
  const address = email.trim().toLowerCase();
  const confirmed = address && isValidToken(address, token) ? await setStatus(address, "confirmed") : false;

  return confirmed ? (
    <NewsletterNotice tone="success" title="Inscription confirmée">
      <p>
        Merci ! L&rsquo;adresse <strong>{address}</strong> recevra désormais nos actualités dès leur publication.
      </p>
    </NewsletterNotice>
  ) : (
    <NewsletterNotice tone="error" title="Lien invalide">
      <p>Ce lien de confirmation n&rsquo;est pas valide. Inscrivez-vous de nouveau depuis le bas de n&rsquo;importe quelle page.</p>
    </NewsletterNotice>
  );
}
