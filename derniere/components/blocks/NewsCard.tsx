import Link from 'next/link';
import Image from 'next/image';
import type { NewsArticle } from '@/types/content';
import styles from './NewsCard.module.css';

export function NewsCard({ article }: { article: NewsArticle }) {
  const href = `/actualites/${article.slug}/`;
  return (
    <article className={styles.card}>
      <Link href={href} className={styles.imageLink} tabIndex={-1} aria-hidden="true">
        <div className={styles.imageWrap}>
          {article.image ? (
            <Image
              src={article.image}
              alt={article.imageAlt || article.title}
              fill
              sizes="(max-width: 767px) 100vw, 360px"
              className={styles.image}
            />
          ) : (
            <div className={styles.placeholder} />
          )}
        </div>
      </Link>
      <div className={styles.body}>
        <h3 className={styles.title}>
          <Link href={href}>{article.title}</Link>
        </h3>
        {article.excerpt && <p className={styles.excerpt}>{article.excerpt}</p>}
        {article.dateDisplay && <time className={styles.date}>{article.dateDisplay}</time>}
      </div>
    </article>
  );
}

export default NewsCard;
