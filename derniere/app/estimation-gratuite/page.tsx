import type { Metadata } from 'next';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { LocationFinder } from '@/features/location-finder/LocationFinder';
import { getContentSource } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Estimation gratuite',
  description:
    "Faites estimer gratuitement et sans engagement vos objets de valeur (or, argent, pièces, bijoux) dans un bureau du Comptoir de l'Or.",
  alternates: { canonical: '/estimation-gratuite/' },
};

export default async function EstimationPage() {
  const cms = getContentSource();
  const bureaux = await cms.getBureaux();

  return (
    <main id="main-content">
      <PageHeader
        title="Estimation gratuite"
        intro="Vous avez des objets de valeur que vous souhaitez vendre ou proposer aux enchères ? Au Comptoir de l'Or, nous estimons vos objets gratuitement et sans engagement."
        breadcrumb={[
          { label: 'Accueil', href: '/' },
          { label: 'Estimation gratuite', href: '/estimation-gratuite/' },
        ]}
      />
      <Section background="white">
        <div style={{ maxWidth: '75ch', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ font: 'var(--p--default)', color: 'var(--grijs-900)' }}>
            Si vous avez de vieux bijoux en or, des pièces de monnaie ou d&apos;anciens billets de
            banque et envisagez de les vendre, venez les faire estimer sans engagement. Nos experts
            évaluent la valeur de vos objets avec précision, en toute transparence.
          </p>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            <Button href="/planifiez-votre-rendez-vous/?service=estimation" variant="cta" icon="calendar">
              Planifiez votre rendez-vous
            </Button>
            <Button href="/bureaux/" variant="ghost" icon="location">
              Trouver un bureau
            </Button>
          </div>
        </div>
      </Section>
      <Section background="grijs-100">
        <LocationFinder bureaux={bureaux} limit={20} showSearch heading="Trouvez un bureau près de chez vous" />
      </Section>
    </main>
  );
}
