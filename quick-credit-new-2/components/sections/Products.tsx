import { SectionHeading } from "./SectionHeading";
import { ProductCard } from "@/components/cards/ProductCard";
import { Stagger, StaggerItem } from "@/components/animations/Pop";
import { PRETS } from "@/data/prets";

export function Products({ all = false }: { all?: boolean }) {
  const items = all ? PRETS : PRETS.slice(0, 6);
  return (
    <section className="bg-white">
      <div className="container-x py-20 md:py-28">
        <SectionHeading
          eyebrow="Nos prêts"
          title="Un crédit pour chaque projet"
          subtitle="Choisissez le prêt qui correspond à votre envie. Montants, durées et conditions pensés pour s'adapter à votre budget."
        />
        <Stagger className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <StaggerItem key={p.slug}>
              <ProductCard pret={p} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
