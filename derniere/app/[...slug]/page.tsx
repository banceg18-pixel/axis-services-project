import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/blocks/PageHeader';
import { RichText } from '@/components/blocks/RichText';
import { Section } from '@/components/ui/Section';
import { crumbsFromPath } from '@/components/ui/Breadcrumb';
import { getContentSource } from '@/lib/content';

export const dynamicParams = false;

function pathFromSlug(slug: string[]): string {
  return '/' + slug.map((s) => decodeURIComponent(s)).join('/') + '/';
}

export async function generateStaticParams() {
  const cms = getContentSource();
  const pages = await cms.getAllContentPages();
  return pages.map((p) => ({
    slug: p.slug.replace(/^\/|\/$/g, '').split('/'),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cms = getContentSource();
  const page = await cms.getContentPage(pathFromSlug(slug));
  if (!page) return {};
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || page.intro,
    alternates: { canonical: page.slug },
  };
}

export default async function CatchAllPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const pathname = pathFromSlug(slug);
  const cms = getContentSource();
  const page = await cms.getContentPage(pathname);
  if (!page) notFound();

  return (
    <main id="main-content">
      <PageHeader
        title={page.title}
        intro={page.intro}
        image={page.headerImage}
        breadcrumb={crumbsFromPath(pathname)}
      />
      <Section background="white">
        <RichText html={page.body} />
      </Section>
    </main>
  );
}
