import type { Metadata } from "next";
import { BRAND_NAME } from "@/content/brand";
import NewsletterNotice from "@/components/newsletter/NewsletterNotice";

export const metadata: Metadata = { title: `Newsletter | ${BRAND_NAME}`, robots: { index: false } };

/** Where a new subscriber is sent: the confirmation e-mail is on its way. */
export default function NewsletterPendingPage() {
  return (
    <NewsletterNotice tone="info" title="Vérifiez votre boîte mail">
      <p>
        Nous venons de vous envoyer un e-mail : cliquez sur le lien qu&rsquo;il contient pour confirmer votre
        inscription. Pensez à regarder dans vos courriers indésirables s&rsquo;il n&rsquo;arrive pas.
      </p>
    </NewsletterNotice>
  );
}
