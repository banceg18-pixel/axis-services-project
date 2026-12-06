import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Section } from '@/components/ui/Section';
import { LocationFinder } from '@/features/location-finder/LocationFinder';
import { getContentSource } from '@/lib/content';

export const dynamicParams = false;

export async function generateStaticParams() {
  const cms = getContentSource();
  const provinces = await cms.getProvinces();
  return provinces.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cms = getContentSource();
  const p = await cms.getProvince(slug);
  if (!p) return {};
  return {
    title: `Comptoir de l'Or en ${p.name}`,
    description: `Tous les bureaux du Comptoir de l'Or en ${p.name}. Horaires, adresses et prise de rendez-vous.`,
    alternates: { canonical: `/province/${p.slug}/` },
  };
}

export default async function ProvincePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cms = getContentSource();
  const [province, allBureaux] = await Promise.all([cms.getProvince(slug), cms.getBureaux()]);
  if (!province) notFound();
  const bureaux = allBureaux.filter((b) => province.bureauSlugs.includes(b.slug));

  return (
    <main id="main-content">
      <PageHeader
        title={`Nos bureaux — ${province.name}`}
        intro={`${bureaux.length} bureau${bureaux.length > 1 ? 'x' : ''} du Comptoir de l'Or en ${province.name}.`}
        breadcrumb={[
          { label: 'Accueil', href: '/' },
          { label: 'Bureaux', href: '/bureaux/' },
          { label: province.name, href: `/province/${province.slug}/` },
        ]}
      />
      <Section background="white">
        <LocationFinder bureaux={bureaux} showSearch={false} heading="" />
      </Section>
    </main>
  );
}
