import { Container, Button } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] items-center py-20">
      <Container className="text-center">
        <p className="tnum t-display-lg text-primary">404</p>
        <h1 className="t-h2 mt-2 text-ink">Page introuvable</h1>
        <p className="t-body-lg mx-auto mt-3 max-w-prose text-ink-muted">
          La page que vous cherchez n'existe pas ou a été déplacée.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button href="/">Retour à l'accueil</Button>
          <Button href="/nos-conteneurs" variant="secondary">Voir le stock</Button>
        </div>
      </Container>
    </section>
  );
}
