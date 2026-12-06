import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_ADDRESS, BRAND_COMPANY, BRAND_NAME, BRAND_SIREN, BRAND_VAT } from "@/content/brand";
import { isFilled } from "@/content/contact-info";
import ContactForm from "@/components/forms/ContactForm";
import ServiceHero from "@/components/service/ServiceHero";
import ServiceIcon from "@/components/service/ServiceIcon";
import { ChannelCards, ContactList, HoursCard, SectionTitle } from "@/components/service/ServiceBlocks";
import { getFaqItems } from "@/server/data";
import { faqAnchor } from "@/lib/faq-anchor";
import { frenchSpacing } from "@/lib/typography";

export const metadata: Metadata = {
  title: `Contact | ${BRAND_NAME}`,
  description: `Téléphone, e-mail, rendez-vous ou visite en boutique : toutes les façons de joindre ${BRAND_NAME}.`,
};

export const dynamic = "force-dynamic";

/** "Service et contact": every way to reach the shop, and the message form. */
export default async function ContactPage() {
  const faq = (await getFaqItems()).slice(0, 4);
  // Company details show once brand.ts carries the real ones (never a placeholder).
  const company = [
    { label: "Raison sociale", value: BRAND_COMPANY },
    { label: "Siège social", value: BRAND_ADDRESS },
    { label: "SIREN", value: BRAND_SIREN },
    { label: "N° de TVA", value: BRAND_VAT },
  ].filter((row) => isFilled(row.value));

  return (
    <div className="svc">
      <ServiceHero
        eyebrow="Service et contact"
        title={
          <>
            Un contact <strong>précieux</strong>
          </>
        }
        intro="Une question sur nos services ou nos produits, un objet à faire estimer ? Nous sommes là pour vous aider."
        image={{ src: "/images/service/contact-1200.webp", small: "/images/service/contact-700.webp", alt: "Une spécialiste conseille une cliente en boutique" }}
        crumbs={[{ label: "Contact" }]}
      >
        <Link className="svc-btn svc-btn--primary" href="/planifiez-votre-rendez-vous/">
          <ServiceIcon name="calendar" size={18} />
          Prendre rendez-vous
        </Link>
        <a className="svc-btn svc-btn--light" href="#formulaire">
          Nous écrire
        </a>
      </ServiceHero>

      <section className="svc-section">
        <div className="svc-container">
          <SectionTitle eyebrow="Nous joindre" intro="Choisissez le moyen qui vous convient le mieux.">
            Comment <span className="svc-nowrap">pouvons-nous</span> <strong>vous aider ?</strong>
          </SectionTitle>
          <ChannelCards />
        </div>
      </section>

      <section className="svc-section svc-section--soft" id="formulaire">
        <div className="svc-container svc-split">
          <ContactForm />
          <aside className="svc-aside">
            <div className="svc-card">
              <h3 className="svc-card__title">Nos coordonnées</h3>
              <ContactList />
            </div>
            <HoursCard />
            {faq.length > 0 ? (
              <div className="svc-card">
                <h3 className="svc-card__title">Questions fréquentes</h3>
                <ul className="svc-link-list">
                  {faq.map((item) => (
                    <li key={item.id}>
                      <Link href={`/faq/#${faqAnchor(item.id)}`}>
                        {frenchSpacing(item.question)}
                        <ServiceIcon name="arrow" size={16} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
      </section>

      {company.length > 0 ? (
        <section className="svc-section">
          <div className="svc-container">
            <SectionTitle eyebrow="Informations légales">
              L&rsquo;entreprise <strong>{BRAND_NAME}</strong>
            </SectionTitle>
            <dl className="svc-facts">
              {company.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
            <p className="svc-muted">
              Retrouvez l&rsquo;ensemble de ces informations dans nos{" "}
              <Link href="/mentions-legales/">mentions légales</Link>.
            </p>
          </div>
        </section>
      ) : null}
    </div>
  );
}
