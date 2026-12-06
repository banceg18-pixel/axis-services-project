import Link from "next/link";
import {
  BRAND_ADDRESS,
  BRAND_AUDITOR,
  BRAND_CAPITAL,
  BRAND_COMPANY,
  BRAND_LEGAL_FORM,
  BRAND_NAME,
  BRAND_RCS,
  BRAND_SIREN,
  BRAND_SIRET,
  BRAND_VAT,
} from "@/content/brand";
import { isFilled } from "@/content/contact-info";
import ServiceHero from "./service/ServiceHero";
import ServiceIcon, { type IconName } from "./service/ServiceIcon";
import { SectionTitle, ServiceCta } from "./service/ServiceBlocks";

const VALUES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "scale",
    title: "Estimation gratuite",
    text: "Chaque objet est examiné et pesé devant vous. Le prix proposé s’appuie sur le cours du jour des métaux précieux, sans surprise ni frais cachés.",
  },
  {
    icon: "shield",
    title: "Sécurité & traçabilité",
    text: "Chaque achat et chaque vente est enregistré et documenté, conformément aux obligations légales de traçabilité applicables au commerce des métaux précieux.",
  },
  {
    icon: "calendar",
    title: "Un accueil sur rendez-vous",
    text: "Pour vous consacrer le temps nécessaire à une estimation sérieuse, nous recevons sur rendez-vous, en boutique ou selon les modalités convenues avec vous.",
  },
];

const COMMITMENTS = [
  "Une estimation gratuite et sans engagement, réalisée devant vous.",
  "Des prix indexés sur le cours du jour des métaux précieux.",
  "Un paiement sécurisé, quel que soit le montant de la transaction.",
  "Une totale confidentialité sur les objets et les montants confiés.",
];

/**
 * "À propos de nous" — a hand-written page (no crawled block for this route).
 * Text stays generic about the business itself (what it does, how it works)
 * and never invents unverifiable specifics — founding date, staff count, a
 * named history — that nobody has confirmed; those stay for the client to add
 * once decided. Legal details appear only once brand.ts carries real values.
 */
export default function AboutPage() {
  const legal = [
    { label: "Société", value: BRAND_COMPANY },
    { label: "Enseigne", value: BRAND_NAME },
    { label: "Forme juridique", value: BRAND_LEGAL_FORM },
    { label: "Capital social", value: BRAND_CAPITAL },
    { label: "Siège social", value: BRAND_ADDRESS },
    { label: "Immatriculation", value: BRAND_RCS },
    { label: "SIREN", value: BRAND_SIREN },
    { label: "SIRET", value: BRAND_SIRET },
    { label: "N° TVA", value: BRAND_VAT },
    { label: "Gérant / Dirigeant", value: BRAND_AUDITOR },
  ].filter((row) => isFilled(row.value));

  return (
    <div className="svc">
      <ServiceHero
        eyebrow="À propos de nous"
        title={
          <>
            Qui <strong className="svc-nowrap">sommes-nous ?</strong>
          </>
        }
        intro={`Qui nous sommes, et comment nous travaillons chez ${BRAND_NAME}.`}
        image={{ src: "/images/service/a-propos-1200.webp", small: "/images/service/a-propos-700.webp", alt: "Des pièces d’or dans le creux d’une main" }}
        crumbs={[{ label: "À propos de nous" }]}
      >
        <Link className="svc-btn svc-btn--primary" href="/planifiez-votre-rendez-vous/">
          <ServiceIcon name="calendar" size={18} />
          Prendre rendez-vous
        </Link>
        <Link className="svc-btn svc-btn--light" href="/contact/">
          Nous contacter
        </Link>
      </ServiceHero>

      <section className="svc-section">
        <div className="svc-container svc-split svc-split--even svc-split--center">
          <div className="svc-stack">
            <SectionTitle eyebrow="Notre métier">
              Une maison spécialisée dans les <strong>métaux précieux</strong>
            </SectionTitle>
            <p className="svc-lead">
              {BRAND_NAME} accompagne les particuliers dans l&rsquo;achat et la vente d&rsquo;or, d&rsquo;argent, de
              pièces de monnaie et de bijoux. Que vous souhaitiez investir dans un lingot, faire estimer un bijou de
              famille ou vendre une collection de pièces, notre équipe vous reçoit sur rendez-vous pour évaluer vos
              objets avec précision et vous proposer une offre claire, sans engagement.
            </p>
            <p className="svc-text">
              Chaque transaction repose sur les mêmes principes : une estimation transparente, fondée sur le cours du
              jour et l&rsquo;état réel de l&rsquo;objet, un paiement sécurisé, et une traçabilité complète de chaque
              opération, conformément aux obligations légales applicables au négoce de métaux précieux.
            </p>
          </div>
          <figure className="svc-figure">
            <picture>
              <source srcSet="/images/service/rendez-vous-700.webp" media="(max-width: 767px)" type="image/webp" />
              <img src="/images/service/rendez-vous-1200.webp" alt="" width={1200} height={600} loading="lazy" />
            </picture>
          </figure>
        </div>
      </section>

      <section className="svc-section svc-section--soft">
        <div className="svc-container">
          <SectionTitle eyebrow="Notre approche" center>
            Ce qui nous <strong>distingue</strong>
          </SectionTitle>
          <ul className="svc-grid svc-grid--3">
            {VALUES.map((value) => (
              <li key={value.title} className="svc-card svc-value">
                <span className="svc-card__icon">
                  <ServiceIcon name={value.icon} />
                </span>
                <h3 className="svc-card__title">{value.title}</h3>
                <p className="svc-card__text">{value.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="svc-section">
        <div className="svc-container">
          <div className="svc-band">
            <div className="svc-band__intro">
              <p className="svc-heading__eyebrow">Nos engagements</p>
              <h2 className="svc-band__title">
                Ce que nous vous <strong>garantissons</strong>
              </h2>
              <p>
                Vous avez un objet à faire estimer, ou une question avant de nous confier une pièce ?{" "}
                <Link href="/planifiez-votre-rendez-vous/">Prenez rendez-vous</Link> ou{" "}
                <Link href="/contact/">contactez-nous</Link>.
              </p>
            </div>
            <ul className="svc-band__list">
              {COMMITMENTS.map((item) => (
                <li key={item}>
                  <span className="svc-band__check" aria-hidden="true">
                    <ServiceIcon name="check" size={18} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          {legal.length === 0 ? (
            <p className="svc-muted svc-muted--center">
              Pour toute question d&rsquo;ordre juridique, consultez nos <Link href="/mentions-legales/">mentions légales</Link>{" "}
              et nos <Link href="/conditions-de-vente/">conditions de vente</Link>.
            </p>
          ) : null}
        </div>
      </section>

      {/* Company details once brand.ts carries them; until then, only the legal pages' links. */}
      {legal.length > 0 ? (
        <section className="svc-section svc-section--soft">
          <div className="svc-container">
            <SectionTitle eyebrow="Transparence">
              Informations <strong>légales</strong>
            </SectionTitle>
            <dl className="svc-facts">
              {legal.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
            <p className="svc-muted">
              Pour toute question d&rsquo;ordre juridique, consultez nos <Link href="/mentions-legales/">mentions légales</Link> et
              nos <Link href="/conditions-de-vente/">conditions de vente</Link>.
            </p>
          </div>
        </section>
      ) : null}

      <ServiceCta
        light
        title={
          <>
            Parlons de vos <strong>objets précieux</strong>
          </>
        }
        text="Une estimation, un conseil avant d’acheter ou de vendre : nos spécialistes vous reçoivent sur rendez-vous."
      />
    </div>
  );
}
