import type { Metadata } from "next";
import { BRAND_NAME } from "@/content/brand";
import ServiceFaq from "@/components/service/ServiceFaq";
import ServiceHero from "@/components/service/ServiceHero";
import { HelpCard, SectionTitle } from "@/components/service/ServiceBlocks";
import { getFaqItems } from "@/server/data";

export const metadata: Metadata = {
  title: `Questions fréquentes | ${BRAND_NAME}`,
  description: `Commande, paiement, livraison, rendez-vous, estimation : les réponses aux questions les plus fréquentes sur ${BRAND_NAME}.`,
};
export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const items = await getFaqItems();

  return (
    <div className="svc">
      <ServiceHero
        eyebrow="Service client"
        title={
          <>
            Questions <strong>fréquentes</strong>
          </>
        }
        intro="Commande, paiement, livraison, rendez-vous ou estimation : retrouvez ici les réponses aux questions que l’on nous pose le plus souvent."
        image={{ src: "/images/service/faq-1200.webp", small: "/images/service/faq-700.webp", alt: "Un coffret à bijoux ouvert, avec une montre et des chaînes en or" }}
        crumbs={[{ label: "Service et contact", href: "/contact/" }, { label: "Questions fréquentes" }]}
      />

      <section className="svc-section svc-section--soft">
        <div className="svc-container svc-split">
          <div className="svc-stack">
            <SectionTitle eyebrow="FAQ">
              Vos questions, <strong>nos réponses</strong>
            </SectionTitle>
            {items.length > 0 ? (
              <ServiceFaq items={items} />
            ) : (
              <div className="svc-card svc-empty">
                <p className="svc-empty__title">Les questions fréquentes arrivent bientôt.</p>
                <p>En attendant, notre équipe répond à toutes vos questions.</p>
              </div>
            )}
          </div>
          <aside className="svc-aside">
            <HelpCard title="Vous n’avez pas trouvé votre réponse ?" />
          </aside>
        </div>
      </section>
    </div>
  );
}
