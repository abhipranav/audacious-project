import { Redis } from '@upstash/redis';

let _redis: Redis | null = null;

function getRedisClient(): Redis | null {
  if (_redis) return _redis;
  
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  
  if (!url || !token) {
    console.warn('Redis credentials not configured. Caching will be disabled.');
    return null;
  }
  
  _redis = new Redis({ url, token });
  return _redis;
}

// Cache keys
const CACHE_KEYS = {
  amazonProduct: (asin: string) => `amazon:product:${asin}`,
  comparison: (slug: string) => `comparison:${slug}`,
  categoryProducts: (category: string) => `category:${category}:products`,
  trending: 'trending:comparisons',
  search: (query: string) => `search:${query.toLowerCase()}`,
  priceHistory: (asin: string) => `price:${asin}:history`,
};

// TTL values (in seconds)
const TTL = {
  amazonProduct: 60 * 60 * 6, // 6 hours
  comparison: 60 * 60 * 24, // 24 hours (ISR handles updates)
  category: 60 * 60 * 2, // 2 hours
  trending: 60 * 30, // 30 minutes
  search: 60 * 10, // 10 minutes
  priceHistory: 60 * 60 * 24 * 7, // 7 days
};

export async function getCachedAmazonProduct(asin: string) {
  const redis = getRedisClient();
  if (!redis) return null;
  
  try {
    const data = await redis.get(CACHE_KEYS.amazonProduct(asin));
    return data;
  } catch (error) {
    console.error('Redis getCachedAmazonProduct error:', error);
    return null;
  }
}

export async function setCachedAmazonProduct(asin: string, data: any) {
  const redis = getRedisClient();
  if (!redis) return;
  try {
    await redis.setex(CACHE_KEYS.amazonProduct(asin), TTL.amazonProduct, JSON.stringify(data));
  } catch (error) {
    console.error('Redis setCachedAmazonProduct error:', error);
  }
}

export async function getCachedComparison(slug: string) {
  const redis = getRedisClient();
  if (!redis) return null;
  try {
    const data = await redis.get(CACHE_KEYS.comparison(slug));
    return data ? JSON.parse(data as string) : null;
  } catch (error) {
    console.error('Redis getCachedComparison error:', error);
    return null;
  }
}

export async function setCachedComparison(slug: string, data: any) {
  const redis = getRedisClient();
  if (!redis) return;
  try {
    await redis.setex(CACHE_KEYS.comparison(slug), TTL.comparison, JSON.stringify(data));
  } catch (error) {
    console.error('Redis setCachedComparison error:', error);
  }
}

export async function invalidateComparison(slug: string) {
  const redis = getRedisClient();
  if (!redis) return;
  try {
    await redis.del(CACHE_KEYS.comparison(slug));
  } catch (error) {
    console.error('Redis invalidateComparison error:', error);
  }
}

export async function getCachedCategory(category: string) {
  const redis = getRedisClient();
  if (!redis) return null;
  try {
    const data = await redis.get(CACHE_KEYS.categoryProducts(category));
    return data ? JSON.parse(data as string) : null;
  } catch (error) {
    console.error('Redis getCachedCategory error:', error);
    return null;
  }
}

export async function setCachedCategory(category: string, data: any) {
  const redis = getRedisClient();
  if (!redis) return;
  try {
    await redis.setex(CACHE_KEYS.categoryProducts(category), TTL.category, JSON.stringify(data));
  } catch (error) {
    console.error('Redis setCachedCategory error:', error);
  }
}

export async function getCachedTrending() {
  const redis = getRedisClient();
  if (!redis) return null;
  try {
    const data = await redis.get(CACHE_KEYS.trending);
    return data ? JSON.parse(data as string) : null;
  } catch (error) {
    console.error('Redis getCachedTrending error:', error);
    return null;
  }
}

export async function setCachedTrending(data: any) {
  const redis = getRedisClient();
  if (!redis) return;
  try {
    await redis.setex(CACHE_KEYS.trending, TTL.trending, JSON.stringify(data));
  } catch (error) {
    console.error('Redis setCachedTrending error:', error);
  }
}

export async function getCachedSearch(query: string) {
  const redis = getRedisClient();
  if (!redis) return null;
  try {
    const data = await redis.get(CACHE_KEYS.search(query));
    return data ? JSON.parse(data as string) : null;
  } catch (error) {
    console.error('Redis getCachedSearch error:', error);
    return null;
  }
}

export async function setCachedSearch(query: string, data: any) {
  const redis = getRedisClient();
  if (!redis) return;
  try {
    await redis.setex(CACHE_KEYS.search(query), TTL.search, JSON.stringify(data));
  } catch (error) {
    console.error('Redis setCachedSearch error:', error);
  }
}

// Price tracking
export async function cachePriceHistory(asin: string, price: number) {
  const redis = getRedisClient();
  if (!redis) return;
  try {
    const key = CACHE_KEYS.priceHistory(asin);
    const entry = { price, timestamp: Date.now() };
    
    // Add to list, keep only last 30 days
    await redis.lpush(key, JSON.stringify(entry));
    await redis.ltrim(key, 0, 30);
    await redis.expire(key, TTL.priceHistory);
  } catch (error) {
    console.error('Redis cachePriceHistory error:', error);
  }
}

export async function getPriceHistory(asin: string) {
  const redis = getRedisClient();
  if (!redis) return [];
  try {
    const data = await redis.lrange(CACHE_KEYS.priceHistory(asin), 0, -1);
    return data.map((entry: string) => JSON.parse(entry));
  } catch (error) {
    console.error('Redis getPriceHistory error:', error);
    return [];
  }
}

// General cache helpers
export async function clearAllCache() {
  const redis = getRedisClient();
  if (!redis) return;
  try {
    // Note: Upstash Redis doesn't support FLUSHDB in free tier
    // Use pattern-based deletion instead
    const patterns = ['amazon:*', 'comparison:*', 'category:*', 'search:*', 'trending:*'];
    
    for (const pattern of patterns) {
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    }
  } catch (error) {
    console.error('Redis clearAllCache error:', error);
  }
}

export { getRedisClient };
