/**
 * Affiliate Link Manager
 * 
 * Centralized affiliate link management with:
 * - Link generation with tracking parameters
 * - Click analytics
 * - Revenue attribution
 * - A/B testing support
 */

import { ComparisonItem } from '../types';

// Affiliate network configurations
const AFFILIATE_NETWORKS: Record<string, {
  baseUrl: string;
  trackingParam: string;
  idParam: string;
  id: string;
}> = {
  'cj': {
    baseUrl: 'https://www.anrdoezrs.net/links/',
    trackingParam: 'ref',
    idParam: 'aid',
    id: process.env.CJ_AFFILIATE_ID || 'your-cj-id',
  },
  'shareasale': {
    baseUrl: 'https://shareasale.com/r.cfm',
    trackingParam: 'u',
    idParam: 'b',
    id: process.env.SHAREASALE_ID || 'your-sas-id',
  },
  'impact': {
    baseUrl: 'https://imp.i',
    trackingParam: 'ref',
    idParam: 'aid',
    id: process.env.IMPACT_ID || 'your-impact-id',
  },
  'direct': {
    baseUrl: '',
    trackingParam: 'ref',
    idParam: 'via',
    id: 'answerengine',
  },
};

// Product to affiliate network mapping
const PRODUCT_AFFILIATE_MAP: Record<string, { network: string; merchantId?: string }> = {
  'Salesforce': { network: 'cj', merchantId: '12345' },
  'HubSpot CRM': { network: 'impact', merchantId: 'hubspot' },
  'Pipedrive': { network: 'shareasale', merchantId: 'pipedrive' },
  'Zoho CRM': { network: 'direct' },
  'Freshsales': { network: 'direct' },
  'Monday.com': { network: 'cj', merchantId: '67890' },
  'Asana': { network: 'direct' },
  'ClickUp': { network: 'shareasale', merchantId: 'clickup' },
  'Trello': { network: 'direct' },
  'Notion': { network: 'direct' },
  'Mailchimp': { network: 'cj', merchantId: '11111' },
  'ConvertKit': { network: 'impact', merchantId: 'convertkit' },
  'ActiveCampaign': { network: 'shareasale', merchantId: 'activecampaign' },
  'Klaviyo': { network: 'direct' },
  'Sendinblue': { network: 'direct' },
  'QuickBooks Online': { network: 'cj', merchantId: '22222' },
  'Xero': { network: 'shareasale', merchantId: 'xero' },
  'FreshBooks': { network: 'impact', merchantId: 'freshbooks' },
  'Wave': { network: 'direct' },
  'Zoho Books': { network: 'direct' },
  'Google Drive': { network: 'direct' },
  'Dropbox': { network: 'cj', merchantId: '33333' },
  'OneDrive': { network: 'direct' },
  'pCloud': { network: 'shareasale', merchantId: 'pcloud' },
  'Sync.com': { network: 'direct' },
  '1Password': { network: 'cj', merchantId: '44444' },
  'LastPass': { network: 'direct' },
  'Bitwarden': { network: 'direct' },
  'Dashlane': { network: 'shareasale', merchantId: 'dashlane' },
  'NordPass': { network: 'impact', merchantId: 'nordpass' },
};

interface AffiliateLinkOptions {
  productName: string;
  url?: string;
  pageSlug?: string;
  position?: string; // 'card', 'table', 'cta', 'sidebar'
  variant?: string; // for A/B testing
}

interface GeneratedLink {
  url: string;
  network: string;
  isAffiliate: boolean;
  clickId: string;
}

/**
 * Generate affiliate link for a product
 */
