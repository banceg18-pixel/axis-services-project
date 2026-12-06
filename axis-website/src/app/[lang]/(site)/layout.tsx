import Footer from '@/components/layout/Footer';
import HideOnPage from '@/components/layout/HideOnPage';
import Navbar from '@/components/layout/Navbar';
import CtaSection from '@/components/sections/CtaSection';
import type { Locale } from '@/i18n/config';

/** Chrome shared by every page. */
export default function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  return (
    <>
      <Navbar lang={params.lang} />
      <main>{children}</main>
      {/* the contact page already is where the call is booked */}
      <HideOnPage suffix="/contact">
        <CtaSection lang={params.lang} />
      </HideOnPage>
      <Footer lang={params.lang} />
    </>
  );
}
