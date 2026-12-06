import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import CtaSection from '@/components/sections/CtaSection';
import NotFoundSection from '@/components/sections/NotFound';
import { defaultLocale } from '@/i18n/config';

/**
 * Next.js doesn't pass route params to `not-found.tsx`, even nested under
 * `[lang]`, so this always renders in the default locale.
 */
export default function NotFound() {
  return (
    <>
      <Navbar lang={defaultLocale} />
      <main>
        <NotFoundSection lang={defaultLocale} />
      </main>
      <CtaSection lang={defaultLocale} />
      <Footer lang={defaultLocale} />
    </>
  );
}
