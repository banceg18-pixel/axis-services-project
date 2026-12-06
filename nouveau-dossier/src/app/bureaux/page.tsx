import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_NAME } from "@/content/brand";
import { SHOP_ADDRESS } from "@/content/contact-info";
import ServiceHero from "@/components/service/ServiceHero";
import ServiceIcon, { type IconName } from "@/components/service/ServiceIcon";
import { ContactList, HoursCard, MapCard, SectionTitle, ServiceCta } from "@/components/service/ServiceBlocks";
import { getLocations } from "@/server/locations";

export const metadata: Metadata = {
  title: `Nous rendre visite | ${BRAND_NAME}`,
  description: `Adresse, horaires et conseils pour votre visite chez ${BRAND_NAME}, avec ou sans rendez-vous.`,
};

export const dynamic = "force-dynamic";

const PREPARE: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "id",
    title: "Une pièce d’identité",
    text: "Elle est obligatoire pour toute vente d’or ou d’objets précieux : la loi impose d’enregistrer l’identité du vendeur.",
  },
  {
    icon: "gem",
    title: "Vos objets",
    text: "Bijoux, pièces, lingots, montres : apportez-les tels quels, inutile de les nettoyer.",
  },
  {
    icon: "news",
    title: "Vos justificatifs",
    text: "Factures, certificats ou boîtes d’origine, si vous les avez : ils facilitent l’estimation.",
  },
];

/** "Bureaux et heures d'ouverture": the shop, its hours, and how a visit goes. */
export default function BureauxPage() {
  // Further branches, once added in /admin/bureaux (locations.json is empty today).
  const locations = getLocations().filter((location) => !location.disabled);

  return (
    <div className="svc">
      <ServiceHero
        eyebrow="Service et contact"
        title={
          <>
            Nous rendre <strong>visite</strong>
          </>
        }
        intro="Estimation, conseil, achat ou vente : nos spécialistes vous reçoivent en boutique, avec ou sans rendez-vous."
        image={{ src: "/images/service/boutique-700.webp", alt: "Un spécialiste examine une bague" }}
        crumbs={[{ label: "Service et contact", href: "/contact/" }, { label: "Nous rendre visite" }]}
      >
        <Link className="svc-btn svc-btn--primary" href="/planifiez-votre-rendez-vous/">
          <ServiceIcon name="calendar" size={18} />
          Prendre rendez-vous
        </Link>
        <a className="svc-btn svc-btn--light" href="#horaires">
          Voir les horaires
        </a>
      </ServiceHero>

      <section className="svc-section">
        <div className="svc-container svc-split svc-split--even">
          <div className="svc-stack">
            <SectionTitle eyebrow="Notre boutique">
              Venez nous <strong>rencontrer</strong>
            </SectionTitle>
            <p className="svc-lead">
              Un bijou, une pièce ou un lingot à faire estimer, un conseil avant d&rsquo;acheter ou de vendre ? Nos
              spécialistes vous reçoivent dans un cadre calme et discret pour examiner vos objets et répondre à vos
              questions.
            </p>
            <div className="svc-card">
              <ContactList />
            </div>
            <div className="svc-actions">
              {SHOP_ADDRESS ? (
                <a
                  className="svc-btn svc-btn--primary"
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(SHOP_ADDRESS)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ServiceIcon name="pin" size={18} />
                  Itinéraire
                </a>
              ) : null}
              <Link className={`svc-btn ${SHOP_ADDRESS ? "svc-btn--ghost" : "svc-btn--primary"}`} href="/contact/">
                Nous contacter
              </Link>
            </div>
          </div>
          <MapCard />
        </div>
      </section>

      {locations.length > 0 ? (
        <section className="svc-section svc-section--soft">
          <div className="svc-container">
            <SectionTitle eyebrow="Nos adresses">
              Nos <strong>boutiques</strong>
            </SectionTitle>
            <ul className="svc-grid svc-grid--3">
              {locations.map((location) => (
                <li key={location.id} className="svc-card">
                  <h3 className="svc-card__title">{location.title}</h3>
                  <p className="svc-card__text">
                    {location.address}
                    <br />
                    {location.zipcode} {location.city}
                  </p>
                  <Link className="svc-card__link" href={`/${location.slug.replace(/^\/+|\/+$/g, "")}/`}>
                    Voir la boutique <ServiceIcon name="arrow" size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="svc-section svc-section--soft" id="horaires">
        <div className="svc-container">
          <SectionTitle eyebrow="Horaires" intro="Choisissez la formule qui vous convient : sur rendez-vous pour être reçu à l’heure prévue, ou sans rendez-vous.">
            Quand nous <strong>rendre visite ?</strong>
          </SectionTitle>
          <div className="svc-grid svc-grid--3">
            <HoursCard title="Horaires d’ouverture" />
            <div className="svc-card svc-visit" id="sur-rendez-vous">
              <span className="svc-card__icon">
                <ServiceIcon name="calendar" />
              </span>
              <h3 className="svc-card__title">Sur rendez-vous</h3>
              <p className="svc-card__text">
                Réservez un créneau en ligne : un spécialiste vous reçoit à l&rsquo;heure que vous avez choisie.
              </p>
              <Link className="svc-card__link" href="/planifiez-votre-rendez-vous/">
                Choisir un créneau <ServiceIcon name="arrow" size={16} />
              </Link>
            </div>
            <div className="svc-card svc-visit" id="visite-sans-rendez-vous">
              <span className="svc-card__icon">
                <ServiceIcon name="walk" />
              </span>
              <h3 className="svc-card__title">Visite sans rendez-vous</h3>
              <p className="svc-card__text">
                Passez nous voir pendant les heures d&rsquo;ouverture : un spécialiste vous reçoit dès qu&rsquo;il est
                disponible.
              </p>
              <a className="svc-card__link" href="#preparer">
                Préparer ma visite <ServiceIcon name="arrow" size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="svc-section" id="preparer">
        <div className="svc-container">
          <SectionTitle eyebrow="Avant de venir" center>
            Préparer votre <strong>visite</strong>
          </SectionTitle>
          <ol className="svc-grid svc-grid--3 svc-steps">
            {PREPARE.map((item, index) => (
              <li key={item.title} className="svc-card svc-steps__item">
                <span className="svc-steps__num" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="svc-card__icon">
                  <ServiceIcon name={item.icon} />
                </span>
                <h3 className="svc-card__title">{item.title}</h3>
                <p className="svc-card__text">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ServiceCta
        title={
          <>
            Un objet à faire <strong>estimer ?</strong>
          </>
        }
        text="Réservez votre créneau en ligne, ou posez-nous vos questions : nous vous répondons avec plaisir."
      />
    </div>
  );
}
