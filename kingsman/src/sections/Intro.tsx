import type { SiteContent } from "@/content/types";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./Intro.module.css";

/** "About" block (reference §2 #3): centred eyebrow, two-line title, one line of copy. */
export function Intro({ content }: { content: SiteContent["intro"] }) {
  return (
    <section id={content.id} className={`${styles.intro} surface-light`} data-nav-theme="light">
      <div className="container">
        <SectionHeader eyebrow={content.eyebrow} title={content.title} text={content.text} />
      </div>
    </section>
  );
}
