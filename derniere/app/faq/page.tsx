import type { Metadata } from 'next';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { FaqAccordion, type FaqEntry } from '@/features/faq/FaqAccordion';
import { getContentSource } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Foire aux questions',
  description:
    "Questions fréquentes sur l'achat, la vente et l'estimation d'or et d'argent au Comptoir de l'Or.",
  alternates: { canonical: '/faq/' },
};

export default async function FaqPage() {
  const cms = getContentSource();
  const pages = await cms.getAllContentPages();
  const items: FaqEntry[] = pages
    .filter((p) => p.slug.startsWith('/faq/'))
    .map((p) => ({ slug: p.slug, question: p.title, answer: p.body }));

  return (
    <main id="main-content">
      <PageHeader
        title="Foire aux questions sur nos services"
        intro="Vous avez des questions sur l'achat, la vente ou le nantissement d'or et d'argent ? Vous trouverez ici les réponses aux questions les plus fréquemment posées."
        breadcrumb={[
          { label: 'Accueil', href: '/' },
          { label: 'FAQ', href: '/faq/' },
        ]}
      />
      <Section background="white">
        {items.length > 0 ? (
          <FaqAccordion items={items} />
        ) : (
          <p>Aucune question pour le moment.</p>
        )}
        <div style={{ marginTop: '2.5rem' }}>
          <p style={{ marginBottom: '1rem', color: 'var(--grijs-900)' }}>
            Vous ne trouvez pas la réponse à votre question ? N&apos;hésitez pas à nous contacter.
          </p>
          <Button href="/contact/" variant="primary" icon="conversation">
            Contactez-nous
          </Button>
        </div>
      </Section>
    </main>
  );
}
