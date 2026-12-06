import Link from 'next/link';
import styles from './Hero.module.css';

export interface HeroImage {
  webp?: { src: string; media: string }[];
  fallback: string;
  alt: string;
}

export function Hero({
  titleTop,
  titleBottom,
  intro,
  cta,
  image,
}: {
  titleTop: string;
  titleBottom: string;
  intro?: string;
  cta?: { label: string; href: string };
  image: HeroImage;
}) {
  return (
    <section className={styles.hero}>
      <div className={styles.media} aria-hidden="true">
        <picture>
          {image.webp?.map((s, i) => (
            <source key={i} srcSet={s.src} type="image/webp" media={s.media} />
          ))}
          <img src={image.fallback} alt="" loading="eager" fetchPriority="high" decoding="async" />
        </picture>
      </div>
      <div className={styles.overlay} aria-hidden="true" />
      <div className={styles.inner}>
        <div className={styles.content}>
          <h1 className={styles.title}>
            <span className={styles.titleTop}>{titleTop}</span>
            <span className={styles.titleBottom}>{titleBottom}</span>
          </h1>
          {intro && <p className={styles.intro}>{intro}</p>}
          {cta && (
            <Link href={cta.href} className={styles.cta}>
              {cta.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

export default Hero;
