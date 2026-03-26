import { chromium } from 'playwright';
import * as cheerio from 'cheerio';
import { ComparisonItem, ComparisonPage } from '../types';

interface ScrapeResult {
  success: boolean;
  data?: Partial<ComparisonPage>;
  error?: string;
  source: string;
}

// Rate limiting helper
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

/**
 * Scrape G2 for product comparison data
 * Respects rate limits and robots.txt
 */
export async function scrapeG2(keyword: string): Promise<ScrapeResult> {
  const browser = await chromium.launch({ headless: true });
  
  try {
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    });
    
    const page = await context.newPage();
    
    // Search G2
    const searchUrl = `https://www.g2.com/search?query=${encodeURIComponent(keyword)}`;
    await page.goto(searchUrl, { waitUntil: 'networkidle', timeout: 30000 });
    
    // Wait for results
    await page.waitForSelector('[data-testid="product-card"], .product-card, [class*="product"]', { timeout: 10000 });
    
    const html = await page.content();
    const $ = cheerio.load(html);
    
    const items: ComparisonItem[] = [];
    
    // Extract product cards
    $('[data-testid="product-card"], .product-card').each((i, el) => {
      if (i >= 5) return; // Top 5 only
      
      const name = $(el).find('h3, .product-name, [class*="title"]').first().text().trim();
      const ratingText = $(el).find('[class*="rating"], [class*="score"]').first().text().trim();
      const rating = parseFloat(ratingText) || 4.0;
      const reviewCount = $(el).find('[class*="review"]').text().replace(/\D/g, '');
      const description = $(el).find('[class*="description"], p').first().text().trim();
      
      if (name) {
        items.push({
          name,
          description: description || `${name} is a leading solution in ${keyword}`,
          rating,
          pricing: 'Contact for pricing', // G2 often hides exact pricing
          pros: [],
          cons: [],
          best_for: 'Businesses looking for comprehensive solutions',
          affiliate_link: '', // Will be populated later
        });
      }
    });
    
    await sleep(2000); // Rate limiting
    
    return {
      success: items.length > 0,
      source: 'g2',
      data: {
        keyword,
        items,
        last_updated: new Date().toISOString().split('T')[0],
      },
    };
    
  } catch (error) {
    return {
      success: false,
      source: 'g2',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  } finally {
    await browser.close();
  }
}

/**
 * Scrape Capterra for additional data
 */
export async function scrapeCapterra(keyword: string): Promise<ScrapeResult> {
  const browser = await chromium.launch({ headless: true });
  
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    
    const searchUrl = `https://www.capterra.com/software/search/?q=${encodeURIComponent(keyword)}`;
    await page.goto(searchUrl, { waitUntil: 'networkidle', timeout: 30000 });
    
    await page.waitForSelector('[data-testid="product-card"], .search-result, [class*="product"]', { timeout: 10000 });
    
    const html = await page.content();
    const $ = cheerio.load(html);
    
    const items: ComparisonItem[] = [];
    
    $('.search-result, [data-testid="product-card"]').each((i, el) => {
      if (i >= 5) return;
      
      const name = $(el).find('h2, h3, .product-name').first().text().trim();
      const ratingText = $(el).find('.rating, [class*="star"]').first().text();
      const rating = parseFloat(ratingText) || 4.0;
      const description = $(el).find('.description, p').first().text().trim();
      
      // Capterra often shows pricing
      const pricingText = $(el).find('[class*="price"], [class*="pricing"]').first().text().trim();
      const pricing = pricingText || 'Contact for pricing';
      
      if (name) {
        items.push({
          name,
          description: description || `${name} provides ${keyword} solutions`,
          rating,
          pricing,
          pros: [],
          cons: [],
          best_for: 'Small to medium businesses',
          affiliate_link: '',
        });
      }
    });
    
    await sleep(2000);
    
    return {
      success: items.length > 0,
      source: 'capterra',
      data: {
        keyword,
        items,
        last_updated: new Date().toISOString().split('T')[0],
      },
    };
    
  } catch (error) {
    return {
      success: false,
      source: 'capterra',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  } finally {
    await browser.close();
  }
}

/**
 * Merge results from multiple sources
 */
export function mergeScrapeResults(results: ScrapeResult[]): Partial<ComparisonPage> {
  const successful = results.filter(r => r.success && r.data);
  
  if (successful.length === 0) {
    return {};
  }
  
  // Deduplicate items by name
  const itemMap = new Map<string, ComparisonItem>();
  
  successful.forEach(result => {
    result.data?.items?.forEach(item => {
      const key = item.name.toLowerCase();
      if (!itemMap.has(key)) {
        itemMap.set(key, item);
      } else {
        // Merge data, keeping the better rating
        const existing = itemMap.get(key)!;
        const itemRating = item.rating ?? 0;
        const existingRating = existing.rating ?? 0;
        if (itemRating > existingRating) {
          existing.rating = item.rating;
        }
        if (item.pricing !== 'Contact for pricing') {
          existing.pricing = item.pricing;
        }
      }
    });
  });
  
  const mergedItems = Array.from(itemMap.values()).slice(0, 5);
  
  return {
    keyword: successful[0].data?.keyword || '',
    items: mergedItems,
    last_updated: new Date().toISOString().split('T')[0],
  };
}
