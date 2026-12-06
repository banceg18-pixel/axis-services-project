'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { RichText } from '@/components/blocks/RichText';
import styles from './FaqAccordion.module.css';

export interface FaqEntry {
  slug: string;
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqEntry[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className={styles.list}>
      {items.map((item) => {
        const isOpen = open === item.slug;
        const panelId = `faq-panel-${item.slug}`;
        const btnId = `faq-btn-${item.slug}`;
        return (
          <div className={styles.item} key={item.slug}>
            <h3 className={styles.q}>
              <button
                id={btnId}
                className={styles.trigger}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : item.slug)}
              >
                <span>{item.question}</span>
                <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} className={styles.chev} />
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={btnId} className={styles.panel} hidden={!isOpen}>
              <RichText html={item.answer} />
              <Link href={item.slug} className={styles.more}>
                Lire la page complète →
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default FaqAccordion;
