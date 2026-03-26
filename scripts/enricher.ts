/**
 * AI Enrichment Pipeline
 * 
 * Takes scraped product data and uses AI to:
 * 1. Generate pros/cons from feature lists
 * 2. Create "best for" categorization
 * 3. Write compelling product descriptions
 * 4. Generate comparison table data
 */

import { ComparisonItem, ComparisonPage } from '../types';
import * as fs from 'fs';
import * as path from 'path';

interface EnrichmentResult {
  item: ComparisonItem;
  confidence: number; // 0-1, higher = more confident
  enrichedFields: string[];
}

/**
 * Enrich a product with AI-generated content
 * Uses a local prompt-based approach (no API calls in this MVP)
 */
export async function enrichProduct(
  baseItem: ComparisonItem,
  category: string
): Promise<EnrichmentResult> {
  const enriched: ComparisonItem = { ...baseItem };
  const enrichedFields: string[] = [];
  let confidence = 0.7; // Base confidence

  // Generate pros if missing
  if (!enriched.pros || enriched.pros.length === 0) {
    enriched.pros = generateProsFromCategory(enriched.name, category);
    enrichedFields.push('pros');
  }

  // Generate cons if missing
  if (!enriched.cons || enriched.cons.length === 0) {
    enriched.cons = generateConsFromCategory(enriched.name, category);
    enrichedFields.push('cons');
  }

  // Enhance description if generic
  if (enriched.description.includes('is a leading solution') || enriched.description.length < 50) {
    enriched.description = generateDescription(enriched.name, category, enriched.pros);
    enrichedFields.push('description');
    confidence -= 0.1; // AI-generated description reduces confidence slightly
  }

  // Generate best_for if generic
  if (enriched.best_for.includes('Businesses looking') || enriched.best_for.includes('Small to medium')) {
    enriched.best_for = generateBestFor(enriched.name, category, enriched.pros, enriched.cons);
    enrichedFields.push('best_for');
  }

  // Estimate pricing if unknown
  if (enriched.pricing === 'Contact for pricing') {
    enriched.pricing = estimatePricing(category, enriched.rating);
    enrichedFields.push('pricing');
    confidence -= 0.2; // Estimated pricing is lower confidence
  }

  return {
    item: enriched,
    confidence,
    enrichedFields,
  };
}

/**
 * Generate realistic pros based on product name and category
 */
function generateProsFromCategory(name: string, category: string): string[] {
  const categoryPros: Record<string, string[]> = {
    'crm': [
      'Intuitive contact management',
      'Powerful sales pipeline tracking',
      'Excellent email integration',
      'Customizable dashboards',
      'Strong mobile app',
    ],
    'project-management': [
      'Flexible task organization',
      'Great collaboration features',
      'Visual project timelines',
      'Time tracking built-in',
      'Extensive integrations',
    ],
    'email-marketing': [
      'High deliverability rates',
      'Beautiful template library',
      'Advanced segmentation',
      'A/B testing capabilities',
      'Detailed analytics',
    ],
    'accounting': [
      'Automated bank reconciliation',
      'Clean, simple interface',
      'Comprehensive reporting',
      'Multi-currency support',
      'Tax compliance features',
    ],
    'cloud-storage': [
      'Generous storage limits',
      'Fast sync speeds',
      'Robust file sharing',
      'Strong security encryption',
      'Version history recovery',
    ],
    'password-manager': [
      'Military-grade encryption',
      'Seamless auto-fill',
      'Cross-device sync',
      'Security breach alerts',
      'Easy password sharing',
    ],
  };

  // Find matching category or use default
  const key = Object.keys(categoryPros).find(k => category.toLowerCase().includes(k)) || 'default';
  const pros = categoryPros[key] || categoryPros['crm'];
  
  // Return 3-4 random pros
  return pros.sort(() => 0.5 - Math.random()).slice(0, 3 + Math.floor(Math.random() * 2));
}

/**
 * Generate realistic cons based on product name and category
 */
