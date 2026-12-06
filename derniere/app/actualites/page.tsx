import type { Metadata } from 'next';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Section } from '@/components/ui/Section';
import { NewsCard } from '@/components/blocks/NewsCard';
import { getContentSource } from '@/lib/content';
import styles from './actualites.module.css';

export const metadata: Metadata = {
  title: 'Actualités',
  description:
    "Actualités, communiqués et analyses du Comptoir de l'Or : marché de l'or et de l'argent, ventes aux enchères, ouvertures de bureaux.",
  alternates: { canonical: '/actualites/' },
};

export default async function ActualitesPage() {
  const cms = getContentSource();
  const news = await cms.getNews({ pageSize: 60 });

  return (
    <main id="main-content">
      <PageHeader
        title="Actualités"
        intro="Suivez l'actualité du Comptoir de l'Or et du marché des métaux précieux."
        breadcrumb={[
          { label: 'Accueil', href: '/' },
          { label: 'Actualités', href: '/actualites/' },
        ]}
      />
      <Section background="white">
        <div className={styles.grid}>
          {news.items.map((a) => (
            <NewsCard key={a.slug} article={a} />
          ))}
        </div>
      </Section>
    </main>
  );
}
