'use client';

import { useState } from 'react';
import { Comparison, Category } from '../types/sparkcompare';
import Link from 'next/link';

interface SparkHomeClientProps {
  latest: Comparison[];
  trending: Comparison[];
  categories: Category[];
}

export function SparkHomeClient({ latest, trending, categories }: SparkHomeClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Comparison[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      setSearchResults(data.comparisons || []);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-50 to-white py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Find the Best Products Under Any Budget
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            We test and compare products so you don&apos;t have to. Real reviews, honest pros/cons, and the best deals on Amazon.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-xl mx-auto">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for best wireless earbuds, kitchen gadgets..."
                className="w-full px-5 py-4 pr-24 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-lg"
              />
              <button
                type="submit"
                disabled={isSearching}
                className="absolute right-2 top-2 bottom-2 bg-blue-600 text-white px-5 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
              >
                {isSearching ? '...' : 'Search'}
              </button>
            </div>
          </form>

          {/* Quick Search Tags */}
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {['Under $50', 'Under $100', 'Under $200'].map((tag) => (
              <button
                key={tag}
                onClick={() => setSearchQuery(`best products ${tag}`)}
                className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-600 hover:border-blue-500 hover:text-blue-600 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <section className="py-8 border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Search Results ({searchResults.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {searchResults.map((comp) => (
                <ComparisonCard key={comp.id} comparison={comp} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending Categories */}
      {categories.length > 0 && (
        <section className="py-12 border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse by Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.slice(0, 6).map((category) => (
                <Link
                  key={category.id}
                  href={`/category/${category.slug}`}
                  className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all bg-white"
                >
                  {category.icon ? (
                    <span className="text-2xl mb-2">{category.icon}</span>
                  ) : (
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    </div>
                  )}
                  <span className="text-sm font-medium text-gray-900 text-center">{category.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending Comparisons */}
      {trending.length > 0 && (
        <section className="py-12 border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Trending Now</h2>
              <Link href="/trending" className="text-blue-600 hover:underline">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {trending.slice(0, 3).map((comp) => (
                <ComparisonCard key={comp.id} comparison={comp} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Comparisons */}
      {latest.length > 0 && (
        <section className="py-12">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Latest Reviews</h2>
              <Link href="/latest" className="text-blue-600 hover:underline">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latest.slice(0, 6).map((comp) => (
                <ComparisonCard key={comp.id} comparison={comp} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">SparkCompare</h3>
              <p className="text-sm text-gray-600">
                Expert product comparisons to help you find the best value for your budget.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li><Link href="/about" className="text-gray-600 hover:text-gray-900">About Us</Link></li>
                <li><Link href="/disclosure" className="text-gray-600 hover:text-gray-900">Affiliate Disclosure</Link></li>
                <li><Link href="/privacy" className="text-gray-600 hover:text-gray-900">Privacy Policy</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Disclosure</h3>
              <p className="text-xs text-gray-500">
                As an Amazon Associate, we earn from qualifying purchases. Our recommendations are independent and based on hands-on testing.
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
            © {new Date().getFullYear()} SparkCompare. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

function ComparisonCard({ comparison }: { comparison: Comparison }) {
  return (
    <Link
      href={`/compare/${comparison.slug}`}
      className="block border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow bg-white"
    >
      <div className="flex items-start justify-between mb-2">
        <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
          {comparison.category}
        </span>
        <span className="text-xs text-gray-400">
          {new Date(comparison.published_at || comparison.created_at).toLocaleDateString()}
        </span>
      </div>
      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{comparison.h1}</h3>
      <p className="text-sm text-gray-600 line-clamp-2">{comparison.meta_description}</p>
      <div className="mt-3 flex items-center text-sm text-blue-600">
        Read comparison
        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}
