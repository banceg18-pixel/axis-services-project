import type { Locale } from '@/i18n/config';
import type { Content } from './types';
import fr from './fr';
import en from './en';

const dictionaries: Record<Locale, Content> = { fr, en };

export function getContent(lang: Locale): Content {
  return dictionaries[lang];
}

export type { Content };
