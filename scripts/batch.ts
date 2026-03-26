#!/usr/bin/env node
/**
 * Batch Pipeline Processor
 * 
 * Process multiple keywords in parallel with rate limiting.
 * Perfect for generating your initial 100-500 pages.
 * 
 * Usage:
 *   npx tsx scripts/batch.ts --file keywords.txt [--max 50] [--parallel 3]
 */

import * as fs from 'fs';
import * as path from 'path';
import { runPipeline, PipelineOptions } from './pipeline';

interface BatchOptions {
  file: string;
  maxKeywords: number;
  parallel: number;
  outputDir: string;
  autoPublishThreshold: number;
}

interface BatchResult {
  total: number;
  processed: number;
  autoPublished: number;
  needsReview: number;
  failed: number;
  averageScore: number;
  results: {
    keyword: string;
    status: 'published' | 'review' | 'failed';
    score: number;
    filePath?: string;
    error?: string;
  }[];
}

async function processBatch(options: BatchOptions): Promise<BatchResult> {
  // Read keywords
  const keywords = fs.readFileSync(options.file, 'utf8')
    .split('\n')
    .map(k => k.trim())
    .filter(k => k.length > 0)
    .slice(0, options.maxKeywords);

  console.log(`\n🚀 Batch processing ${keywords.length} keywords`);
  console.log(`Parallel: ${options.parallel} | Output: ${options.outputDir}`);
  console.log('=' .repeat(60));

  const result: BatchResult = {
    total: keywords.length,
    processed: 0,
    autoPublished: 0,
    needsReview: 0,
    failed: 0,
    averageScore: 0,
    results: [],
  };

  // Process in parallel batches
  for (let i = 0; i < keywords.length; i += options.parallel) {
    const batch = keywords.slice(i, i + options.parallel);
    const batchNum = Math.floor(i / options.parallel) + 1;
    const totalBatches = Math.ceil(keywords.length / options.parallel);
    
    console.log(`\n📦 Batch ${batchNum}/${totalBatches}: ${batch.join(', ')}`);
    
    const batchPromises = batch.map(async (keyword) => {
      try {
        const pipelineOptions: PipelineOptions = {
          keyword,
          dryRun: false,
          skipScrape: false,
          outputDir: options.outputDir,
          minQualityScore: options.autoPublishThreshold,
          autoPublish: true, // Will still require review if under threshold
        };

        const pipelineResult = await runPipeline(pipelineOptions);
        
        if (!pipelineResult.success) {
          result.failed++;
          return {
            keyword,
            status: 'failed' as const,
            score: 0,
            error: pipelineResult.error,
          };
        }

        const requiresReview = pipelineResult.validation?.requiresReview ?? true;
        const score = pipelineResult.validation?.score ?? 0;

        if (requiresReview) {
          result.needsReview++;
        } else {
          result.autoPublished++;
        }

        return {
          keyword,
          status: requiresReview ? 'review' as const : 'published' as const,
          score,
          filePath: pipelineResult.filePath,
        };
        
      } catch (error) {
        result.failed++;
        return {
          keyword,
          status: 'failed' as const,
          score: 0,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    });

    const batchResults = await Promise.all(batchPromises);
    result.results.push(...batchResults);
    result.processed += batch.length;
    
    // Progress update
    const progress = Math.round((result.processed / keywords.length) * 100);
    console.log(`  Progress: ${progress}% | Published: ${result.autoPublished} | Review: ${result.needsReview} | Failed: ${result.failed}`);

    // Rate limiting between batches
    if (i + options.parallel < keywords.length) {
      console.log('  ⏱️  Waiting 3s before next batch...');
      await new Promise(r => setTimeout(r, 3000));
    }
  }

  // Calculate average score
  const successfulResults = result.results.filter(r => r.score > 0);
  if (successfulResults.length > 0) {
    result.averageScore = Math.round(
      successfulResults.reduce((acc, r) => acc + r.score, 0) / successfulResults.length
    );
  }

  return result;
}

function generateReport(result: BatchResult): string {
  const lines: string[] = [];
  
  lines.push('# Batch Processing Report');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push('');
  lines.push('## Summary');
  lines.push(`- Total keywords: ${result.total}`);
  lines.push(`- Processed: ${result.processed}`);
  lines.push(`- Auto-published: ${result.autoPublished} (${Math.round((result.autoPublished / result.total) * 100)}%)`);
  lines.push(`- Needs review: ${result.needsReview} (${Math.round((result.needsReview / result.total) * 100)}%)`);
  lines.push(`- Failed: ${result.failed} (${Math.round((result.failed / result.total) * 100)}%)`);
  lines.push(`- Average quality score: ${result.averageScore}/100`);
  lines.push('');
  
  lines.push('## Results by Status');
  lines.push('');
  lines.push('### Published (Ready to Deploy)');
  result.results
    .filter(r => r.status === 'published')
    .forEach(r => lines.push(`- ✓ **${r.keyword}** — Score: ${r.score}`));
  lines.push('');
  
  lines.push('### Needs Human Review');
  result.results
    .filter(r => r.status === 'review')
    .forEach(r => lines.push(`- 👀 **${r.keyword}** — Score: ${r.score} — ${r.filePath}`));
  lines.push('');
  
  if (result.failed > 0) {
    lines.push('### Failed');
    result.results
      .filter(r => r.status === 'failed')
      .forEach(r => lines.push(`- ✗ **${r.keyword}** — ${r.error}`));
    lines.push('');
  }
  
  lines.push('## Next Steps');
  lines.push('');
  if (result.needsReview > 0) {
    lines.push('1. Review the "Needs Human Review" pages:');
    lines.push('   - Check each file in the review/ folder');
    lines.push('   - Edit if needed, then move to data/ folder');
  }
  if (result.autoPublished > 0) {
    lines.push(`2. Build and deploy: npm run build`);
  }
  if (result.failed > 0) {
    lines.push(`3. Retry failed keywords manually to debug`);
  }
  lines.push('');
  
  return lines.join('\n');
}

// CLI
function parseArgs(): BatchOptions {
  const args = process.argv.slice(2);
  
  const fileIndex = args.findIndex(a => a === '--file' || a === '-f');
  const file = fileIndex >= 0 ? args[fileIndex + 1] : '';
  
  if (!file || !fs.existsSync(file)) {
    console.error('Usage: npx tsx scripts/batch.ts --file keywords.txt [--max 50] [--parallel 3]');
    console.error('');
    console.error('Options:');
    console.error('  --file, -f       Path to keywords file (one per line)');
    console.error('  --max, -m        Max keywords to process (default: 100)');
    console.error('  --parallel, -p   Parallel jobs (default: 3)');
    console.error('  --threshold, -t  Auto-publish score threshold (default: 80)');
    process.exit(1);
  }

  const maxIndex = args.findIndex(a => a === '--max' || a === '-m');
  const parallelIndex = args.findIndex(a => a === '--parallel' || a === '-p');
  const thresholdIndex = args.findIndex(a => a === '--threshold' || a === '-t');

  return {
    file,
    maxKeywords: maxIndex >= 0 ? parseInt(args[maxIndex + 1]) : 100,
    parallel: parallelIndex >= 0 ? parseInt(args[parallelIndex + 1]) : 3,
    outputDir: path.join(process.cwd(), 'data'),
    autoPublishThreshold: thresholdIndex >= 0 ? parseInt(args[thresholdIndex + 1]) : 80,
  };
}

// Main
async function main() {
  const options = parseArgs();
  
  const startTime = Date.now();
  const result = await processBatch(options);
  const duration = Math.round((Date.now() - startTime) / 1000);
  
  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('✨ Batch processing complete!');
  console.log(`Duration: ${duration}s | Avg: ${Math.round(duration / result.processed)}s per keyword`);
  console.log(`Published: ${result.autoPublished} | Review: ${result.needsReview} | Failed: ${result.failed}`);
  console.log(`Average score: ${result.averageScore}/100`);

  // Write report
  const report = generateReport(result);
  const reportPath = path.join(process.cwd(), 'BATCH_REPORT.md');
  fs.writeFileSync(reportPath, report);
  console.log(`\n📄 Report saved: ${reportPath}`);
}

main().catch(console.error);
