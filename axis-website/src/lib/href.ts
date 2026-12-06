import type { Locale } from '@/i18n/config';

/** Prefixes an internal, root-relative path with the current locale. */
export function href(lang: Locale, path: string) {
  if (path === '/') return `/${lang}`;
  return `/${lang}${path}`;
}
