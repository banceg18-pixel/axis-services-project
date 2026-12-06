import type { Metadata } from 'next';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { getContentSource } from '@/lib/content';

export const metadata: Metadata = {
  title: "Offres d'emploi",
  description: "Rejoignez le Comptoir de l'Or. Découvrez nos offres d'emploi actuelles.",
  alternates: { canonical: '/a-propos-de-nous/offres-demploi/' },
};

export default async function JobsPage() {
  const cms = getContentSource();
  const pages = await cms.getAllContentPages();
  const jobs = pages.filter(
    (p) => p.slug.startsWith('/a-propos-de-nous/offres-demploi/') && p.slug !== '/a-propos-de-nous/offres-demploi/',
  );

  return (
    <main id="main-content">
      <PageHeader
        title="Offres d'emploi"
        intro="Envie de rejoindre une entreprise en pleine croissance ? Découvrez nos opportunités."
        breadcrumb={[
          { label: 'Accueil', href: '/' },
          { label: 'À propos de nous', href: '/a-propos-de-nous/' },
          { label: "Offres d'emploi", href: '/a-propos-de-nous/offres-demploi/' },
        ]}
      />
      <Section background="white">
        {jobs.length > 0 ? (
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 720 }}>
            {jobs.map((j) => (
              <li
                key={j.slug}
                style={{
                  border: '1px solid var(--grijs-300)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem 1.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <span style={{ font: 'var(--h--xx-small)', color: 'var(--gwk-blauw)' }}>{j.title}</span>
                <Button href={j.slug} variant="ghost" size="small">
                  Voir l&apos;offre
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p>Aucune offre d&apos;emploi n&apos;est disponible pour le moment.</p>
        )}
        <div style={{ marginTop: '2rem' }}>
          <Button href="/contact/" variant="primary">
            Candidature spontanée
          </Button>
        </div>
      </Section>
    </main>
  );
}
