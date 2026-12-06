import Link from "next/link";
import NewsCards from "@/components/NewsCards";
import { getNewsPosts } from "@/server/data";

/**
 * Home-page sections, with the same markup and classes as the site's own
 * blocks so the theme styles them.
 */

export function SpecialistsSection() {
  return (
    <section className="glb-tekstblok-met-media padding tekstblok-50-50 tekstblok-50-50--flip">
      <div className="container">
        <div className="row">
          <div className="col-lg-6 col-xl-5 content">
            <div>
              <h2>
                VOIR LES SPÉCIALISTES DE LA&nbsp;<strong>VALEUR</strong>
              </h2>
              <div className="intro">
                <p>
                  Peut-être souhaitez-vous vendre de l&rsquo;or, de l&rsquo;argent, des pièces de
                  monnaie, des bijoux ou une montre&nbsp;? Parce que ce n&rsquo;est plus votre goût,
                  par exemple.
                </p>
              </div>
              <p>
                Alors vous êtes au bon endroit. Faites estimer vos objets de valeur gratuitement et
                sans engagement. Dans notre boutique, nous vous offrons un environnement sûr où nous
                vous aidons en toute tranquillité et intimité.
              </p>
              <Link className="text-button" href="/contact/">
                En savoir plus
              </Link>
            </div>
          </div>
          <div className="col-lg-6 media">
            <div className="accent-image">
              <picture>
                <source srcSet="/images/man-met-horloge-1-800-849f947197.webp" type="image/webp" media="(min-width: 800px)" />
                <source srcSet="/images/man-met-horloge-1-500-9e725197c8.jpg" type="image/webp" media="(min-width: 500px)" />
                <source srcSet="/images/man-met-horloge-1-500-9e725197c8.jpg" type="image/webp" media="(min-width: 300px)" />
                <img
                  src="/images/man-met-horloge-1-bc6ff9524f.jpg"
                  alt="Spécialiste de la valeur Maison Joubert"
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

/**
 * The three latest published posts (WordPress mj_news, or data/news.json).
 * Nothing at all — not even the "see all" button — until a post is published
 * (from /admin/actualites); the page is dynamic, so it shows up on the next visit.
 */
export async function LatestNewsSection() {
  const posts = (await getNewsPosts()).slice(0, 3);
  if (posts.length === 0) return null;
  return (
    <section className="glb-laatste-nieuws padding">
      <div className="container">
        <h2>
          Les dernières <strong>actualités</strong>
        </h2>
        <NewsCards posts={posts} />
        <div className="col-12">
          <Link className="button button button--container-read-more button--secondary" href="/actualites/">
            Voir toutes les actualités
          </Link>
        </div>
      </div>
    </section>
  );
}
