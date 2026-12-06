import type { Metadata } from 'next';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Section } from '@/components/ui/Section';
import { LocationFinder } from '@/features/location-finder/LocationFinder';
import { getContentSource } from '@/lib/content';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Nos bureaux — trouvez votre Comptoir de l\'Or',
  description: `Retrouvez nos plus de ${siteConfig.locationsCount} bureaux. Cherchez par ville ou code postal, consultez les horaires et prenez rendez-vous.`,
  alternates: { canonical: '/bureaux/' },
};

export default async function BureauxPage() {
  const cms = getContentSource();
  const bureaux = await cms.getBureaux();

  return (
    <main id="main-content">
      <PageHeader
        title="Nos bureaux"
        intro={`Avec plus de ${siteConfig.locationsCount} emplacements, un Comptoir de l'Or se trouve toujours près de chez vous.`}
        breadcrumb={[
          { label: 'Accueil', href: '/' },
          { label: 'Bureaux', href: '/bureaux/' },
        ]}
      />
      <Section background="white">
        <LocationFinder bureaux={bureaux} showSearch heading="" />
      </Section>
    </main>
  );
}
