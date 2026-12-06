import { Container, Button } from "@/components/ui";
import FaqList from "@/components/FaqList";
import type { FaqItem } from "@/lib/types";

export default function FaqPreview({ items }: { items: FaqItem[] }) {
  return (
    <section className="bg-surface-sunken py-14 md:py-20">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-14">
        <div>
          <h2 className="t-h2 text-ink">Tout savoir avant de commander</h2>
          <p className="t-body-lg mt-3 text-ink-muted">
            Les quatre questions qui reviennent le plus souvent. Les autres sont sur notre page dédiée.
          </p>
          <Button href="/faq" variant="secondary" className="mt-6">Voir toutes les questions</Button>
        </div>
        <FaqList items={items} />
      </Container>
    </section>
  );
}
