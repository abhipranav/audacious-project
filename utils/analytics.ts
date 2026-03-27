/**
 * Affiliate Analytics System
 * 
 * Tracks clicks, conversions, and revenue
 * Simple file-based storage (can be upgraded to DB)
 */

import { promises as fs } from 'fs';
import * as path from 'path';

interface ClickEvent {
  clickId: string;
  productName: string;
  network: string;
  pageSlug: string;
  position: string;
  timestamp: string;
  userAgent: string;
  referrer: string;
  ip?: string;
  converted?: boolean;
  revenue?: number;
}

interface AnalyticsSummary {
  totalClicks: number;
  uniqueProducts: number;
  topProducts: Array<{ name: string; clicks: number; revenue: number }>;
  topPages: Array<{ slug: string; clicks: number }>;
  conversionRate: number;
  totalRevenue: number;
}

const DATA_DIR = path.join(process.cwd(), 'data', 'analytics');
const CLICKS_FILE = path.join(DATA_DIR, 'clicks.jsonl');

// Ensure data directory exists
async function ensureDataDir(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch {
    // Directory already exists
  }
}

/**
 * Record a click event
 */
export async function recordClick(event: ClickEvent): Promise<void> {
  await ensureDataDir();
  
  const line = JSON.stringify(event) + '\n';
  await fs.appendFile(CLICKS_FILE, line, 'utf8');
}

/**
 * Record a conversion (when user buys through affiliate link)
 */
export async function recordConversion(
  clickId: string,
  revenue: number
): Promise<void> {
  // In real implementation, this would update the click record
  // For now, append a conversion event
  const conversionEvent = {
    type: 'conversion',
    clickId,
    revenue,
    timestamp: new Date().toISOString(),
  };
  
  await ensureDataDir();
  const line = JSON.stringify(conversionEvent) + '\n';
  await fs.appendFile(CLICKS_FILE, line, 'utf8');
}

/**
 * Get analytics summary
 */
export async function getAnalyticsSummary(days: number = 30): Promise<AnalyticsSummary> {
  try {
    const content = await fs.readFile(CLICKS_FILE, 'utf8');
    const lines = content.split('\n').filter(Boolean);
    
    const events: ClickEvent[] = lines
      .map(line => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      })
      .filter((e): e is ClickEvent => e !== null && e.clickId);
    
    // Filter to recent days
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const recentEvents = events.filter(e => new Date(e.timestamp) >= cutoff);
    
    // Calculate metrics
    const totalClicks = recentEvents.length;
    const productClicks = new Map<string, number>();
    const productRevenue = new Map<string, number>();
    const pageClicks = new Map<string, number>();
    let totalRevenue = 0;
    let conversions = 0;
    
    recentEvents.forEach(event => {
      // Product stats
      productClicks.set(event.productName, (productClicks.get(event.productName) || 0) + 1);
      
      // Page stats
      pageClicks.set(event.pageSlug, (pageClicks.get(event.pageSlug) || 0) + 1);
      
      // Revenue
      if (event.converted && event.revenue) {
        totalRevenue += event.revenue;
        productRevenue.set(event.productName, (productRevenue.get(event.productName) || 0) + event.revenue);
        conversions++;
      }
    });
    
    // Top products by clicks
    const topProducts = Array.from(productClicks.entries())
      .map(([name, clicks]) => ({
        name,
        clicks,
        revenue: productRevenue.get(name) || 0,
      }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 10);
    
    // Top pages
    const topPages = Array.from(pageClicks.entries())
      .map(([slug, clicks]) => ({ slug, clicks }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 10);
    
    return {
      totalClicks,
      uniqueProducts: productClicks.size,
      topProducts,
      topPages,
      conversionRate: totalClicks > 0 ? (conversions / totalClicks) * 100 : 0,
      totalRevenue,
    };
  } catch {
    // No data yet
    return {
      totalClicks: 0,
      uniqueProducts: 0,
      topProducts: [],
      topPages: [],
      conversionRate: 0,
      totalRevenue: 0,
    };
  }
}

/**
 * Get real-time click stats for a specific page
 */
export async function getPageStats(pageSlug: string): Promise<{
  clicks: number;
  conversions: number;
  revenue: number;
}> {
  try {
    const content = await fs.readFile(CLICKS_FILE, 'utf8');
    const lines = content.split('\n').filter(Boolean);
    
    let clicks = 0;
    let conversions = 0;
    let revenue = 0;
    
    lines.forEach(line => {
      try {
        const event = JSON.parse(line);
        if (event.pageSlug === pageSlug || event.type === 'conversion') {
          if (event.type === 'conversion') {
            conversions++;
            revenue += event.revenue || 0;
          } else {
            clicks++;
          }
        }
      } catch {
        // Skip invalid lines
      }
    });
    
    return { clicks, conversions, revenue };
  } catch {
    return { clicks: 0, conversions: 0, revenue: 0 };
  }
}
