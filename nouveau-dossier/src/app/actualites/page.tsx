import type { Metadata } from "next";
import { BRAND_NAME } from "@/content/brand";
import NewsCards from "@/components/NewsCards";
import NewsletterSection from "@/components/NewsletterSection";
import ServiceHero from "@/components/service/ServiceHero";
import ServiceIcon from "@/components/service/ServiceIcon";
import { SectionTitle } from "@/components/service/ServiceBlocks";
import { getNewsPosts } from "@/server/data";

export const metadata: Metadata = {
  title: `Actualités | ${BRAND_NAME}`,
  description: `Les dernières nouvelles, conseils et informations de ${BRAND_NAME}.`,
};
export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const posts = await getNewsPosts();

  return (
    <div className="svc">
      <ServiceHero
        eyebrow="À propos de nous"
        title={<strong>Actualités</strong>}
        intro="Nos dernières nouvelles, conseils et informations sur l’or, l’argent et les objets précieux."
        image={{ src: "/images/service/actualites-1200.webp", small: "/images/service/actualites-700.webp", alt: "Un lingot d’or fin sur fond bleu" }}
        crumbs={[{ label: "À propos de nous", href: "/a-propos-de-nous/" }, { label: "Actualités" }]}
      />

      <section className="svc-section svc-section--soft">
        <div className="svc-container">
          {posts.length > 0 ? (
            <>
              <SectionTitle eyebrow="Le journal">
                Nos derniers <strong>articles</strong>
              </SectionTitle>
              <NewsCards posts={posts} />
            </>
          ) : (
            <div className="svc-card svc-empty">
              <span className="svc-empty__icon">
                <ServiceIcon name="news" size={30} />
              </span>
              <p className="svc-empty__title">Aucune actualité pour le moment</p>
              <p>Nos premiers articles arrivent bientôt. Inscrivez-vous ci-dessous pour être prévenu dès leur parution.</p>
            </div>
          )}
        </div>
      </section>

      <NewsletterSection />
    </div>
  );
}
