import { Redis } from '@upstash/redis';

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

const DEFAULT_CONFIG: RateLimitConfig = {
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100, // 100 requests per minute
};

export class RateLimiter {
  private redis: Redis | null;

  constructor() {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    
    if (!url || !token) {
      console.warn('Rate limiting disabled: Redis not configured');
      this.redis = null;
    } else {
      this.redis = new Redis({ url, token });
    }
  }

  async isAllowed(identifier: string, config: RateLimitConfig = DEFAULT_CONFIG): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    if (!this.redis) {
      // Allow all requests if Redis not configured
      return { allowed: true, remaining: config.maxRequests, resetTime: Date.now() + config.windowMs };
    }

    const key = `ratelimit:${identifier}`;
    const now = Date.now();
    const windowStart = now - config.windowMs;

    try {
      // Remove old entries outside the window
      await this.redis.zremrangebyscore(key, 0, windowStart);
      
      // Count current requests in window
      const currentCount = await this.redis.zcard(key);
      
      if (currentCount >= config.maxRequests) {
        // Get the oldest request to calculate reset time
        const oldest = await this.redis.zrange(key, 0, 0, { withScores: true }) as { score: string }[];
        const resetTime = oldest.length > 0 ? parseInt(oldest[0].score) + config.windowMs : now + config.windowMs;
        
        return { 
          allowed: false, 
          remaining: 0, 
          resetTime 
        };
      }

      // Add current request
      await this.redis.zadd(key, { score: now, member: `${now}-${Math.random()}` });
      await this.redis.expire(key, Math.ceil(config.windowMs / 1000));

      return { 
        allowed: true, 
        remaining: config.maxRequests - currentCount - 1, 
        resetTime: now + config.windowMs 
      };
    } catch (error) {
      console.error('Rate limit check failed:', error);
      // Fail open - allow request on error
      return { allowed: true, remaining: config.maxRequests, resetTime: now + config.windowMs };
    }
  }
}

// Singleton instance
export const rateLimiter = new RateLimiter();
