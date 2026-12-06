import { PageHeader } from '@/components/blocks/PageHeader';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <main id="main-content">
      <PageHeader
        title="Page introuvable"
        intro="La page que vous recherchez n'existe pas ou a été déplacée."
        breadcrumb={[
          { label: 'Accueil', href: '/' },
          { label: '404', href: '#' },
        ]}
      />
      <Section background="white">
        <p style={{ marginBottom: '1.5rem', color: 'var(--grijs-900)' }}>
          Vérifiez l&apos;adresse saisie ou revenez à l&apos;accueil. Vous pouvez aussi trouver un
          bureau près de chez vous ou faire estimer vos objets de valeur.
        </p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Button href="/" variant="primary">
            Retour à l&apos;accueil
          </Button>
          <Button href="/bureaux/" variant="ghost" icon="location">
            Nos bureaux
          </Button>
          <Button href="/estimation-gratuite/" variant="ghost" icon="euro">
            Estimation gratuite
          </Button>
        </div>
      </Section>
    </main>
  );
}
