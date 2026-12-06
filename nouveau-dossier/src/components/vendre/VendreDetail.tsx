import Link from "next/link";
import ServiceHero from "@/components/service/ServiceHero";
import ServiceIcon from "@/components/service/ServiceIcon";
import { SectionTitle, ServiceCta } from "@/components/service/ServiceBlocks";
import type { VendreDetailData } from "@/server/vendre-template";

const STEPS = [
  { title: "Vous venez en boutique", text: "Avec ou sans rendez-vous, munissez-vous d’une pièce d’identité." },
  { title: "Nous estimons devant vous", text: "Pesée, contrôle du titre, cours du jour : l’estimation est gratuite." },
  { title: "Vous décidez", text: "Vous acceptez l’offre ou repartez avec vos objets, sans engagement." },
];

/** An older /vendre/ page (see server/vendre-template.ts), in the site's own design. */
export default function VendreDetail({ data }: { data: VendreDetailData }) {
  return (
    <div className="svc vd">
      <ServiceHero
        eyebrow="Vendre"
        title={data.title}
        intro={`Faites estimer gratuitement vos objets : nos spécialistes vous reçoivent en boutique, avec ou sans rendez-vous, et vous font une offre claire.`}
        image={data.banner ? { src: data.banner, alt: "" } : undefined}
        crumbs={data.crumbs}
      >
        <Link className="svc-btn svc-btn--primary" href="/planifiez-votre-rendez-vous/">
          <ServiceIcon name="calendar" size={18} />
          Prendre rendez-vous
        </Link>
        <Link className="svc-btn svc-btn--light" href="/estimation-gratuite/">
          Estimation gratuite
        </Link>
      </ServiceHero>

      <section className="svc-section">
        <div className="svc-container svc-split">
          <article className="svc-article vd-prose" dangerouslySetInnerHTML={{ __html: data.body }} />
          <aside className="svc-aside">
            <div className="svc-card vd-offer">
              {data.feature ? (
                <div className="vd-offer__media">
                  <img src={data.feature} alt={data.title} loading="lazy" />
                </div>
              ) : null}
              <h2 className="vd-offer__title">Une estimation gratuite</h2>
              {data.reasons.length > 0 ? (
                <ul className="svc-ticks">
                  {data.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              ) : null}
              <div className="svc-help__actions">
                <Link className="svc-btn svc-btn--primary svc-btn--block" href="/planifiez-votre-rendez-vous/">
                  Prendre rendez-vous
                </Link>
                <Link className="svc-btn svc-btn--ghost svc-btn--block" href="/contact/">
                  Poser une question
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="svc-section svc-section--soft">
        <div className="svc-container">
          <SectionTitle eyebrow="Comment ça marche" center>
            Vendre en <strong>trois étapes</strong>
          </SectionTitle>
          <ol className="svc-grid svc-grid--3 svc-steps">
            {STEPS.map((step, index) => (
              <li key={step.title} className="svc-card svc-steps__item">
                <span className="svc-steps__num" aria-hidden="true">
                  {index + 1}
                </span>
                <h3 className="svc-card__title">{step.title}</h3>
                <p className="svc-card__text">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {data.tiles.length > 0 ? (
        <section className="svc-section">
          <div className="svc-container">
            <SectionTitle eyebrow="Nous achetons aussi">
              Découvrez nos <strong>autres rubriques</strong>
            </SectionTitle>
            <ul className="vd-tiles">
              {data.tiles.map((tile) => (
                <li key={tile.href}>
                  <Link className="vd-tile" href={tile.href}>
                    <span className="vd-tile__media">
                      {tile.image ? <img src={tile.image} alt="" loading="lazy" /> : <ServiceIcon name="gem" size={30} />}
                    </span>
                    <span className="vd-tile__label">{tile.label}</span>
                    <ServiceIcon name="arrow" size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <ServiceCta
        title={
          <>
            Un objet à faire <strong>estimer&nbsp;?</strong>
          </>
        }
        text="Réservez votre créneau en ligne, ou posez-nous vos questions : nous vous répondons avec plaisir."
      />
    </div>
  );
}
