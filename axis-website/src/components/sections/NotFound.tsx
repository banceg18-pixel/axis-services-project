import Button from '@/components/ui/Button';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import type { Locale } from '@/i18n/config';
import { href } from '@/lib/href';

/** Shared by the /404 route and Next's own not-found handler. */
export default function NotFound({ lang }: { lang: Locale }) {
  const t = getContent(lang);

  return (
    <section className="section section-top">
      <div className="container">
        <Reveal className="flex flex-col items-center text-center">
          <h2 className="max-w-[600px]">{t.notFound.title}</h2>
          <p className="body-text mt-[10px] max-w-[600px]">{t.notFound.body}</p>
          <Button href={href(lang, '/')} className="mt-5 w-full max-w-[600px]">
            {t.notFound.button}
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
