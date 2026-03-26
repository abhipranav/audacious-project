/**
 * Data Validation & Quality Control
 * 
 * Validates enriched data before publishing:
 * - Completeness checks
 * - Quality thresholds
 * - SEO optimization
 * - Confidence scoring
 */

import { ComparisonItem, ComparisonPage } from '../types';

interface ValidationResult {
  passed: boolean;
  score: number; // 0-100
  errors: string[];
  warnings: string[];
  suggestions: string[];
}

interface PageQualityMetrics {
  completeness: number;
  uniqueness: number;
  seoScore: number;
  readability: number;
  overall: number;
}

/**
 * Validate a complete comparison page
 */
export function validatePage(page: ComparisonPage): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const suggestions: string[] = [];

  // 1. Completeness Check
  if (!page.keyword || page.keyword.length < 3) {
    errors.push('Keyword is missing or too short');
  }

  if (!page.title || page.title.length < 20) {
    errors.push('Title is missing or too short (< 20 chars)');
  }

  if (!page.meta_description || page.meta_description.length < 50) {
    errors.push('Meta description is missing or too short (< 50 chars)');
  }

  if (!page.intro || page.intro.length < 100) {
    warnings.push('Intro is short (< 100 chars) - consider expanding');
  }

  if (!page.items || page.items.length < 2) {
    errors.push('Need at least 2 products to compare');
  }

  if (!page.comparison_table || page.comparison_table.length === 0) {
    warnings.push('Comparison table is empty');
  }

  if (!page.faqs || page.faqs.length < 2) {
    warnings.push('FAQ section has fewer than 2 questions');
  }

  if (!page.final_verdict || page.final_verdict.length < 200) {
    warnings.push('Final verdict is short - may lack depth');
  }

  // 2. SEO Optimization Check
  if (!page.title.toLowerCase().includes(page.keyword.toLowerCase())) {
    warnings.push('Title does not contain the keyword');
  }

  if (!page.meta_description.toLowerCase().includes(page.keyword.toLowerCase())) {
    warnings.push('Meta description does not contain the keyword');
  }

  if (!page.intro.toLowerCase().includes(page.keyword.toLowerCase())) {
    warnings.push('Intro does not contain the keyword');
  }

  // 3. Content Quality Check
  const wordCount = page.intro.split(' ').length + 
    page.items.reduce((acc, item) => acc + item.description.split(' ').length, 0) +
    page.final_verdict.split(' ').length;

  if (wordCount < 500) {
    warnings.push(`Total word count (${wordCount}) is low - aim for 800+ for SEO`);
  }

  // 4. Uniqueness Check (basic)
  const descriptions = page.items.map(i => i.description);
  const uniqueDescriptions = new Set(descriptions);
  if (uniqueDescriptions.size !== descriptions.length) {
    errors.push('Duplicate product descriptions detected');
  }

  // 5. Product Validation
  page.items.forEach((item, index) => {
    const itemValidation = validateItem(item, index + 1);
    errors.push(...itemValidation.errors.map(e => `Item ${index + 1}: ${e}`));
    warnings.push(...itemValidation.warnings.map(w => `Item ${index + 1}: ${w}`));
  });

  // Calculate score
  const score = calculateQualityScore(page, errors, warnings);

  return {
    passed: errors.length === 0 && score >= 70,
    score,
    errors,
    warnings,
    suggestions,
  };
}

/**
 * Validate a single product item
 */
function validateItem(item: ComparisonItem, position: number): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!item.name || item.name.length < 2) {
    errors.push('Product name is missing');
  }

  if (!item.description || item.description.length < 50) {
    errors.push('Description is too short (< 50 chars)');
  }

  if (!item.pricing || item.pricing === 'Contact for pricing') {
    warnings.push('Pricing is not specific - try to find actual pricing');
  }

  if (!item.pros || item.pros.length < 2) {
    warnings.push('Has fewer than 2 pros listed');
  }

  if (!item.cons || item.cons.length < 1) {
    warnings.push('No cons listed - balanced reviews perform better');
  }

  if (!item.best_for || item.best_for.length < 10) {
    warnings.push('"Best for" field is vague');
  }

  if (!item.rating || item.rating < 3.0) {
    warnings.push('Rating missing or unusually low');
  }

  return { errors, warnings };
}

/**
 * Calculate overall quality score
 */
function calculateQualityScore(page: ComparisonPage, errors: string[], warnings: string[]): number {
  let score = 100;

  // Errors are severe
  score -= errors.length * 15;

  // Warnings are moderate
  score -= warnings.length * 5;

  // Bonus for comprehensiveness
  if (page.items.length >= 3) score += 5;
  if (page.faqs.length >= 4) score += 5;
  if (page.comparison_table.length >= 6) score += 5;

  // Cap at 0-100
  return Math.max(0, Math.min(100, score));
}

/**
 * Calculate detailed quality metrics
 */
