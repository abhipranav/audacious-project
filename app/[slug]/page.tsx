import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ComparisonTable } from '../../components/ComparisonTable';
import { ItemCard } from '../../components/ItemCard';
import { FAQSection } from '../../components/FAQSection';
import { RelatedPages } from '../../components/RelatedPages';
import { AdSlot } from '../../components/AdSlot';
import { getPageBySlug, getAllSlugs, getAllPages, findRelatedPages } from '../../utils/data';
import { ComparisonPage } from '../../types';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const slugs = getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getPageBySlug(slug);

  if (!page) {
    return {
      title: 'Not Found',
    };
  }

  return {
    title: page.title,
    description: page.meta_description,
    keywords: page.related_keywords.join(', '),
    openGraph: {
      title: page.title,
      description: page.meta_description,
      type: 'article',
      publishedTime: page.last_updated,
      modifiedTime: page.last_updated,
    },
  };
}

function StructuredData({ page }: { page: ComparisonPage }) {
  if (!page.schema_markup) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(page.schema_markup) }}
    />
  );
}

export default async function ComparisonPageComponent({ params }: PageProps) {
  const { slug } = await params;
  const page = getPageBySlug(slug);

  if (!page) {
    notFound();
  }

  const allPages = getAllPages();
  const relatedPages = findRelatedPages(page, allPages, 6);

  return (
    <>
      <StructuredData page={page} />
      
      <main className="min-h-screen bg-white">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-5xl mx-auto px-4 py-4">
            <nav className="flex items-center justify-between">
              <a href="/" className="text-xl font-bold text-blue-600">
                Answer Engine
              </a>
              <div className="text-sm text-gray-500">
                Last updated: {page.last_updated}
              </div>
            </nav>
          </div>
        </header>

        <article className="max-w-5xl mx-auto px-4 py-8">
          {/* Title Section */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {page.title}
            </h1>
            <p className="text-lg text-gray-600">{page.intro}</p>
          </div>

          {/* Top Ad */}
          <AdSlot position="top" />

          {/* Quick Picks */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Our Top Picks for {page.keyword}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {page.items.map((item, idx) => (
                <ItemCard key={idx} item={item} rank={idx + 1} />
              ))}
            </div>
          </div>

          {/* Middle Ad */}
          <AdSlot position="middle" />

          {/* Comparison Table */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Side-by-Side Comparison
            </h2>
            <ComparisonTable items={page.items} tableData={page.comparison_table} />
          </div>

          {/* Final Verdict */}
          <div className="mb-12 bg-blue-50 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Verdict</h2>
            <div className="prose prose-blue max-w-none">
              {page.final_verdict.split('\n\n').map((paragraph, idx) => (
                <p key={idx} className="text-gray-700 mb-4 last:mb-0">
                  {paragraph.replace(/\*\*/g, '').replace(/\*\*/g, '')}
                </p>
              ))}
            </div>
          </div>

          {/* FAQs */}
          <FAQSection faqs={page.faqs} keyword={page.keyword} />

          {/* Bottom Ad */}
          <AdSlot position="bottom" />

          {/* Related Pages */}
          <RelatedPages pages={relatedPages} />
        </article>

        {/* Footer */}
        <footer className="bg-gray-100 border-t border-gray-200 mt-16">
          <div className="max-w-5xl mx-auto px-4 py-8">
            <div className="text-center text-gray-600">
              <p className="mb-2">
                © {new Date().getFullYear()} Answer Engine. Expert comparisons and reviews.
              </p>
              <p className="text-sm text-gray-500">
                Affiliate Disclosure: Some links are affiliate links. We may earn a commission at no extra cost to you.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
