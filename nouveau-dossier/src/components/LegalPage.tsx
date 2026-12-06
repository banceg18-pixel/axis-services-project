import LegacyBlock from "./LegacyBlock";
import { heroHeader } from "@/server/page-header";
import type { LegalBlock, LegalDocument } from "@/content/legal";

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string") return <p>{block}</p>;
  if ("list" in block) {
    return (
      <ul>
        {block.list.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  return (
    <ul>
      {block.fields.map(([label, value]) => (
        <li key={label}>
          <strong>{label} :</strong> {value}
        </li>
      ))}
    </ul>
  );
}

/**
 * A legal page: the site's hero header, then text blocks laid out like the
 * theme's own "tekstblok" sections (same container, same column offsets).
 */
export default function LegalPage({ document }: { document: LegalDocument }) {
  const header = heroHeader({ title: document.title, intro: document.intro });
  return (
    <>
      {header ? <LegacyBlock block={header} /> : null}
      {document.sections.map((section) => (
        <section key={section.title} className="glb-tekstblok padding padding--reduce pt-none">
          <div className="container">
            <div className="row">
              <div className="offset-lg-1 col-lg-10 offset-xl-2 col-xl-8">
                <h3>{section.title}</h3>
                {section.body.map((block, i) => (
                  <Block key={i} block={block} />
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
