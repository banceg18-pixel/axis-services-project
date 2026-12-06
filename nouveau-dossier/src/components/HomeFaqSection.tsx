import Link from "next/link";
import FaqAccordion from "./FaqAccordion";
import { getFaqItems } from "@/server/data";

/**
 * Home page FAQ, after the newsletter band: the first questions of the FAQ
 * (managed in WordPress, or data/faq.json), in the same layout as the buy
 * page's — questions left, photo right, a link to the full list.
 */
export default async function HomeFaqSection() {
  const items = (await getFaqItems()).slice(0, 5);
  if (items.length === 0) return null;

  return (
    <section className="glb-tekstblok-met-media padding tekstblok-50-50 buy-page__faq home-faq">
      <div className="container">
        <div className="row">
          <div className="col-lg-6 col-xl-5 content">
            <div>
              <h2>
                QUESTIONS <strong>FRÉQUENTES</strong>
              </h2>
              <div className="faq">
                <FaqAccordion items={items} />
              </div>
              <Link className="button button--primary buy-page__faq-all" href="/faq/">
                Afficher toutes les questions
              </Link>
            </div>
          </div>
          <div className="col-lg-6 media">
            <div className="accent-image">
              <picture>
                <source srcSet="/images/service/faq-700.webp" media="(max-width: 767px)" type="image/webp" />
                <img
                  src="/images/service/faq-1200.webp"
                  alt="Un coffret à bijoux ouvert, avec une montre et des chaînes en or"
                  loading="lazy"
                  decoding="async"
                  style={{ width: "100%", height: "auto", display: "block" }}
                />
              </picture>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