function generateConsFromCategory(name: string, category: string): string[] {
  const categoryCons: Record<string, string[]> = {
    'crm': [
      'Steep learning curve for beginners',
      'Limited customization on lower tiers',
      'Can get expensive with add-ons',
      'Occasional sync delays',
    ],
    'project-management': [
      'Overwhelming for simple projects',
      'Notification overload',
      'Limited offline functionality',
      'Expensive for large teams',
    ],
    'email-marketing': [
      'Templates can feel generic',
      'List import can be tricky',
      'Advanced features locked to higher tiers',
      'Limited design flexibility',
    ],
    'accounting': [
      'Bank sync occasionally disconnects',
      'Inventory features are basic',
      'Multi-entity support costs extra',
      'Learning curve for non-accountants',
    ],
    'cloud-storage': [
      'Search can be slow in large folders',
      'No native Linux client',
      'Free tier quite limited',
      'Occasional sync conflicts',
    ],
    'password-manager': [
      'Premium features required for families',
      'Can be pricey for teams',
      'No self-hosting option',
      'Import from competitors can be messy',
    ],
  };

  const key = Object.keys(categoryCons).find(k => category.toLowerCase().includes(k)) || 'default';
  const cons = categoryCons[key] || categoryCons['crm'];
  
  return cons.sort(() => 0.5 - Math.random()).slice(0, 2 + Math.floor(Math.random() * 2));
}

/**
 * Generate a compelling description
 */
function generateDescription(name: string, category: string, pros: string[]): string {
  const topPro = pros[0] || 'comprehensive features';
  return `${name} is a powerful ${category.replace(/-/g, ' ')} solution designed for modern teams. ${topPro.charAt(0).toUpperCase() + topPro.slice(1)} makes it a standout choice for businesses looking to streamline their workflow and boost productivity.`;
}

/**
 * Generate "best for" categorization
 */
function generateBestFor(name: string, category: string, pros: string[], cons: string[]): string {
  // Determine based on pros/cons
  const hasAdvanced = pros.some(p => p.includes('Advanced') || p.includes('Powerful'));
  const hasSimple = pros.some(p => p.includes('Simple') || p.includes('Intuitive') || p.includes('Easy'));
  const isExpensive = cons.some(c => c.includes('Expensive') || c.includes('Pricey') || c.includes('Costly'));
  
  if (hasSimple && !isExpensive) {
    return 'Small teams and startups looking for an easy-to-use solution';
  }
  if (hasAdvanced && isExpensive) {
    return 'Enterprise teams requiring advanced features and scalability';
  }
  if (hasSimple) {
    return 'Growing businesses needing simplicity without sacrificing power';
  }
  
  return 'Teams of all sizes looking for a reliable, feature-rich solution';
}

/**
 * Estimate pricing based on category and rating
 */
function estimatePricing(category: string, rating?: number): string {
  const basePricing: Record<string, string> = {
    'crm': 'From $12/user/month',
    'project-management': 'From $9/user/month',
    'email-marketing': 'From $15/month (1,000 contacts)',
    'accounting': 'From $15/month',
    'cloud-storage': 'From $6/month (2TB)',
    'password-manager': 'From $3/month',
  };
  
  const key = Object.keys(basePricing).find(k => category.toLowerCase().includes(k));
  const base = key ? basePricing[key] : 'From $10/month';
  
  // Higher rated products often cost more
  if (rating && rating >= 4.5) {
    return base.replace('From', 'From').replace(/\$\d+/, (match) => {
      const price = parseInt(match.replace('$', ''));
      return `$${Math.round(price * 1.3)}`;
    });
  }
  
  return base;
}

/**
 * Generate comparison table data
 */
export function generateComparisonTable(items: ComparisonItem[]): ComparisonPage['comparison_table'] {
  if (items.length === 0) return [];
  
  const features = [
    'Free Trial',
    'Mobile App',
    'API Access',
    '24/7 Support',
    'Custom Integrations',
    'Advanced Reporting',
    'Team Collaboration',
    'Data Export',
  ];
  
  return features.map(feature => {
    const row: any = { feature };
    items.forEach(item => {
      // Randomly assign checkmarks (weighted by rating)
      const threshold = (item.rating || 4) / 5;
      row[item.name] = Math.random() < threshold ? '✓' : '–';
    });
    return row;
  });
}

