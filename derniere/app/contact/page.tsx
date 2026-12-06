import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Section } from '@/components/ui/Section';
import { Icon } from '@/components/ui/Icon';
import { ContactForm } from '@/features/contact/ContactForm';
import { getContentSource } from '@/lib/content';
import { siteConfig } from '@/config/site';
import styles from './contact.module.css';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    "Une question sur nos services ou nos produits ? Contactez le Comptoir de l'Or par téléphone, e-mail ou via le formulaire.",
  alternates: { canonical: '/contact/' },
};

export default async function ContactPage() {
  const cms = getContentSource();
  const bureaux = await cms.getBureaux();
  const options = bureaux.map((b) => ({ slug: b.slug, name: b.name, country: b.country }));

  return (
    <main id="main-content">
      <PageHeader
        title="Un contact précieux"
        intro="Vous souhaitez obtenir plus d'informations ou vous avez des questions sur nos services ou nos produits ? Nous sommes là pour vous aider."
        breadcrumb={[
          { label: 'Accueil', href: '/' },
          { label: 'Contact', href: '/contact/' },
        ]}
      />
      <Section background="white">
        <div className={styles.layout}>
          <div>
            <h2 className={styles.h2}>Contactez-nous</h2>
            <p className={styles.lead}>
              Sélectionnez le type de demande et renseignez vos coordonnées&nbsp;:
            </p>
            <ContactForm bureaux={options} />
          </div>
          <aside className={styles.aside}>
            <h2 className={styles.h2}>Nos coordonnées</h2>
            <ul className={styles.contactList}>
              <li>
                <Icon name="phone" />
                <a href={`tel:${siteConfig.contact.phoneE164}`}>{siteConfig.contact.phoneDisplay}</a>
              </li>
              <li>
                <Icon name="mail" />
                <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>
              </li>
              <li>
                <Icon name="location" />
                <Link href="/bureaux/">Plus de {siteConfig.locationsCount} bureaux</Link>
              </li>
              <li>
                <Icon name="calendar" />
                <Link href="/planifiez-votre-rendez-vous/">Prendre un rendez-vous</Link>
              </li>
            </ul>
          </aside>
        </div>
      </Section>
    </main>
  );
}