export function generateAffiliateLink(options: AffiliateLinkOptions): GeneratedLink {
  const { productName, url, pageSlug, position = 'card', variant = 'default' } = options;
  
  // Check if we have an affiliate partnership for this product
  const affiliate = PRODUCT_AFFILIATE_MAP[productName];
  
  if (!affiliate) {
    // No affiliate partnership, return direct link with basic tracking
    return {
      url: url || '#',
      network: 'none',
      isAffiliate: false,
      clickId: generateClickId(),
    };
  }
  
  const network = AFFILIATE_NETWORKS[affiliate.network];
  const clickId = generateClickId();
  
  // Build tracking parameters
  const trackingParams = new URLSearchParams({
    [network.trackingParam]: clickId,
    [network.idParam]: network.id,
    ...(affiliate.merchantId && { merchant: affiliate.merchantId }),
    ...(pageSlug && { page: pageSlug }),
    ...(position && { pos: position }),
    ...(variant && { var: variant }),
  });
  
  // Generate affiliate URL
  let affiliateUrl: string;
  
  if (affiliate.network === 'direct' && url) {
    // Direct partnership - add tracking to existing URL
    const separator = url.includes('?') ? '&' : '?';
    affiliateUrl = `${url}${separator}${trackingParams.toString()}`;
  } else if (affiliate.network === 'shareasale') {
    // ShareASale format
    affiliateUrl = `${network.baseUrl}?${network.idParam}=${network.id}&u=${affiliate.merchantId}`;
  } else {
    // Standard format
    affiliateUrl = `${network.baseUrl}${affiliate.merchantId || ''}?${trackingParams.toString()}`;
  }
  
  return {
    url: affiliateUrl,
    network: affiliate.network,
    isAffiliate: true,
    clickId,
  };
}

/**
 * Generate unique click ID for tracking
 */
function generateClickId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `clk_${timestamp}_${random}`;
}

/**
 * Track affiliate click
 */
export async function trackAffiliateClick(
  clickId: string,
  productName: string,
  network: string,
  pageSlug: string,
  position: string
): Promise<void> {
  const clickData = {
    clickId,
    productName,
    network,
    pageSlug,
    position,
    timestamp: new Date().toISOString(),
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'server',
    referrer: typeof document !== 'undefined' ? document.referrer : '',
  };
  
  // Send to analytics endpoint
  try {
    await fetch('/api/affiliate/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(clickData),
    });
  } catch (error) {
    // Silent fail - don't block user experience
    console.error('Failed to track click:', error);
  }
}

/**
 * Get affiliate stats for a product
 */
export function getProductAffiliateStats(productName: string): {
  hasPartnership: boolean;
  network: string;
  estimatedCommission: string;
} {
  const affiliate = PRODUCT_AFFILIATE_MAP[productName];
  
  if (!affiliate) {
    return {
      hasPartnership: false,
      network: 'none',
      estimatedCommission: '$0',
    };
  }
  
  // Estimate commission based on typical SaaS affiliate rates (20-30% of first payment)
  const estimatedCommission = '$15-50';
  
  return {
    hasPartnership: true,
    network: affiliate.network,
    estimatedCommission,
  };
}

/**
 * Batch generate affiliate links for all items in a comparison
 */
export function generateComparisonAffiliateLinks(
  items: ComparisonItem[],
  pageSlug: string
): Map<string, GeneratedLink> {
  const links = new Map<string, GeneratedLink>();
  
  items.forEach((item, index) => {
    // Generate different links for different positions
    const cardLink = generateAffiliateLink({
      productName: item.name,
      url: item.affiliate_link,
      pageSlug,
      position: 'card',
    });
    
    const ctaLink = generateAffiliateLink({
      productName: item.name,
      url: item.affiliate_link,
      pageSlug,
      position: 'cta',
      variant: 'button',
    });
    
    links.set(`${item.name}_card`, cardLink);
    links.set(`${item.name}_cta`, ctaLink);
  });
  
  return links;
}

/**
 * A/B test link variants
 */
export function selectLinkVariant(productName: string, testId: string): string {
  // Simple A/B: 50/50 split between 'control' and 'treatment'
  const hash = testId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return hash % 2 === 0 ? 'control' : 'treatment';
}