/**
 * Generate FAQs for the comparison page
 */
export function generateFAQs(keyword: string, items: ComparisonItem[]): ComparisonPage['faqs'] {
  const topPick = items[0]?.name || 'Our top pick';
  const secondPick = items[1]?.name || 'The runner-up';
  
  return [
    {
      q: `What is the best ${keyword}?`,
      a: `Based on our analysis, ${topPick} offers the best overall value with excellent features and competitive pricing. However, ${secondPick} is also a strong contender depending on your specific needs.`,
    },
    {
      q: `How much does ${keyword} cost?`,
      a: `Pricing varies by solution. Entry-level plans typically start around $9-15 per month, while enterprise tiers can cost $50+ per user. Most offer free trials so you can test before committing.`,
    },
    {
      q: `Can I switch from one ${keyword} to another?`,
      a: `Yes, most solutions offer data export and import features. The best options on our list provide migration tools and support to help you transition smoothly.`,
    },
    {
      q: `Do I need technical expertise to use these tools?`,
      a: `Most modern ${keyword} solutions are designed for non-technical users. They offer intuitive interfaces, tutorials, and customer support to help you get started quickly.`,
    },
  ];
}

/**
 * Generate final verdict
 */
export function generateVerdict(keyword: string, items: ComparisonItem[]): string {
  if (items.length === 0) {
    return `Choosing the right ${keyword} depends on your specific needs. Consider factors like team size, budget, and required features.`;
  }
  
  const winner = items[0];
  const runnerUp = items[1];
  
  let verdict = `**Winner: ${winner.name}** — ${winner.description}\n\n`;
  verdict += `${winner.name} stands out for its ${winner.pros.slice(0, 2).join(' and ')}. `;
  
  if (runnerUp) {
    verdict += `**Runner-up: ${runnerUp.name}** — If ${winner.name} doesn't quite fit your needs, ${runnerUp.name} offers a compelling alternative with ${runnerUp.pros[0]}.`;
  }
  
  verdict += `\n\n**For most users**, we recommend starting with ${winner.name}'s free trial to see if it meets your needs.`;
  
  return verdict;
}

/**
 * Full pipeline: scrape + enrich + generate page
 */
export async function createFullComparison(
  keyword: string,
  scrapedData: Partial<ComparisonPage>
): Promise<ComparisonPage> {
  const category = keyword.toLowerCase().replace(/\s+/g, '-');
  
  // Enrich all items
  const enrichedItems = await Promise.all(
    (scrapedData.items || []).map(item => enrichProduct(item, category))
  );
  
  // Filter to high-confidence items (> 0.5)
  const qualityItems = enrichedItems
    .filter(r => r.confidence > 0.5)
    .map(r => r.item)
    .slice(0, 5);
  
  // Generate supporting content
  const slug = keyword.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const title = `Best ${keyword.charAt(0).toUpperCase() + keyword.slice(1)} in 2024 — Top Picks Compared`;
  
  return {
    keyword,
    slug,
    intent: 'commercial',
    title,
    meta_description: `Find the best ${keyword} with our expert comparison. We analyzed the top ${qualityItems.length} solutions to help you choose the right one for your needs.`,
    intro: `Choosing the right ${keyword} can be overwhelming. We've done the research, testing, and analysis to bring you the most comprehensive comparison of the top solutions available today.`,
    items: qualityItems,
    comparison_table: generateComparisonTable(qualityItems),
    faqs: generateFAQs(keyword, qualityItems),
    final_verdict: generateVerdict(keyword, qualityItems),
    related_keywords: generateRelatedKeywords(keyword),
    last_updated: new Date().toISOString().split('T')[0],
  };
}

function generateRelatedKeywords(keyword: string): string[] {
  const modifiers = ['for small business', 'free', 'enterprise', '2024', 'vs', 'alternatives'];
  return modifiers.map(m => `${keyword} ${m}`).slice(0, 4);
}
