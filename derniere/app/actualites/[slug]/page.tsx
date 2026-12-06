import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/blocks/PageHeader';
import { RichText } from '@/components/blocks/RichText';
import { Section } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { getContentSource } from '@/lib/content';

export const dynamicParams = false;

export async function generateStaticParams() {
  const cms = getContentSource();
  const news = await cms.getNews({ pageSize: 1000 });
  return news.items.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cms = getContentSource();
  const a = await cms.getArticle(slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.excerpt,
    alternates: { canonical: `/actualites/${a.slug}/` },
    openGraph: a.image ? { images: [a.image] } : undefined,
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cms = getContentSource();
  const article = await cms.getArticle(slug);
  if (!article) notFound();

  return (
    <main id="main-content">
      <PageHeader
        title={article.title}
        image={article.image}
        breadcrumb={[
          { label: 'Accueil', href: '/' },
          { label: 'Actualités', href: '/actualites/' },
          { label: article.title, href: `/actualites/${article.slug}/` },
        ]}
      />
      <Section background="white">
        {article.dateDisplay && (
          <p style={{ color: 'var(--grijs-500)', fontWeight: 700, marginBottom: '1.5rem' }}>
            {article.dateDisplay}
          </p>
        )}
        <RichText html={article.contentHtml || ''} />
        <div style={{ marginTop: '2.5rem' }}>
          <Button href="/actualites/" variant="ghost" icon="chevron-left">
            Toutes les actualités
          </Button>
        </div>
      </Section>
    </main>
  );
}
