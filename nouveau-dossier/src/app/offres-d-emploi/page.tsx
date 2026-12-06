import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_NAME } from "@/content/brand";
import JobApplicationForm from "@/components/forms/JobApplicationForm";
import { formatPostDate } from "@/components/NewsCards";
import ServiceHero from "@/components/service/ServiceHero";
import ServiceIcon from "@/components/service/ServiceIcon";
import { SectionTitle } from "@/components/service/ServiceBlocks";
import { getJobOffers } from "@/server/data";
import { frenchSpacing } from "@/lib/typography";

export const metadata: Metadata = {
  title: `Offres d'emploi | ${BRAND_NAME}`,
  description: `Les postes ouverts chez ${BRAND_NAME}, et la candidature spontanée.`,
};
export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const jobs = await getJobOffers();

  return (
    <div className="svc">
      <ServiceHero
        eyebrow="À propos de nous"
        title={
          <>
            Offres <strong>d&rsquo;emploi</strong>
          </>
        }
        intro="Rejoignez l’équipe : découvrez nos postes ouverts, ou proposez-nous votre candidature."
        image={{ src: "/images/service/contact-1200.webp", small: "/images/service/contact-700.webp", alt: "Deux personnes échangent en souriant en boutique" }}
        crumbs={[{ label: "À propos de nous", href: "/a-propos-de-nous/" }, { label: "Offres d'emploi" }]}
      >
        <a className="svc-btn svc-btn--primary" href="#candidature">
          <ServiceIcon name="briefcase" size={18} />
          Candidature spontanée
        </a>
      </ServiceHero>

      <section className="svc-section">
        <div className="svc-container">
          <SectionTitle eyebrow="Recrutement" center>
            Nos postes <strong>ouverts</strong>
          </SectionTitle>
          {jobs.length > 0 ? (
            <ul className="svc-jobs">
              {jobs.map((job) => (
                <li key={job.id}>
                  <Link className="svc-card svc-job" href={`/offres-d-emploi/${job.slug}/`}>
                    <span className="svc-job__main">
                      <span className="svc-job__title">{frenchSpacing(job.title)}</span>
                      <span className="svc-job__tags">
                        {job.contract ? <span className="svc-tag">{job.contract}</span> : null}
                        {job.location ? (
                          <span className="svc-tag svc-tag--plain">
                            <ServiceIcon name="pin" size={14} />
                            {job.location}
                          </span>
                        ) : null}
                      </span>
                      {job.summary ? <span className="svc-job__summary">{frenchSpacing(job.summary)}</span> : null}
                    </span>
                    <span className="svc-job__side">
                      <time dateTime={job.date}>Publiée le {formatPostDate(job.date)}</time>
                      <span className="svc-job__cta">
                        Voir l&rsquo;offre <ServiceIcon name="arrow" size={16} />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="svc-card svc-empty">
              <span className="svc-empty__icon">
                <ServiceIcon name="briefcase" size={30} />
              </span>
              <p className="svc-empty__title">Aucun poste ouvert pour le moment</p>
              <p>Vous pouvez tout de même nous adresser une candidature spontanée ci-dessous.</p>
            </div>
          )}
        </div>
      </section>

      <section className="svc-section svc-section--soft" id="candidature">
        <div className="svc-container svc-split svc-split--form">
          <div className="svc-stack">
            <SectionTitle eyebrow="Candidature spontanée">
              Envie de nous <strong>rejoindre ?</strong>
            </SectionTitle>
            <p className="svc-lead">
              Aucun poste ne correspond à votre profil ? Présentez-vous en quelques lignes : votre parcours, vos
              compétences et le type de poste qui vous intéresse.
            </p>
            <ul className="svc-ticks">
              <li>Quelques minutes suffisent</li>
              <li>Pas de CV à joindre : un message suffit</li>
              <li>Une référence vous est remise à l&rsquo;envoi</li>
            </ul>
          </div>
          <JobApplicationForm jobSlug={null} title="Votre candidature" />
        </div>
      </section>
    </div>
  );
}
