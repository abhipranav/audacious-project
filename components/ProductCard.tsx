'use client';

import { useState } from 'react';
import { Product } from '../types/sparkcompare';
import { buildAffiliateLink, trackAffiliateClick } from '../utils/affiliate-links';

interface ProductCardProps {
  product: Product;
  rank: number;
  isWinner?: boolean;
  isRunnerUp?: boolean;
  comparisonId: string;
}

export function ProductCard({ 
  product, 
  rank, 
  isWinner, 
  isRunnerUp,
  comparisonId 
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  const affiliateLink = buildAffiliateLink(product, {
    position: 'card',
    comparisonId,
  });
  
  const handleClick = async () => {
    await trackAffiliateClick(
      affiliateLink.click_id,
      product,
      affiliateLink.network,
      comparisonId,
      'card'
    );
  };
  
  const getCtaText = () => {
    if (isWinner) return 'Get Best Deal →';
    if (isRunnerUp) return 'Try Free →';
    return 'Check Price →';
  };
  
  return (
    <div 
      className={`relative border rounded-xl p-5 bg-white transition-all duration-200 ${
        isWinner 
          ? 'border-emerald-400 shadow-lg ring-2 ring-emerald-100' 
          : isRunnerUp
            ? 'border-blue-300 shadow-md'
            : 'border-gray-200 shadow-sm hover:shadow-md'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Badge */}
      {(isWinner || isRunnerUp) && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className={`text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wide shadow-sm ${
            isWinner 
              ? 'bg-gradient-to-r from-emerald-500 to-green-600' 
              : 'bg-gradient-to-r from-blue-500 to-blue-600'
          }`}>
            {isWinner ? 'Best Choice' : 'Runner-up'}
          </span>
        </div>
      )}

      {/* Rank */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mb-3 ${
        isWinner 
          ? 'bg-emerald-100 text-emerald-700' 
          : isRunnerUp
            ? 'bg-blue-100 text-blue-700'
            : 'bg-gray-100 text-gray-600'
      }`}>
        {rank}
      </div>

      {/* Image */}
      <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
            No Image
          </div>
        )}
      </div>

      {/* Title */}
      <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm mb-2">
        {product.title}
      </h3>

      {/* Rating */}
      {product.rating && (
        <div className="flex items-center gap-1 mb-2">
          <span className="text-yellow-500 text-sm">{'★'.repeat(Math.floor(product.rating))}</span>
          <span className="text-gray-500 text-xs">({product.rating})</span>
        </div>
      )}

      {/* Price */}
      <div className={`p-2 rounded-lg mb-3 ${isWinner ? 'bg-emerald-50' : 'bg-gray-50'}`}>
        <span className={`text-lg font-bold ${isWinner ? 'text-emerald-700' : 'text-gray-900'}`}>
          ${product.price_usd}
        </span>
        {product.original_price && (
          <span className="text-sm text-gray-400 line-through ml-2">
            ${product.original_price}
          </span>
        )}
      </div>

      {/* Best For */}
      {product.best_for && (
        <p className="text-xs text-gray-600 mb-3">
          <span className="font-medium">Best for:</span> {product.best_for}
        </p>
      )}

      {/* Pros */}
      <ul className="space-y-1 mb-4">
        {product.pros?.slice(0, 3).map((pro, i) => (
          <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
            <span className="text-emerald-500 flex-shrink-0">✓</span>
            <span className="line-clamp-1">{pro}</span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <a
        href={affiliateLink.url}
        onClick={handleClick}
        target="_blank"
        rel="noopener noreferrer"
        className={`block w-full text-center py-2.5 rounded-lg font-semibold text-sm transition-all ${
          isWinner
            ? 'bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white'
            : isRunnerUp
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-900 border border-gray-300'
        } ${isHovered ? 'transform scale-[1.02]' : ''}`}
      >
        {getCtaText()}
      </a>
    </div>
  );
}
