import { generatePages, generatePage } from './generator';
import { ComparisonPage, KeywordInput } from '../types';
import * as fs from 'fs';
import * as path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Sample keywords to generate
const sampleKeywords: KeywordInput[] = [
  { keyword: 'CRM software', intent: 'commercial', category: 'business' },
  { keyword: 'project management tool', intent: 'commercial', category: 'productivity' },
  { keyword: 'email marketing service', intent: 'commercial', category: 'marketing' },
  { keyword: 'website builder', intent: 'comparison', category: 'web' },
  { keyword: 'VPN service', intent: 'comparison', category: 'security' },
  { keyword: 'cloud storage', intent: 'comparison', category: 'storage' },
  { keyword: 'video conferencing', intent: 'commercial', category: 'communication' },
  { keyword: 'accounting software', intent: 'commercial', category: 'finance' },
  { keyword: 'SEO tool', intent: 'commercial', category: 'marketing' },
  { keyword: 'social media scheduler', intent: 'commercial', category: 'marketing' },
  { keyword: 'password manager', intent: 'comparison', category: 'security' },
  { keyword: 'note taking app', intent: 'comparison', category: 'productivity' },
];

const savePage = (page: ComparisonPage): void => {
  const filePath = path.join(DATA_DIR, `${page.slug}.json`);
  fs.writeFileSync(filePath, JSON.stringify(page, null, 2));
  console.log(`Generated: ${page.slug}.json`);
};

const generateAll = (): void => {
  console.log('Generating comparison pages...\n');
  
  const pages = generatePages(sampleKeywords);
  pages.forEach(savePage);
  
  console.log(`\n✓ Generated ${pages.length} pages in ${DATA_DIR}`);
};

// Allow command line usage
const args = process.argv.slice(2);

if (args.length === 0) {
  // Generate all sample pages
  generateAll();
} else if (args[0] === '--keyword' && args[1]) {
  // Generate single page from command line
  const keyword = args[1];
  const intent = (args[3] as any) || 'commercial';
  const page = generatePage({ keyword, intent });
  savePage(page);
  console.log(`\n✓ Generated single page: ${page.slug}.json`);
} else if (args[0] === '--from-file' && args[1]) {
  // Generate from keywords file
  const filePath = args[1];
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
  }
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const keywords: KeywordInput[] = content
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map(line => ({ keyword: line, intent: 'commercial' }));
  
  const pages = generatePages(keywords);
  pages.forEach(savePage);
  console.log(`\n✓ Generated ${pages.length} pages from ${filePath}`);
} else {
  console.log(`
Usage:
  npx ts-node scripts/build.ts                    # Generate all sample pages
  npx ts-node scripts/build.ts --keyword "best CRM" --intent commercial
  npx ts-node scripts/build.ts --from-file keywords.txt
  `);
}
