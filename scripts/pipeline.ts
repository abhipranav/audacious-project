#!/usr/bin/env node
/**
 * Master Data Pipeline
 * 
 * Orchestrates the full flow:
 * 1. Scrape data from G2/Capterra
 * 2. Enrich with AI-generated content
 * 3. Validate quality
 * 4. Auto-publish or queue for review
 * 
 * Usage:
 *   npx tsx scripts/pipeline.ts --keyword "best crm software"
 *   npx tsx scripts/pipeline.ts --keyword "best crm software" --dry-run
 *   npx tsx scripts/pipeline.ts --keyword "best crm software" --skip-scrape (use existing data)
 */

import * as fs from 'fs';
import * as path from 'path';
import { scrapeG2, scrapeCapterra, mergeScrapeResults } from './scraper';
import { createFullComparison } from './enricher';
import { validatePage, calculateDetailedMetrics, shouldRequireHumanReview, generateSuggestions } from './validator';
import { ComparisonPage } from '../types';

export interface PipelineOptions {
  keyword: string;
  dryRun: boolean;
  skipScrape: boolean;
  outputDir: string;
  minQualityScore: number;
  autoPublish: boolean;
}

interface PipelineResult {
  success: boolean;
  page?: ComparisonPage;
  validation?: {
    score: number;
    passed: boolean;
    requiresReview: boolean;
  };
  metrics?: {
    completeness: number;
    seoScore: number;
    overall: number;
  };
  filePath?: string;
  error?: string;
}

export async function runPipeline(options: PipelineOptions): Promise<PipelineResult> {
  console.log(`\n🔍 Pipeline starting for: "${options.keyword}"`);
  console.log('=' .repeat(50));

  // Step 1: Scrape data
  let scrapedData: any = { items: [] };
  
  if (!options.skipScrape) {
    console.log('\n📡 Scraping data from multiple sources...');
    
    const [g2Result, capterraResult] = await Promise.all([
      scrapeG2(options.keyword),
      scrapeCapterra(options.keyword),
    ]);

    console.log(`  G2: ${g2Result.success ? '✓' : '✗'} ${g2Result.data?.items?.length || 0} products`);
    console.log(`  Capterra: ${capterraResult.success ? '✓' : '✗'} ${capterraResult.data?.items?.length || 0} products`);

    scrapedData = mergeScrapeResults([g2Result, capterraResult]);
    
    if (!scrapedData.items || scrapedData.items.length === 0) {
      return {
        success: false,
        error: 'No products found from any source',
      };
    }
  }

  // Step 2: Enrich with AI
  console.log('\n🤖 Enriching data with AI...');
  const page = await createFullComparison(options.keyword, scrapedData);
  console.log(`  Generated ${page.items.length} enriched products`);
  console.log(`  Created ${page.comparison_table.length} comparison points`);
  console.log(`  Generated ${page.faqs.length} FAQs`);

  // Step 3: Validate
  console.log('\n✅ Validating quality...');
  const validation = validatePage(page);
  const metrics = calculateDetailedMetrics(page);
  
  console.log(`  Score: ${validation.score}/100`);
  console.log(`  Errors: ${validation.errors.length}`);
  console.log(`  Warnings: ${validation.warnings.length}`);
  
  if (validation.errors.length > 0) {
    console.log('  ❌ Errors:');
    validation.errors.forEach(e => console.log(`    - ${e}`));
  }
  
  if (validation.warnings.length > 0) {
    console.log('  ⚠️  Warnings:');
    validation.warnings.slice(0, 3).forEach(w => console.log(`    - ${w}`));
  }

  const requiresReview = shouldRequireHumanReview(page, validation);
  
  if (requiresReview) {
    console.log('\n👀 Requires human review before publishing');
  } else {
    console.log('\n✓ Auto-publish eligible');
  }

  // Step 4: Save or publish
  if (options.dryRun) {
    console.log('\n🧪 Dry run - not saving');
    return {
      success: true,
      page,
      validation: {
        score: validation.score,
        passed: validation.passed,
        requiresReview,
      },
      metrics: {
        completeness: metrics.completeness,
        seoScore: metrics.seoScore,
        overall: metrics.overall,
      },
    };
  }

  // Determine output path
  const slug = page.slug;
  const fileName = `${slug}.json`;
  
  if (requiresReview || !options.autoPublish) {
    // Save to review queue
    const reviewDir = path.join(options.outputDir, '..', 'review');
    if (!fs.existsSync(reviewDir)) fs.mkdirSync(reviewDir, { recursive: true });
    
    const filePath = path.join(reviewDir, fileName);
    fs.writeFileSync(filePath, JSON.stringify(page, null, 2));
    console.log(`\n💾 Saved to review queue: ${filePath}`);
    
    return {
      success: true,
      page,
      validation: {
        score: validation.score,
        passed: validation.passed,
        requiresReview,
      },
      metrics: {
        completeness: metrics.completeness,
        seoScore: metrics.seoScore,
        overall: metrics.overall,
      },
      filePath,
    };
  }

  // Auto-publish
  if (!fs.existsSync(options.outputDir)) {
    fs.mkdirSync(options.outputDir, { recursive: true });
  }
  
  const filePath = path.join(options.outputDir, fileName);
  fs.writeFileSync(filePath, JSON.stringify(page, null, 2));
  console.log(`\n🚀 Published: ${filePath}`);

  return {
    success: true,
    page,
    validation: {
      score: validation.score,
      passed: validation.passed,
      requiresReview,
    },
    metrics: {
      completeness: metrics.completeness,
      seoScore: metrics.seoScore,
      overall: metrics.overall,
    },
    filePath,
  };
}

// CLI interface
function parseArgs(): PipelineOptions {
  const args = process.argv.slice(2);
  
  const keywordIndex = args.findIndex(a => a === '--keyword' || a === '-k');
  const keyword = keywordIndex >= 0 ? args[keywordIndex + 1] : '';
  
  if (!keyword) {
    console.error('Usage: npx tsx scripts/pipeline.ts --keyword "best crm software" [--dry-run] [--skip-scrape]');
    process.exit(1);
  }

  return {
    keyword,
    dryRun: args.includes('--dry-run'),
    skipScrape: args.includes('--skip-scrape'),
    outputDir: path.join(process.cwd(), 'data'),
    minQualityScore: 70,
    autoPublish: args.includes('--auto-publish'),
  };
}

// Main
async function main() {
  const options = parseArgs();
  
  const result = await runPipeline(options);
  
  if (!result.success) {
    console.error('\n❌ Pipeline failed:', result.error);
    process.exit(1);
  }

  console.log('\n' + '='.repeat(50));
  console.log('✨ Pipeline complete!');
  console.log(`Quality: ${result.metrics?.overall}/100`);
  console.log(`SEO Score: ${result.metrics?.seoScore}/100`);
  
  if (result.filePath) {
    console.log(`Output: ${result.filePath}`);
  }
  
  if (result.validation?.requiresReview) {
    console.log('\n⚠️  This page needs human review before going live');
    console.log('Run: npx tsx scripts/pipeline.ts --review');
  }
}

main().catch(console.error);
