'use client';

import { useState, useMemo } from 'react';
import { ComparisonPage } from '../types';

interface SearchFilterProps {
  pages: ComparisonPage[];
  onFilter: (filtered: ComparisonPage[]) => void;
}

export function SearchFilter({ pages, onFilter }: SearchFilterProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'newest' | 'popular'>('relevance');

  // Extract categories from keywords
  const categories = useMemo(() => {
    const cats = new Set<string>();
    pages.forEach(p => {
      if (p.keyword.includes('crm')) cats.add('CRM');
      if (p.keyword.includes('project management')) cats.add('Project Management');
      if (p.keyword.includes('email marketing')) cats.add('Email Marketing');
      if (p.keyword.includes('accounting')) cats.add('Accounting');
      if (p.keyword.includes('cloud storage')) cats.add('Cloud Storage');
      if (p.keyword.includes('password')) cats.add('Password Manager');
      if (p.keyword.includes('website')) cats.add('Website Builder');
      if (p.keyword.includes('seo')) cats.add('SEO Tools');
      if (p.keyword.includes('analytics')) cats.add('Analytics');
      if (p.keyword.includes('social media')) cats.add('Social Media');
      if (p.keyword.includes('video')) cats.add('Video');
      if (p.keyword.includes('writing')) cats.add('Writing');
      if (p.keyword.includes('note')) cats.add('Note Taking');
      if (cats.size === 0) cats.add('Other');
    });
    return ['all', ...Array.from(cats).sort()];
  }, [pages]);

  // Filter and sort
  useMemo(() => {
    let filtered = pages;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.keyword.toLowerCase().includes(query) ||
        p.title.toLowerCase().includes(query) ||
        p.items.some(i => i.name.toLowerCase().includes(query))
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => {
        const keyword = p.keyword.toLowerCase();
        switch (selectedCategory) {
          case 'CRM': return keyword.includes('crm');
          case 'Project Management': return keyword.includes('project management');
          case 'Email Marketing': return keyword.includes('email marketing');
          case 'Accounting': return keyword.includes('accounting');
          case 'Cloud Storage': return keyword.includes('cloud storage');
          case 'Password Manager': return keyword.includes('password');
          case 'Website Builder': return keyword.includes('website');
          case 'SEO Tools': return keyword.includes('seo');
          case 'Analytics': return keyword.includes('analytics');
          case 'Social Media': return keyword.includes('social media');
          case 'Video': return keyword.includes('video');
          case 'Writing': return keyword.includes('writing');
          case 'Note Taking': return keyword.includes('note');
          default: return true;
        }
      });
    }

    // Sort
    switch (sortBy) {
      case 'newest':
        filtered = [...filtered].sort((a, b) => 
          new Date(b.last_updated).getTime() - new Date(a.last_updated).getTime()
        );
        break;
      case 'popular':
        filtered = [...filtered].sort((a, b) => b.items.length - a.items.length);
        break;
      default:
        // relevance - keep original order
        break;
    }

    onFilter(filtered);
  }, [pages, searchQuery, selectedCategory, sortBy, onFilter]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-8">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search comparisons, products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white min-w-[160px]"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat === 'all' ? 'All Categories' : cat}
            </option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white min-w-[140px]"
        >
          <option value="relevance">Sort by Relevance</option>
          <option value="newest">Newest First</option>
          <option value="popular">Most Products</option>
        </select>
      </div>

      {/* Active filters */}
      {(searchQuery || selectedCategory !== 'all') && (
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
          <span className="text-sm text-gray-500">Active filters:</span>
          {searchQuery && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
              Search: {searchQuery}
              <button onClick={() => setSearchQuery('')} className="hover:text-blue-900">×</button>
            </span>
          )}
          {selectedCategory !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-sm rounded-full">
              {selectedCategory}
              <button onClick={() => setSelectedCategory('all')} className="hover:text-green-900">×</button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
