import Link from 'next/link';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { NewsCard } from '@/components/blocks/NewsCard';
import type { NewsArticle } from '@/types/content';
import styles from './LatestNews.module.css';

export function LatestNews({
  title = 'Les dernières actualités',
  articles,
}: {
  title?: string;
  articles: NewsArticle[];
}) {
  if (!articles.length) return null;
  return (
    <Section background="white">
      <div className={styles.head}>
        <h2 className={styles.heading}>{title}</h2>
        <Button href="/actualites/" variant="ghost" size="small">
          Voir toutes les actualités
        </Button>
      </div>
      <div className={styles.grid}>
        {articles.map((a) => (
          <NewsCard key={a.slug} article={a} />
        ))}
      </div>
      <div className={styles.mobileMore}>
        <Link href="/actualites/" className={styles.moreLink}>
          Voir toutes les actualités →
        </Link>
      </div>
    </Section>
  );
}

export default LatestNews;
