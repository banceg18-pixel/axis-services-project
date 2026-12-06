import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Section } from '@/components/ui/Section';
import { AppointmentWizard } from '@/features/appointment/AppointmentWizard';
import { getContentSource } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Planifiez votre rendez-vous',
  description:
    "Prenez rendez-vous dans le bureau du Comptoir de l'Or de votre choix pour vendre, acheter ou faire estimer vos objets de valeur.",
  alternates: { canonical: '/planifiez-votre-rendez-vous/' },
};

export default async function AppointmentPage() {
  const cms = getContentSource();
  const bureaux = await cms.getBureaux();

  return (
    <main id="main-content">
      <PageHeader
        title="Planifiez votre rendez-vous"
        intro="Choisissez un service, un bureau et un créneau. Nous vous accueillons en toute tranquillité et confidentialité."
        breadcrumb={[
          { label: 'Accueil', href: '/' },
          { label: 'Planifiez votre rendez-vous', href: '/planifiez-votre-rendez-vous/' },
        ]}
      />
      <Section background="white">
        <Suspense fallback={<p>Chargement…</p>}>
          <AppointmentWizard bureaux={bureaux} />
        </Suspense>
      </Section>
    </main>
  );
}
