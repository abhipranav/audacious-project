import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Product, Comparison, Click, Category, ComparisonWithProducts } from '../types/sparkcompare';

// Lazy-initialized Supabase client to avoid build-time errors
let _supabase: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (_supabase) return _supabase;
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    console.warn('Supabase credentials not configured. Database features will be disabled.');
    return null;
  }
  
  _supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  
  return _supabase;
}

// For backward compatibility - use getSupabaseClient() in new code
export const supabase = new Proxy({} as SupabaseClient, {
  get: (target, prop) => {
    const client = getSupabaseClient();
    return (client as any)[prop];
  },
});

// Products
export async function getProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('getProductById error:', error);
    return null;
  }
  return data;
}

export async function getProductByAsin(asin: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('asin', asin)
    .single();
  
  if (error) {
    console.error('getProductByAsin error:', error);
    return null;
  }
  return data;
}

export async function getProductsByCategory(category: string, limit = 50): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('category', category)
    .eq('availability_status', 'in_stock')
    .order('rating', { ascending: false })
    .limit(limit);
  
  if (error) {
    console.error('getProductsByCategory error:', error);
    return [];
  }
  return data || [];
}

export async function createProduct(product: Partial<Product>): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .insert(product)
    .select()
    .single();
  
  if (error) {
    console.error('createProduct error:', error);
    return null;
  }
  return data;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .update({ ...updates, last_updated: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('updateProduct error:', error);
    return null;
  }
  return data;
}

// Comparisons
export async function getComparisonBySlug(slug: string): Promise<ComparisonWithProducts | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  
  const { data, error } = await client
    .from('comparisons')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();
  
  if (error || !data) {
    return null;
  }
  
  // Fetch products
  const products = await getProductsByIds(data.product_ids);
  
  return {
    ...data,
    products: products.filter(p => p !== null) as Product[],
  };
}

export async function getProductsByIds(ids: string[]): Promise<(Product | null)[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .in('id', ids);
  
  if (error) {
    console.error('getProductsByIds error:', error);
    return [];
  }
  
  // Maintain order
  const productMap = new Map(data?.map(p => [p.id, p]));
  return ids.map(id => productMap.get(id) || null);
}

export async function getComparisonsByCategory(category: string, limit = 10): Promise<Comparison[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  
  const { data, error } = await client
    .from('comparisons')
    .select('*')
    .eq('status', 'published')
    .eq('category', category)
    .order('published_at', { ascending: false })
    .limit(limit);
  
  if (error) {
    console.error('getComparisonsByCategory error:', error);
    return [];
  }
  return data || [];
}

export async function getLatestComparisons(limit = 6): Promise<Comparison[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  
  const { data, error } = await client
    .from('comparisons')
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(limit);
  
  if (error) {
    console.error('getLatestComparisons error:', error);
    return [];
  }
  return data || [];
}

export async function getTrendingComparisons(limit = 6): Promise<Comparison[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  
  // Get comparisons with most clicks in last 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  
  const { data, error } = await client
    .from('clicks')
    .select('comparison_id, count')
    .gte('timestamp', thirtyDaysAgo)
    .not('comparison_id', 'is', null);
  
  if (error) {
    console.error('getTrendingComparisons error:', error);
    return getLatestComparisons(limit);
  }
  
  // Count clicks per comparison
  const clickCounts = new Map<string, number>();
  data?.forEach(row => {
    const id = row.comparison_id;
    clickCounts.set(id, (clickCounts.get(id) || 0) + 1);
  });
  
  // Get top comparison IDs
  const topIds = Array.from(clickCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => id);
  
  if (topIds.length === 0) {
    return getLatestComparisons(limit);
  }
  
  const { data: comparisons, error: compError } = await supabase
    .from('comparisons')
    .select('*')
    .in('id', topIds)
    .eq('status', 'published');
  
  if (compError) {
    return [];
  }
  
  // Sort by click count
  const compMap = new Map(comparisons?.map(c => [c.id, c]));
  return topIds.map(id => compMap.get(id)).filter(Boolean) as Comparison[];
}

