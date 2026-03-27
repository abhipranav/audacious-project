'use client';

import { ComparisonItem } from '../types';
import { generateAffiliateLink, trackAffiliateClick, getProductAffiliateStats } from '../utils/affiliate';
import { useState } from 'react';

interface ItemCardProps {
  item: ComparisonItem;
  rank: number;
  pageSlug: string;
  isWinner?: boolean;
}

export function ItemCard({ item, rank, pageSlug, isWinner }: ItemCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  // Generate affiliate link with tracking
  const affiliateData = generateAffiliateLink({
    productName: item.name,
    url: item.affiliate_link,
    pageSlug,
    position: 'card',
  });
  
  const stats = getProductAffiliateStats(item.name);
  
  // Handle click with tracking
  const handleClick = async () => {
    if (affiliateData.isAffiliate) {
      await trackAffiliateClick(
        affiliateData.clickId,
        item.name,
        affiliateData.network,
        pageSlug,
        'card'
      );
    }
  };
  
  // Determine CTA text based on rank and partnership
  const getCtaText = () => {
    if (isWinner) return 'Get Best Deal →';
    if (rank === 2) return 'Try Free →';
    if (stats.hasPartnership) return 'Check Price →';
    return 'Learn More →';
  };
  
  // Determine button style based on rank
  const getButtonStyle = () => {
    if (isWinner) {
      return 'bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white shadow-lg';
    }
    if (rank === 2) {
      return 'bg-blue-600 hover:bg-blue-700 text-white';
    }
    return 'bg-gray-100 hover:bg-gray-200 text-gray-900 border border-gray-300';
  };
  return (
    <div className="border border-gray-200 rounded-lg p-6 bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
          {rank}
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900">{item.name}</h3>
          {item.rating && (
            <div className="flex items-center gap-1">
              <span className="text-yellow-500">{'★'.repeat(Math.floor(item.rating))}</span>
              <span className="text-gray-500 text-sm">({item.rating}/5)</span>
            </div>
          )}
        </div>
      </div>

      <p className="text-gray-600 mb-4">{item.description}</p>

      {/* Price with highlight for winner */}
      <div className={`mb-4 p-3 rounded-lg ${isWinner ? 'bg-emerald-50 border border-emerald-200' : ''}`}>
        <div className="flex items-center justify-between">
          <span className={`text-lg font-bold ${isWinner ? 'text-emerald-700' : 'text-gray-900'}`}>
            {item.pricing}
          </span>
          {isWinner && (
            <span className="text-xs text-emerald-600 font-medium bg-emerald-100 px-2 py-1 rounded">
              Best Value
            </span>
          )}
        </div>
        {stats.hasPartnership && stats.estimatedCommission && (
          <p className="text-xs text-gray-500 mt-1">
            We may earn a commission at no extra cost to you
          </p>
        )}
      </div>

      <div className="mb-4">
        <h4 className="font-medium text-gray-900 mb-2">Best for:</h4>
        <p className="text-sm text-gray-600">{item.best_for}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <h4 className="font-medium text-green-700 mb-2 text-sm">Pros</h4>
          <ul className="space-y-1">
            {item.pros.slice(0, 3).map((pro, idx) => (
              <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                <span className="line-clamp-2">{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-red-700 mb-2 text-sm">Cons</h4>
          <ul className="space-y-1">
            {item.cons.slice(0, 2).map((con, idx) => (
              <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                <span className="text-red-400 mt-0.5 flex-shrink-0">−</span>
                <span className="line-clamp-2">{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Primary CTA */}
      <a
        href={affiliateData.url}
        onClick={handleClick}
        className={`block w-full text-center py-3.5 rounded-lg font-semibold transition-all ${getButtonStyle()} ${
          isHovered ? 'transform scale-[1.02]' : ''
        }`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {getCtaText()}
      </a>
      
      {/* Secondary CTA for winner */}
      {isWinner && (
        <a
          href={`#compare-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
          className="block w-full text-center mt-2 py-2 text-sm text-gray-600 hover:text-gray-900"
        >
          Read full review ↓
        </a>
      )}
    </div>
  );
}