export function calculateDetailedMetrics(page: ComparisonPage): PageQualityMetrics {
  const completeness = calculateCompleteness(page);
  const uniqueness = calculateUniqueness(page);
  const seoScore = calculateSEOPageScore(page);
  const readability = calculateReadability(page);

  return {
    completeness,
    uniqueness,
    seoScore,
    readability,
    overall: Math.round((completeness + uniqueness + seoScore + readability) / 4),
  };
}

function calculateCompleteness(page: ComparisonPage): number {
  const required = [
    page.keyword,
    page.title,
    page.meta_description,
    page.intro,
    page.items.length >= 2,
    page.comparison_table.length > 0,
    page.faqs.length >= 2,
    page.final_verdict,
  ];

  const present = required.filter(Boolean).length;
  return Math.round((present / required.length) * 100);
}

function calculateUniqueness(page: ComparisonPage): number {
  // Check for duplicate content across items
  const descriptions = page.items.map(i => i.description.toLowerCase());
  const pros = page.items.flatMap(i => i.pros.map(p => p.toLowerCase()));
  
  const allContent = [...descriptions, ...pros];
  const unique = new Set(allContent).size;
  
  return Math.round((unique / allContent.length) * 100);
}

function calculateSEOPageScore(page: ComparisonPage): number {
  let score = 0;
  const keyword = page.keyword.toLowerCase();

  // Keyword in title (15 pts)
  if (page.title.toLowerCase().includes(keyword)) score += 15;

  // Keyword in meta description (15 pts)
  if (page.meta_description.toLowerCase().includes(keyword)) score += 15;

  // Keyword in intro (10 pts)
  if (page.intro.toLowerCase().includes(keyword)) score += 10;

  // Keyword density in final verdict (10 pts)
  const verdictWords = page.final_verdict.toLowerCase().split(' ');
  const keywordCount = verdictWords.filter(w => w.includes(keyword.replace(/s$/, ''))).length;
  if (keywordCount > 0) score += 10;

  // Title length (optimal: 50-60 chars) (10 pts)
  if (page.title.length >= 40 && page.title.length <= 70) score += 10;

  // Meta description length (optimal: 150-160 chars) (10 pts)
  if (page.meta_description.length >= 120 && page.meta_description.length <= 180) score += 10;

  // Has related keywords (10 pts)
  if (page.related_keywords.length >= 3) score += 10;

  // Schema markup present (10 pts)
  if (page.schema_markup) score += 10;

  // Recent update (10 pts)
  const lastUpdate = new Date(page.last_updated);
  const daysSinceUpdate = (Date.now() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24);
  if (daysSinceUpdate < 30) score += 10;

  return score;
}

function calculateReadability(page: ComparisonPage): number {
  // Simple readability check: average sentence length
  const allText = `${page.intro} ${page.final_verdict} ${page.items.map(i => i.description).join(' ')}`;
  const sentences = allText.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = allText.split(/\s+/).filter(w => w.length > 0);
  
  if (sentences.length === 0) return 50;
  
  const avgWordsPerSentence = words.length / sentences.length;
  
  // Optimal: 15-20 words per sentence
  if (avgWordsPerSentence <= 15) return 90;
  if (avgWordsPerSentence <= 20) return 80;
  if (avgWordsPerSentence <= 25) return 70;
  return 60;
}

/**
 * Human review queue logic
 */
export function shouldRequireHumanReview(
  page: ComparisonPage,
  validation: ValidationResult
): boolean {
  // Auto-publish criteria:
  // - Score >= 85
  // - No errors
  // - At most 2 warnings
  // - All items have real pricing (not "Contact for pricing")
  // - At least 4 FAQs

  if (validation.score < 85) return true;
  if (validation.errors.length > 0) return true;
  if (validation.warnings.length > 2) return true;
  
  const hasVaguePricing = page.items.some(i => i.pricing === 'Contact for pricing');
  if (hasVaguePricing) return true;

  if (page.faqs.length < 4) return true;

  return false;
}

/**
 * Generate improvement suggestions
 */
export function generateSuggestions(page: ComparisonPage, metrics: PageQualityMetrics): string[] {
  const suggestions: string[] = [];

  if (metrics.completeness < 100) {
    suggestions.push('Add missing sections to reach 100% completeness');
  }

  if (metrics.seoScore < 80) {
    suggestions.push('Improve SEO by adding keyword to title/meta/intro');
  }

  if (page.items.length < 3) {
    suggestions.push('Add more products to comparison (aim for 3-5)');
  }

  if (page.faqs.length < 4) {
    suggestions.push('Add more FAQs to improve SEO and user value');
  }

  const wordCount = page.intro.split(' ').length + page.final_verdict.split(' ').length;
  if (wordCount < 500) {
    suggestions.push('Expand intro and verdict for better SEO (aim for 800+ words total)');
  }

  return suggestions;
}
