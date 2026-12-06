import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BRAND_NAME } from "@/content/brand";
import JobApplicationForm from "@/components/forms/JobApplicationForm";
import { formatPostDate } from "@/components/NewsCards";
import ServiceHero from "@/components/service/ServiceHero";
import ServiceIcon from "@/components/service/ServiceIcon";
import { getJobOfferBySlug } from "@/server/data";
import { frenchSpacing } from "@/lib/typography";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobOfferBySlug(decodeURIComponent(slug));
  return {
    title: job ? `${job.title} | ${BRAND_NAME}` : BRAND_NAME,
    description: job?.summary || undefined,
  };
}

export default async function JobPage({ params }: Props) {
  const { slug } = await params;
  const job = await getJobOfferBySlug(decodeURIComponent(slug));
  if (!job) notFound();

  const facts = [
    { label: "Contrat", value: job.contract },
    { label: "Lieu", value: job.location },
    { label: "Publiée le", value: formatPostDate(job.date) },
  ].filter((fact) => fact.value);

  return (
    <div className="svc">
      <ServiceHero
        eyebrow="Offre d'emploi"
        title={frenchSpacing(job.title)}
        intro={[job.contract, job.location].filter(Boolean).join(" · ") || undefined}
        crumbs={[
          { label: "Offres d'emploi", href: "/offres-d-emploi/" },
          { label: job.title },
        ]}
      >
        <a className="svc-btn svc-btn--primary" href="#postuler">
          Postuler
        </a>
      </ServiceHero>

      <section className="svc-section">
        <div className="svc-container svc-split">
          <article className="svc-article">
            {job.summary ? <p className="svc-lead">{frenchSpacing(job.summary)}</p> : null}
            {job.missions.length > 0 ? (
              <>
                <h2 className="svc-article__heading">Vos missions</h2>
                <ul className="svc-ticks svc-ticks--large">
                  {job.missions.map((item) => (
                    <li key={item}>{frenchSpacing(item)}</li>
                  ))}
                </ul>
              </>
            ) : null}
            {job.profile.length > 0 ? (
              <>
                <h2 className="svc-article__heading">Profil recherché</h2>
                <ul className="svc-ticks svc-ticks--large">
                  {job.profile.map((item) => (
                    <li key={item}>{frenchSpacing(item)}</li>
                  ))}
                </ul>
              </>
            ) : null}
            <Link className="svc-card__link" href="/offres-d-emploi/">
              <span className="svc-flip" aria-hidden="true">
                <ServiceIcon name="arrow" size={16} />
              </span>
              Toutes les offres
            </Link>
          </article>
          <aside className="svc-aside">
            <div className="svc-card">
              <h3 className="svc-card__title">En bref</h3>
              <dl className="svc-booking-facts">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <a className="svc-btn svc-btn--primary svc-btn--block" href="#postuler">
                Postuler à cette offre
              </a>
            </div>
          </aside>
        </div>
      </section>

      <section className="svc-section svc-section--soft" id="postuler">
        <div className="svc-container svc-narrow">
          <JobApplicationForm
            jobSlug={job.slug}
            title="Postuler à cette offre"
            intro={`Votre candidature pour le poste « ${job.title} ».`}
          />
        </div>
      </section>
    </div>
  );
}
