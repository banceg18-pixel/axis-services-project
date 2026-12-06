import PageHero from '@/components/sections/PageHero';
import Reveal from '@/components/ui/Reveal';
import type { LegalDoc } from '@/content/legal';
import { cn } from '@/lib/cn';

/**
 * A legal page (legal notice, privacy policy): the title and the date of the
 * last update, then one row per section — its title on the left, its text
 * or the company's details on the right. Details not filled in yet (equal
 * to `missing`) stand out in green.
 */
export default function LegalDocument({ doc, missing }: { doc: LegalDoc; missing: string }) {
  return (
    <>
      <PageHero title={doc.title} body={doc.updated} align="left" />

      <section className="section mt-14 dk:mt-20">
        <div className="container">
          {doc.sections.map((section) => (
            <Reveal
              key={section.title}
              y={24}
              className="grid gap-5 border-t border-white/10 py-10 dk:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] dk:gap-16 dk:py-12"
            >
              <h2 className="font-display text-[22px] font-semibold leading-tight tracking-[-0.02em] text-white dk:text-[26px]">
                {section.title}
              </h2>
              <div className="flex max-w-[720px] flex-col gap-4">
                {section.blocks.map((block, i) =>
                  typeof block === 'string' ? (
                    <p key={i} className="text-[16px] leading-[1.7] text-grey-light">
                      {block}
                    </p>
                  ) : (
                    <dl key={i} className="grid gap-x-10 gap-y-3 text-[16px] leading-[1.5] tb:grid-cols-[200px_1fr]">
                      {block.rows.map(([label, value]) => (
                        <div key={label} className="contents">
                          <dt className="text-grey-light">{label}</dt>
                          <dd className={cn('mb-2 tb:mb-0', value === missing ? 'text-green' : 'text-white')}>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ),
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
