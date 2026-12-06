import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Section } from '@/components/ui/Section';
import { getContentSource } from '@/lib/content';
import styles from './blog.module.css';

export const metadata: Metadata = {
  title: 'Un bien précieux — le blog',
  description:
    "Conseils, analyses et histoires autour de l'or, de l'argent, des bijoux, des montres et des pièces de collection.",
  alternates: { canonical: '/un-bien-precieux/' },
};

export default async function BlogPage() {
  const cms = getContentSource();
  const pages = await cms.getAllContentPages();
  const posts = pages
    .filter((p) => p.slug.startsWith('/un-bien-precieux/'))
    .sort((a, b) => a.title.localeCompare(b.title, 'fr'));

  return (
    <main id="main-content">
      <PageHeader
        title="Un bien précieux"
        intro="Conseils, analyses et histoires autour des métaux précieux, des bijoux et des objets de collection."
        breadcrumb={[
          { label: 'Accueil', href: '/' },
          { label: 'Un bien précieux', href: '/un-bien-precieux/' },
        ]}
      />
      <Section background="white">
        <ul className={styles.grid}>
          {posts.map((p) => (
            <li key={p.slug} className={styles.card}>
              <h2 className={styles.title}>
                <Link href={p.slug}>{p.title}</Link>
              </h2>
              {p.intro && <p className={styles.excerpt}>{p.intro}</p>}
              <Link href={p.slug} className={styles.more}>
                Lire l&apos;article →
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
