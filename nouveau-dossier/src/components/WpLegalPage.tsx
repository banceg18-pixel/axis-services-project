import LegacyBlock from "./LegacyBlock";
import { heroHeader } from "@/server/page-header";

/**
 * A legal page edited in wp-admin (Pages ▸ Mentions légales / Politique de
 * confidentialité / Conditions de vente), laid out like the theme's own text
 * sections. The HTML comes from the site's own editors, the same trust level
 * as a WooCommerce product description rendered elsewhere in this app.
 */
export default function WpLegalPage({ title, html }: { title: string; html: string }) {
  const header = heroHeader({ title });
  return (
    <>
      {header ? <LegacyBlock block={header} /> : null}
      <section className="glb-tekstblok padding">
        <div className="container">
          <div className="row">
            <div className="offset-lg-1 col-lg-10 offset-xl-2 col-xl-8">
              <div dangerouslySetInnerHTML={{ __html: html }} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
