import { Product, GeneratedAffiliateLink } from '../types/sparkcompare';
import { recordClick } from './supabase';

// Affiliate tag configuration from env
const AFFILIATE_TAGS = {
  amazon: process.env.NEXT_PUBLIC_AMAZON_TAG || 'sparkcompare-20',
  shareasale: process.env.NEXT_PUBLIC_SHAREASALE_ID || '12345',
  cj: process.env.NEXT_PUBLIC_CJ_ID || '67890',
};

// Merchant ID mappings for ShareASale
const SHAREASALE_MERCHANTS: Record<string, string> = {
  'Anker': '12345',
  'Soundcore': '12346',
  'TP-Link': '23456',
  'Kasa': '23457',
  'Instant Pot': '34567',
  'Ninja': '34568',
};

// Generate unique click ID
export function generateClickId(): string {
  return `click_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// Check if URL is an Amazon product URL
export function isAmazonProductUrl(url: string): boolean {
  return /amazon\.(com|ca|co\.uk|de|fr|it|es|co\.jp|com\.br|com\.mx|in|com\.au)/i.test(url);
}

// Extract ASIN from Amazon product URL
export function extractAsinFromUrl(url: string): string | null {
  const match = url.match(/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
  return match ? match[1] : null;
}

/**
 * Build affiliate link for a product
 */
export function buildAffiliateLink(
  product: Product,
  options: {
    position?: 'card' | 'table' | 'cta' | 'sidebar' | 'sticky' | 'hero';
    comparisonId?: string;
  } = {}
): GeneratedAffiliateLink {
  const { position = 'card', comparisonId } = options;
  const clickId = generateClickId();
  
  // Check availability and rotate network if needed
  const network = selectNetwork(product);
  
  let url: string;
  
  switch (network) {
    case 'amazon':
      url = buildAmazonLink(product.asin!, position, clickId);
      break;
    case 'shareasale':
      url = buildShareASaleLink(product, position, clickId);
      break;
    case 'direct':
      url = buildDirectLink(product, position, clickId);
      break;
    default:
      url = product.affiliate_url || '#';
  }
  
  return {
    url,
    network,
    is_affiliate: network !== 'direct',
    click_id: clickId,
  };
}

/**
 * Select best network based on availability and optimization
 */
function selectNetwork(product: Product): 'amazon' | 'shareasale' | 'direct' {
  // If product is out of stock on Amazon, try ShareASale
  if (product.merchant === 'amazon' && product.availability_status !== 'in_stock') {
    if (SHAREASALE_MERCHANTS[product.brand || '']) {
      return 'shareasale';
    }
  }
  
  return product.merchant || 'direct';
}

/**
 * Build Amazon US affiliate link
 */
function buildAmazonLink(
  asin: string,
  position: string,
  clickId: string
): string {
  const tag = AFFILIATE_TAGS.amazon;
  const baseUrl = `https://www.amazon.com/dp/${asin}`;
  
  const params = new URLSearchParams({
    tag,
    linkId: clickId,
    ref: 'as_li_ss_tl',
  });
  
  // Add position tracking
  if (position) {
    params.set('position', position);
  }
  
  return `${baseUrl}?${params.toString()}`;
}

/**
 * Build ShareASale affiliate link
 */
function buildShareASaleLink(
  product: Product,
  position: string,
  clickId: string
): string {
  const merchantId = SHAREASALE_MERCHANTS[product.brand || ''] || '0';
  const affiliateId = AFFILIATE_TAGS.shareasale;
  
  // ShareASale URL format
  const baseUrl = 'https://shareasale.com/r.cfm';
  const params = new URLSearchParams({
    b: merchantId,
    u: affiliateId,
    m: merchantId,
    afftrack: `spark_${position}_${clickId}`,
  });
  
  // Add product URL if available
  if (product.affiliate_url) {
    params.set('urllink', encodeURIComponent(product.affiliate_url));
  }
  
  return `${baseUrl}?${params.toString()}`;
}

/**
 * Build direct affiliate link (for non-network partnerships)
 */
function buildDirectLink(
  product: Product,
  position: string,
  clickId: string
): string {
  if (!product.affiliate_url) {
    return '#';
  }
  
  const separator = product.affiliate_url.includes('?') ? '&' : '?';
  return `${product.affiliate_url}${separator}ref=sparkcompare_${position}_${clickId}`;
}

/**
 * Track affiliate click to database
 */
export async function trackAffiliateClick(
  clickId: string,
  product: Product,
  network: 'amazon' | 'shareasale' | 'direct' | 'cj',
  comparisonId: string | undefined,
  position: string,
  req?: Request
): Promise<void> {
  try {
    await recordClick({
      click_id: clickId,
      product_id: product.id,
      comparison_id: comparisonId,
      network: network as 'amazon' | 'shareasale' | 'direct' | 'cj',
      position: position as 'card' | 'table' | 'cta' | 'sidebar' | 'sticky' | 'hero',
      timestamp: new Date().toISOString(),
      country: req ? getCountryFromRequest(req) : undefined,
    });
  } catch (error) {
    // Silent fail - don't block user
    console.error('trackAffiliateClick error:', error);
  }
}

/**
 * Get country from request headers
 */
function getCountryFromRequest(req: Request): string | undefined {
  // Vercel Edge/Geo headers
  const country = req.headers.get('x-vercel-ip-country') || 
                  req.headers.get('cf-ipcountry');
  return country || undefined;
}

/**
 * Check if user is from US (for Amazon US links)
 */
export function isUSTraffic(req?: Request): boolean {
  if (!req) return true; // Default to US if no request
  const country = getCountryFromRequest(req);
  return country === 'US' || !country;
}

/**
 * Get geo-redirect URL (redirect non-US traffic to local Amazon)
 */
export function getGeoRedirectUrl(asin: string, country: string): string | null {
  const amazonDomains: Record<string, string> = {
    'GB': 'amazon.co.uk',
    'DE': 'amazon.de',
    'FR': 'amazon.fr',
    'CA': 'amazon.ca',
    'AU': 'amazon.com.au',
    'IN': 'amazon.in',
    'JP': 'amazon.co.jp',
  };
  
  const domain = amazonDomains[country];
  if (!domain) return null;
  
  return `https://www.${domain}/dp/${asin}?tag=sparkcompare-${country.toLowerCase()}-21`;
}

/**
 * Build "Check Price" button text based on context
 */
export function getPriceButtonText(position: string, price?: number): string {
  if (position === 'hero' || position === 'card') {
    return price ? `Check Price on Amazon` : 'View on Amazon';
  }
  if (position === 'table') {
    return 'Check Price';
  }
  if (position === 'sticky') {
    return 'Check Latest Price';
  }
  return 'View on Amazon';
}

/**
 * Calculate estimated commission (for analytics)
 */
export function estimateCommission(price: number, network: string): number {
  const rates: Record<string, number> = {
    amazon: 0.03, // ~3% average for electronics
    shareasale: 0.05, // ~5% typical
    direct: 0.10, // ~10% for direct partnerships
  };
  
  const rate = rates[network] || 0.03;
  return Math.round(price * rate * 100) / 100;
}
