import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { BureauInfo } from '@/features/location-finder/BureauInfo';
import { getContentSource } from '@/lib/content';

export const dynamicParams = false;

export async function generateStaticParams() {
  const cms = getContentSource();
  const bureaux = await cms.getBureaux();
  return bureaux.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cms = getContentSource();
  const b = await cms.getBureau(slug);
  if (!b) return {};
  return {
    title: `Comptoir de l'Or ${b.name} — ${b.address}, ${b.zipcode} ${b.city}`,
    description: `Adresse, horaires et coordonnées du Comptoir de l'Or à ${b.city}. Estimation gratuite de vos objets de valeur.`,
    alternates: { canonical: `/bureaux/${b.slug}/` },
  };
}

export default async function BureauPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cms = getContentSource();
  const bureau = await cms.getBureau(slug);
  if (!bureau) notFound();

  return (
    <main id="main-content">
      <PageHeader
        title={`Comptoir de l'Or ${bureau.name}`}
        intro={`${bureau.address}${bureau.address2 ? ', ' + bureau.address2 : ''} — ${bureau.zipcode} ${bureau.city}`}
        breadcrumb={[
          { label: 'Accueil', href: '/' },
          { label: 'Bureaux', href: '/bureaux/' },
          { label: bureau.name, href: `/bureaux/${bureau.slug}/` },
        ]}
      />
      <Section background="white">
        <BureauInfo bureau={bureau} />
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '2rem' }}>
          <Button href={`/planifiez-votre-rendez-vous/?bureau=${bureau.slug}`} variant="primary" icon="calendar">
            Prendre un rendez-vous
          </Button>
          {bureau.phone && (
            <Button href={`tel:${bureau.phoneE164 || bureau.phone.replace(/\s/g, '')}`} variant="ghost" icon="phone">
              {bureau.phone}
            </Button>
          )}
          <Button href="/estimation-gratuite/" variant="ghost" icon="euro">
            Estimation gratuite
          </Button>
        </div>
      </Section>
    </main>
  );
}
