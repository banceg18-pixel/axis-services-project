import type { Metadata } from "next";
import { BRAND_NAME } from "@/content/brand";
import NewsletterNotice from "@/components/newsletter/NewsletterNotice";
import UnsubscribeButton from "@/components/newsletter/UnsubscribeButton";
import { isValidToken } from "@/server/newsletter";

export const metadata: Metadata = { title: `Désinscription | ${BRAND_NAME}`, robots: { index: false } };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ email?: string; token?: string }> };

/**
 * The unsubscribe link of each news e-mail. It asks for a click rather than
 * acting on arrival: mail scanners open links on their own.
 */
export default async function NewsletterUnsubscribePage({ searchParams }: Props) {
  const { email = "", token = "" } = await searchParams;
  const address = email.trim().toLowerCase();

  if (!address || !isValidToken(address, token)) {
    return (
      <NewsletterNotice tone="error" title="Lien invalide">
        <p>Ce lien de désinscription n&rsquo;est pas valide. Utilisez celui du dernier e-mail reçu.</p>
      </NewsletterNotice>
    );
  }
  return (
    <NewsletterNotice tone="info" title="Se désinscrire">
      <UnsubscribeButton email={address} token={token} />
    </NewsletterNotice>
  );
}