export async function createComparison(comparison: Partial<Comparison>): Promise<Comparison | null> {
  const { data, error } = await supabase
    .from('comparisons')
    .insert(comparison)
    .select()
    .single();
  
  if (error) {
    console.error('createComparison error:', error);
    return null;
  }
  return data;
}

export async function updateComparison(id: string, updates: Partial<Comparison>): Promise<Comparison | null> {
  const { data, error } = await supabase
    .from('comparisons')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  
  if (error) {
    console.error('updateComparison error:', error);
    return null;
  }
  return data;
}

export async function publishComparison(id: string): Promise<Comparison | null> {
  return updateComparison(id, {
    status: 'published',
    published_at: new Date().toISOString(),
  });
}

// Clicks
export async function recordClick(click: Partial<Click>): Promise<Click | null> {
  // Ensure network is valid
  const validNetworks = ['amazon', 'shareasale', 'direct', 'cj'] as const;
  const network = click.network && validNetworks.includes(click.network as any) 
    ? click.network 
    : 'amazon';
  
  // Ensure position is valid
  const validPositions = ['card', 'table', 'cta', 'sidebar', 'sticky', 'hero'] as const;
  const position = click.position && validPositions.includes(click.position as any)
    ? click.position
    : 'card';
  
  const { data, error } = await supabase
    .from('clicks')
    .insert({ ...click, network, position })
    .select()
    .single();
  
  if (error) {
    console.error('recordClick error:', error);
    return null;
  }
  return data;
}

export async function getClickAnalytics(days = 30): Promise<{
  total_clicks: number;
  total_conversions: number;
  total_revenue: number;
  top_products: Array<{ product_id: string; clicks: number }>;
}> {
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  
  const { data, error } = await supabase
    .from('clicks')
    .select('*')
    .gte('timestamp', cutoff);
  
  if (error || !data) {
    return {
      total_clicks: 0,
      total_conversions: 0,
      total_revenue: 0,
      top_products: [],
    };
  }
  
  const productClicks = new Map<string, number>();
  let conversions = 0;
  let revenue = 0;
  
  data.forEach(click => {
    if (click.product_id) {
      productClicks.set(click.product_id, (productClicks.get(click.product_id) || 0) + 1);
    }
    if (click.converted) {
      conversions++;
      revenue += click.revenue || 0;
    }
  });
  
  const top_products = Array.from(productClicks.entries())
    .map(([product_id, clicks]) => ({ product_id, clicks }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 10);
  
  return {
    total_clicks: data.length,
    total_conversions: conversions,
    total_revenue: revenue,
    top_products,
  };
}

// Categories
export async function getCategories(): Promise<Category[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  
  const { data, error } = await client
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });
  
  if (error) {
    console.error('getCategories error:', error);
    return [];
  }
  return data || [];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .single();
  
  if (error) {
    return null;
  }
  return data;
}

// Search
export async function searchComparisons(query: string): Promise<Comparison[]> {
  const client = getSupabaseClient();
  if (!client) return [];
  
  const { data, error } = await client
    .from('comparisons')
    .select('*')
    .eq('status', 'published')
    .or(`title.ilike.%${query}%,h1.ilike.%${query}%,keywords.cs.{${query}}`)
    .limit(10);
  
  if (error) {
    console.error('searchComparisons error:', error);
    return [];
  }
  return data || [];
}

// Admin helpers
export async function getAllComparisonsForAdmin(): Promise<Comparison[]> {
  const { data, error } = await supabase
    .from('comparisons')
    .select('*')
    .order('updated_at', { ascending: false });
  
  if (error) {
    console.error('getAllComparisonsForAdmin error:', error);
    return [];
  }
  return data || [];
}

export async function getAllProductsForAdmin(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(100);
  
  if (error) {
    console.error('getAllProductsForAdmin error:', error);
    return [];
  }
  return data || [];
}
