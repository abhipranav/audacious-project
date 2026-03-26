import Link from 'next/link';
import { getAllPages } from '../utils/data';
import { ComparisonPage } from '../types';

export const metadata = {
  title: 'Answer Engine - Expert Product Comparisons & Reviews',
  description: 'Find the best software, tools, and services with our expert comparisons, detailed reviews, and unbiased recommendations.',
};

export default function Home() {
  const pages = getAllPages();

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-blue-600">Answer Engine</h1>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-blue-50 to-white py-16">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Find the Best Tools for Your Needs
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Expert comparisons, detailed reviews, and unbiased recommendations 
            to help you make the right choice.
          </p>
        </div>
      </section>

      {/* Comparisons Grid */}
      <section className="py-12">
        <div className="max-w-5xl mx-auto px-4">
          <h3 className="text-2xl font-bold text-gray-900 mb-8">
            Latest Comparisons
          </h3>
          
          {pages.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <p className="text-gray-600 mb-4">No comparisons generated yet.</p>
              <code className="bg-gray-100 px-4 py-2 rounded text-sm">
                npm run generate
              </code>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pages.map((page: ComparisonPage) => (
                <Link
                  key={page.slug}
                  href={`/${page.slug}`}
                  className="block border border-gray-200 rounded-lg p-6 hover:shadow-md hover:border-blue-300 transition-all bg-white"
                >
                  <div className="text-sm text-blue-600 font-medium mb-2 uppercase tracking-wide">
                    {page.intent}
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">
                    {page.keyword}
                  </h4>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {page.meta_description}
                  </p>
                  <div className="mt-4 text-sm text-gray-500">
                    {page.items.length} options compared
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-100 border-t border-gray-200 mt-16">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="text-center text-gray-600">
            <p className="mb-2">
              © {new Date().getFullYear()} Answer Engine. Expert comparisons and reviews.
            </p>
            <p className="text-sm text-gray-500">
              Affiliate Disclosure: Some links are affiliate links.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
