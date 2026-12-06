import Link from "next/link";
import ServiceIcon, { type IconName } from "./ServiceIcon";
import { SHOP_ADDRESS, SHOP_EMAIL, SHOP_PHONE, openingHours } from "@/content/contact-info";
import { BRAND_NAME } from "@/content/brand";

/** Section title in the site's style: navy capitals, the <strong> part in gold. */
export function SectionTitle({
  eyebrow,
  children,
  intro,
  center,
  id,
}: {
  eyebrow?: string;
  children: React.ReactNode;
  intro?: React.ReactNode;
  center?: boolean;
  id?: string;
}) {
  return (
    <div className={`svc-heading${center ? " svc-heading--center" : ""}`}>
      {eyebrow ? <p className="svc-heading__eyebrow">{eyebrow}</p> : null}
      <h2 className="svc-heading__title" id={id}>
        {children}
      </h2>
      {intro ? <p className="svc-heading__intro">{intro}</p> : null}
    </div>
  );
}

/** Ways to reach the shop, as cards: phone, e-mail, appointment, visit. */
export function ChannelCards() {
  const cards: {
    id: string;
    icon: IconName;
    title: string;
    text: string;
    action: React.ReactNode;
  }[] = [
    {
      id: "appelez-nous",
      icon: "phone",
      title: "Appelez-nous",
      text: "Une question sur un achat, une vente ou une commande en cours ? Parlons-en de vive voix.",
      action: SHOP_PHONE ? (
        <a className="svc-card__link svc-card__link--strong" href={SHOP_PHONE.href}>
          {SHOP_PHONE.display}
        </a>
      ) : (
        <span className="svc-card__muted">Numéro communiqué prochainement</span>
      ),
    },
    {
      id: "ecrivez-nous",
      icon: "mail",
      title: "Écrivez-nous",
      text: "Pour une demande détaillée, avec les photos de vos objets si vous le souhaitez.",
      action: SHOP_EMAIL ? (
        <a className="svc-card__link svc-card__link--strong" href={`mailto:${SHOP_EMAIL}`}>
          {SHOP_EMAIL}
        </a>
      ) : (
        <a className="svc-card__link" href="#formulaire">
          Utiliser le formulaire
        </a>
      ),
    },
    {
      id: "rendez-vous",
      icon: "calendar",
      title: "Prenez rendez-vous",
      text: "Choisissez en ligne le jour et l’heure de votre estimation ou de votre conseil en boutique.",
      action: (
        <Link className="svc-card__link" href="/planifiez-votre-rendez-vous/">
          Réserver un créneau <ServiceIcon name="arrow" size={16} />
        </Link>
      ),
    },
    {
      id: "visite",
      icon: "walk",
      title: "Visite sans rendez-vous",
      text: "Passez nous voir en boutique : un spécialiste vous reçoit dès qu’il est disponible.",
      action: (
        <Link className="svc-card__link" href="/bureaux/#visite-sans-rendez-vous">
          Préparer ma visite <ServiceIcon name="arrow" size={16} />
        </Link>
      ),
    },
  ];

  return (
    <ul className="svc-channels">
      {cards.map((card) => (
        <li key={card.id} id={card.id} className="svc-card svc-channel">
          <span className="svc-card__icon">
            <ServiceIcon name={card.icon} />
          </span>
          <h3 className="svc-card__title">{card.title}</h3>
          <p className="svc-card__text">{card.text}</p>
          <div className="svc-card__action">{card.action}</div>
        </li>
      ))}
    </ul>
  );
}

/** The appointment hours (content/appointments.ts), grouped by day range. */
export function HoursCard({ id, title = "Horaires de rendez-vous" }: { id?: string; title?: string }) {
  return (
    <div className="svc-card svc-hours" id={id}>
      <h3 className="svc-card__title svc-card__title--icon">
        <ServiceIcon name="clock" size={20} />
        {title}
      </h3>
      <dl>
        {openingHours().map((row) => (
          <div key={row.days} data-closed={row.closed || undefined}>
            <dt>{row.days}</dt>
            <dd>{row.hours}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Phone, e-mail and address as a compact list (only what is filled in). */
export function ContactList() {
  return (
    <ul className="svc-contact-list">
      <li>
        <ServiceIcon name="phone" size={20} />
        <span>
          <small>Téléphone</small>
          {SHOP_PHONE ? <a href={SHOP_PHONE.href}>{SHOP_PHONE.display}</a> : "Communiqué prochainement"}
        </span>
      </li>
      {SHOP_EMAIL ? (
        <li>
          <ServiceIcon name="mail" size={20} />
          <span>
            <small>E-mail</small>
            <a href={`mailto:${SHOP_EMAIL}`}>{SHOP_EMAIL}</a>
          </span>
        </li>
      ) : null}
      <li>
        <ServiceIcon name="pin" size={20} />
        <span>
          <small>Boutique</small>
          {SHOP_ADDRESS ?? "Adresse communiquée prochainement"}
        </span>
      </li>
    </ul>
  );
}

/** "Une autre question ?" card: the other ways to get an answer. */
export function HelpCard({ title = "Besoin d’aide ?" }: { title?: string }) {
  return (
    <div className="svc-card svc-help">
      <h3 className="svc-card__title">{title}</h3>
      <p className="svc-card__text">Notre équipe vous répond et vous conseille, sans engagement.</p>
      <ContactList />
      <div className="svc-help__actions">
        <Link className="svc-btn svc-btn--primary svc-btn--block" href="/planifiez-votre-rendez-vous/">
          Prendre rendez-vous
        </Link>
        <Link className="svc-btn svc-btn--ghost svc-btn--block" href="/contact/#formulaire">
          Nous écrire
        </Link>
      </div>
    </div>
  );
}

/** The shop on a map once its address is known, a clean placeholder until then. */
export function MapCard() {
  return (
    <div className="svc-map">
      {SHOP_ADDRESS ? (
        <iframe
          title={`Plan d’accès — ${BRAND_NAME}`}
          src={`https://maps.google.com/maps?q=${encodeURIComponent(SHOP_ADDRESS)}&hl=fr&z=15&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="svc-map__placeholder">
          <span className="svc-map__pin">
            <ServiceIcon name="pin" size={28} />
          </span>
          <strong>Plan d’accès bientôt disponible</strong>
          <span>L’adresse de la boutique s’affichera ici.</span>
        </div>
      )}
    </div>
  );
}

/** Closing band with the two main actions (navy, or cream after another navy block). */
export function ServiceCta({
  title,
  text,
  light,
}: {
  title: React.ReactNode;
  text: React.ReactNode;
  light?: boolean;
}) {
  return (
    <section className="svc-section svc-section--tight">
      <div className="svc-container">
        <div className={`svc-cta${light ? " svc-cta--light" : ""}`}>
          <div className="svc-cta__text">
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <div className="svc-cta__actions">
            <Link className="svc-btn svc-btn--primary" href="/planifiez-votre-rendez-vous/">
              <ServiceIcon name="calendar" size={18} />
              Prendre rendez-vous
            </Link>
            <Link className={`svc-btn ${light ? "svc-btn--ghost" : "svc-btn--light"}`} href="/contact/">
              Nous contacter
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
