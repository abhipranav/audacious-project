'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Comparison, Product } from '../../types/sparkcompare';

export default function AdminDashboard() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // Form state for creating comparison
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [asins, setAsins] = useState('');
  const [previewData, setPreviewData] = useState<{
    products: Product[];
    suggestedTitle: string;
    suggestedSlug: string;
  } | null>(null);

  const categories = [
    'Electronics',
    'Home & Kitchen',
    'Computers',
    'Health & Personal Care',
    'Sports & Outdoors',
    'Tools & Home Improvement',
  ];

  // Fetch products from ASINs
  const handleFetchProducts = async () => {
    setIsLoading(true);
    setMessage('');
    
    try {
      const asinList = asins.split(',').map(a => a.trim()).filter(Boolean);
      
      const response = await fetch('/api/admin/fetch-products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ asins: asinList, keyword }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setPreviewData({
          products: data.products,
          suggestedTitle: data.suggestedTitle,
          suggestedSlug: data.suggestedSlug,
        });
        setMessage(`✓ Fetched ${data.products.length} products`);
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (error) {
      setMessage('Failed to fetch products. Check console.');
    } finally {
      setIsLoading(false);
    }
  };

  // Generate and publish comparison
  const handleGenerateComparison = async () => {
    if (!previewData) return;
    
    setIsLoading(true);
    setMessage('');
    
    try {
      const response = await fetch('/api/admin/generate-comparison', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword,
          category,
          productIds: previewData.products.map(p => p.id),
          title: previewData.suggestedTitle,
          slug: previewData.suggestedSlug,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok && data.comparison) {
        setMessage(`✓ Created: /${data.comparison.slug}`);
        // Redirect to edit page after 1 second
        setTimeout(() => {
          router.push(`/admin/comparisons/${data.comparison.id}/edit`);
        }, 1000);
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (error) {
      setMessage('Failed to generate comparison');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Create New Comparison</h1>
        <p className="text-gray-600 mt-1">
          Enter a keyword and 3-5 Amazon ASINs to generate a comparison page in 2 minutes.
        </p>
      </div>

      {/* Quick Create Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Keyword / Search Term
            </label>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="best wireless earbuds under 50"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Format: best [product] under [price]
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select category...</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Amazon ASINs (comma-separated)
          </label>
          <textarea
            value={asins}
            onChange={(e) => setAsins(e.target.value)}
            placeholder="B09XXXXXX1, B09XXXXXX2, B09XXXXXX3"
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Enter 3-5 Amazon ASINs. We&apos;ll fetch product data via PA-API or scraping.
          </p>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <button
            onClick={handleFetchProducts}
            disabled={isLoading || !keyword || !asins || !category}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Fetching...' : '1. Fetch Products'}
          </button>
          
          {previewData && (
            <button
              onClick={handleGenerateComparison}
              disabled={isLoading}
              className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-emerald-700 disabled:bg-gray-400 transition-colors"
            >
              {isLoading ? 'Generating...' : '2. Generate & Publish'}
            </button>
          )}
        </div>

        {message && (
          <div className={`mt-4 p-3 rounded-lg ${
            message.startsWith('✓') 
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message}
          </div>
        )}
      </div>

      {/* Product Preview */}
      {previewData && previewData.products.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Preview: {previewData.suggestedTitle}
          </h2>
          <p className="text-sm text-gray-500 mb-4">Slug: /{previewData.suggestedSlug}</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {previewData.products.map((product, idx) => (
              <div key={product.id} className="border border-gray-200 rounded-lg p-4">
                <div className="aspect-square bg-gray-100 rounded-md mb-3 overflow-hidden">
                  {product.image_url ? (
                    <img 
                      src={product.image_url} 
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}
                </div>
                <div className="text-xs font-medium text-blue-600 mb-1">#{idx + 1}</div>
                <h3 className="font-medium text-gray-900 line-clamp-2 text-sm">
                  {product.title}
                </h3>
                <p className="text-emerald-600 font-semibold mt-1">
                  ${product.price_usd}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {product.rating}★ ({product.review_count} reviews)
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {product.pros?.slice(0, 2).map((pro, i) => (
                    <span key={i} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded">
                      {pro}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-2">Recent Comparisons</h3>
          <p className="text-sm text-gray-600">
            View and manage your published comparison pages.
          </p>
          <a 
            href="/admin/comparisons" 
            className="text-blue-600 text-sm font-medium mt-3 inline-block hover:underline"
          >
            View all →
          </a>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-2">Product Database</h3>
          <p className="text-sm text-gray-600">
            Manage product catalog, update prices, edit descriptions.
          </p>
          <a 
            href="/admin/products" 
            className="text-blue-600 text-sm font-medium mt-3 inline-block hover:underline"
          >
            Manage products →
          </a>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-2">Analytics</h3>
          <p className="text-sm text-gray-600">
            View clicks, revenue estimates, and top performing pages.
          </p>
          <a 
            href="/admin/analytics" 
            className="text-blue-600 text-sm font-medium mt-3 inline-block hover:underline"
          >
            View analytics →
          </a>
        </div>
      </div>
    </div>
  );
}
