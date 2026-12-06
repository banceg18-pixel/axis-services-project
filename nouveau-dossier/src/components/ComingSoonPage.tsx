import LegacyBlock from "./LegacyBlock";
import { heroHeader } from "@/server/page-header";

/**
 * A page whose place exists in the navigation but whose content has not been
 * written yet: the site's hero header plus a short notice. Replace it by adding
 * the real page; nothing else has to change.
 */
export default function ComingSoonPage({ title }: { title: string }) {
  const header = heroHeader({ title });
  return (
    <>
      {header ? <LegacyBlock block={header} /> : null}
      <section className="padding">
        <div className="container">
          <div className="shop-note">
            <p>Le contenu de cette page arrive prochainement.</p>
          </div>
        </div>
      </section>
    </>
  );
}
