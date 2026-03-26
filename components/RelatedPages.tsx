import { ComparisonPage } from '../types';
import Link from 'next/link';

interface RelatedPagesProps {
  pages: ComparisonPage[];
}

export function RelatedPages({ pages }: RelatedPagesProps) {
  if (pages.length === 0) return null;

  return (
    <div className="mt-12 bg-gray-50 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Comparisons</h3>
      <div className="flex flex-wrap gap-2">
        {pages.map((page) => (
          <Link
            key={page.slug}
            href={`/${page.slug}`}
            className="inline-block bg-white border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors"
          >
            {page.keyword}
          </Link>
        ))}
      </div>
    </div>
  );
}
