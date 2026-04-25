// SparkCompare Types
// Database models for Supabase

export interface Product {
  id: string;
  asin?: string;
  title: string;
  brand?: string;
  price_usd: number;
  original_price?: number;
  image_url?: string;
  gallery_images?: string[];
  category: string;
  rating?: number;
  review_count: number;
  description?: string;
  features?: string[];
  specs?: Record<string, string>;
  pros?: string[];
  cons?: string[];
  best_for?: string;
  availability_status: 'in_stock' | 'out_of_stock' | 'discontinued';
  merchant: 'amazon' | 'shareasale' | 'direct';
  affiliate_url?: string;
  last_updated: string;
  created_at: string;
  updated_at: string;
}

export interface Comparison {
  id: string;
  slug: string;
  title: string;
  h1: string;
  meta_description?: string;
  category: string;
  subcategory?: string;
  keyword?: string; // Primary keyword (convenience, usually first from keywords array)
  keywords?: string[];
  intro?: string;
  final_verdict?: string;
  product_ids: string[];
  table_features?: string[];
  faqs?: FAQ[];
  related_comparison_ids?: string[];
  status: 'draft' | 'published' | 'archived';
  published_at?: string;
  last_updated: string;
  created_at: string;
  updated_at: string;
  canonical_url?: string;
  og_image_url?: string;
  schema_markup?: object;
  // Joined data
  products?: Product[];
  related_comparisons?: Comparison[];
}

export interface FAQ {
  q: string;
  a: string;
}

export interface Click {
  id: string;
  comparison_id?: string;
  product_id?: string;
  network: 'amazon' | 'shareasale' | 'direct' | 'cj';
  click_id: string;
  ip_address?: string;
  country?: string;
  user_agent?: string;
  referrer?: string;
  position: 'card' | 'table' | 'cta' | 'sidebar' | 'sticky' | 'hero';
  revenue?: number;
  converted: boolean;
  converted_at?: string;
  timestamp: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description?: string;
  icon?: string;
  parent_id?: string;
  sort_order: number;
  created_at: string;
  // Joined data
  children?: Category[];
  parent?: Category;
}

export interface PriceHistory {
  id: string;
  product_id: string;
  price_usd: number;
  recorded_at: string;
}

// API Response types
export interface ComparisonWithProducts extends Comparison {
  products: Product[];
}

export interface HomePageData {
  trending_comparisons: Comparison[];
  featured_categories: Category[];
  latest_comparisons: Comparison[];
}

// Admin types
export interface CreateComparisonInput {
  keyword: string;
  category: string;
  subcategory?: string;
  asins?: string[]; // Amazon ASINs to fetch
  target_product_count?: number;
}

export interface ProductFetchResult {
  success: boolean;
  product?: Product;
  error?: string;
  source: 'amazon_api' | 'scraping' | 'manual';
}

// Affiliate types
export interface AffiliateLinkConfig {
  network: 'amazon' | 'shareasale' | 'direct' | 'cj';
  tag: string;
  merchant_id?: string;
}

export interface GeneratedAffiliateLink {
  url: string;
  network: 'amazon' | 'shareasale' | 'direct' | 'cj';
  is_affiliate: boolean;
  click_id: string;
}

// Analytics types
export interface ClickAnalytics {
  total_clicks: number;
  unique_products: number;
  top_products: Array<{
    product_id: string;
    product_name: string;
    clicks: number;
    conversions: number;
    revenue: number;
  }>;
  top_comparisons: Array<{
    comparison_id: string;
    slug: string;
    clicks: number;
  }>;
  conversion_rate: number;
  total_revenue: number;
  period: '7d' | '30d' | '90d' | 'all';
}

// SEO types
export interface SEOMetadata {
  title: string;
  description: string;
  canonical: string;
  ogImage?: string;
  ogType: 'website' | 'article' | 'product';
  twitterCard: 'summary' | 'summary_large_image';
  jsonLd: object | object[];
}

// Search types
export interface SearchResult {
  comparisons: Comparison[];
  products: Product[];
  categories: Category[];
  total_count: number;
}

// Legacy compatibility exports
export type { ComparisonItem, FAQ as LegacyFAQ, ComparisonPage, KeywordInput } from './index';
