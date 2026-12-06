import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { Breadcrumb, type Crumb } from '@/components/ui/Breadcrumb';
import { clsx } from 'clsx';
import styles from './PageHeader.module.css';

export function PageHeader({
  title,
  intro,
  image,
  breadcrumb,
}: {
  title: string;
  intro?: string;
  image?: string | null;
  breadcrumb?: Crumb[];
}) {
  const hasImage = Boolean(image);
  return (
    <header className={clsx(styles.header, hasImage && styles.withImage)}>
      {hasImage && (
        <div className={styles.media} aria-hidden="true">
          <Image src={image as string} alt="" fill sizes="100vw" className={styles.image} priority />
          <div className={styles.overlay} />
        </div>
      )}
      <Container>
        <div className={styles.inner}>
          {breadcrumb && breadcrumb.length > 0 && (
            <div className={styles.crumbs}>
              <Breadcrumb items={breadcrumb} />
            </div>
          )}
          <h1 className={styles.title}>{title}</h1>
          {intro && <p className={styles.intro}>{intro}</p>}
        </div>
      </Container>
    </header>
  );
}

export default PageHeader;
