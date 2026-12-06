import { Hero } from '@/components/blocks/Hero';
import { ServiceChooser } from '@/components/blocks/ServiceChooser';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { LocationFinder } from '@/features/location-finder/LocationFinder';
import { LatestNews } from '@/components/blocks/LatestNews';
import { getContentSource } from '@/lib/content';
import { siteConfig } from '@/config/site';
import styles from './page.module.css';

export default async function HomePage() {
  const cms = getContentSource();
  const [bureaux, news] = await Promise.all([
    cms.getBureaux(),
    cms.getNews({ pageSize: 3 }),
  ]);

  return (
    <main id="main-content">
      <Hero
        titleTop="SPÉCIALISTES"
        titleBottom="EN VALEUR"
        intro="Nous achetons et vendons de l'or, de l'argent, des pièces de monnaie et des bijoux. Avez-vous quelque chose de valeur ?"
        cta={{ label: "Plus d'informations", href: '/estimation-gratuite/' }}
        image={{
          webp: [
            { src: '/images/home/Dames_Ring_2000x1000-1800.webp', media: '(min-width: 1800px)' },
            { src: '/images/home/Dames_Ring_2000x1000-1200.webp', media: '(min-width: 1200px)' },
            { src: '/images/home/Dames_Ring_2000x1000-600.webp', media: '(min-width: 300px)' },
          ],
          fallback: '/images/home/Dames_Ring_2000x1000-1200.jpg',
          alt: 'Comptoir de l\'Or',
        }}
      />

      <ServiceChooser />

      {/* Bloc « Spécialistes de la valeur » */}
      <Section background="white">
        <div className={styles.valueBlock}>
          <h2 className={styles.valueHeading}>Voir les spécialistes de la valeur</h2>
          <p>
            Peut-être souhaitez-vous vendre de l&apos;or, de l&apos;argent, des pièces de monnaie, des
            bijoux ou une montre ? Parce que ce n&apos;est plus votre goût, par exemple.
          </p>
          <p>
            Alors vous êtes au bon endroit. Faites estimer vos objets de valeur gratuitement et sans
            engagement. Dans nos plus de {siteConfig.locationsCount} emplacements, nous vous offrons un
            environnement sûr où nous vous aidons en toute tranquillité et intimité.
          </p>
          <div className={styles.valueCtas}>
            <Button href="/bureaux/" variant="primary" icon="location">
              Voir nos emplacements
            </Button>
            <Button href="/estimation-gratuite/" variant="ghost" icon="euro">
              Estimation gratuite
            </Button>
          </div>
        </div>
      </Section>

      {/* Locator */}
      <Section background="grijs-100" id="emplacements">
        <p className={styles.locatorEyebrow}>Plus de {siteConfig.locationsCount} emplacements</p>
        <LocationFinder
          bureaux={bureaux}
          limit={20}
          showSearch
          heading="Trouvez votre Comptoir de l'Or"
        />
        <div className={styles.locatorMore}>
          <Button href="/bureaux/" variant="secondary">
            Voir tous les emplacements
          </Button>
        </div>
      </Section>

      <LatestNews articles={news.items} />
    </main>
  );
}
