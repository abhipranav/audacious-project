'use client';

import { Product } from '../types/sparkcompare';
import { buildAffiliateLink, trackAffiliateClick } from '../utils/affiliate-links';

interface StickyCtaProps {
  product: Product;
  text: string;
}

export function StickyCta({ product, text }: StickyCtaProps) {
  const handleClick = async () => {
    const link = buildAffiliateLink(product, { position: 'sticky' });
    await trackAffiliateClick(
      link.click_id,
      product,
      link.network,
      undefined,
      'sticky'
    );
    window.open(link.url, '_blank');
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 md:hidden z-50 shadow-lg">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500">Best Choice</p>
          <p className="font-semibold text-gray-900 truncate text-sm">{product.title}</p>
          <p className="text-emerald-600 font-bold">${product.price_usd}</p>
        </div>
        <button
          onClick={handleClick}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          {text}
        </button>
      </div>
    </div>
  );
}
