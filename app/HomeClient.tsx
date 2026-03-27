'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ComparisonPage } from '../types';
import { SearchFilter } from '../components/SearchFilter';

interface HomeClientProps {
  pages: ComparisonPage[];
}

export function HomeClient({ pages }: HomeClientProps) {
  const [filteredPages, setFilteredPages] = useState(pages);

  const stats = useMemo(() => {
    const categories = new Set<string>();
    let totalProducts = 0;
    
    pages.forEach(p => {
      totalProducts += p.items.length;
      if (p.keyword.includes('crm')) categories.add('CRM');
      if (p.keyword.includes('project')) categories.add('Project Management');
      if (p.keyword.includes('marketing')) categories.add('Marketing');
      if (p.keyword.includes('accounting')) categories.add('Accounting');
      if (p.keyword.includes('storage')) categories.add('Storage');
      if (p.keyword.includes('password')) categories.add('Security');
    });
    
    return {
      totalComparisons: pages.length,
      totalProducts,
      totalCategories: categories.size || 12,
    };
  }, [pages]);

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-blue-600">Answer Engine</h1>
        </div>
      </header>

      {/* Hero - Problem-forward */}
      <section className="bg-slate-900 text-white py-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="max-w-3xl">
            <p className="text-emerald-400 font-semibold text-sm uppercase tracking-wide mb-4">
              Stop comparing spreadsheets
            </p>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Software comparisons that don't waste your time
            </h2>
            <p className="text-xl text-slate-300 max-w-2xl mb-8">
              We analyze 50+ factors per tool — pricing, features, real user reviews — 
              so you can decide in minutes, not days.
            </p>
            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                {stats.totalComparisons}+ comparisons
              </span>
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                {stats.totalProducts}+ products reviewed
              </span>
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                Updated weekly
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Comparisons Grid with Search */}
      <section className="py-12">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold text-gray-900">
              All Comparisons ({filteredPages.length})
            </h3>
            {filteredPages.length !== pages.length && (
              <span className="text-sm text-gray-500">
                Showing {filteredPages.length} of {pages.length}
              </span>
            )}
          </div>

          {/* Search & Filter */}
          <SearchFilter pages={pages} onFilter={setFilteredPages} />
          
          {pages.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-xl border border-slate-200">
              <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h4 className="text-lg font-semibold text-slate-900 mb-2">No comparisons yet</h4>
              <p className="text-slate-600 mb-6 max-w-md mx-auto">
                Generate your first comparison pages to start building your content library.
              </p>
              <code className="inline-block bg-slate-800 text-emerald-400 px-4 py-2 rounded-lg text-sm font-mono">
                npm run generate
              </code>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPages.map((page: ComparisonPage) => (
                <Link
                  key={page.slug}
                  href={`/${page.slug}`}
                  className="block border border-gray-200 rounded-lg p-6 hover:shadow-md hover:border-blue-300 transition-all bg-white group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-blue-600 font-medium uppercase tracking-wide">
                      {page.intent}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(page.last_updated).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {page.keyword}
                  </h4>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {page.meta_description}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      {page.items.length} options
                    </span>
                    <span className="text-blue-600 font-medium group-hover:underline">
                      View comparison →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Category Quick Links */}
          <div className="mt-12 pt-8 border-t border-gray-200">
            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
              Popular Categories
            </h4>
            <div className="flex flex-wrap gap-2">
              {['CRM', 'Project Management', 'Email Marketing', 'Accounting', 'Cloud Storage', 'Password Managers', 'Website Builders'].map(cat => (
                <button
                  key={cat}
                  onClick={() => {
                    const input = document.querySelector('input[type="text"]') as HTMLInputElement;
                    if (input) {
                      input.value = cat.toLowerCase();
                      input.dispatchEvent(new Event('change'));
                    }
                  }}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm rounded-full transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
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
