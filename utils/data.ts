import { ComparisonPage } from '../types';
import * as fs from 'fs';
import * as path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

export const getAllPages = (): ComparisonPage[] => {
  if (!fs.existsSync(DATA_DIR)) {
    return [];
  }

  const files = fs.readdirSync(DATA_DIR);
  const pages: ComparisonPage[] = [];

  for (const file of files) {
    if (file.endsWith('.json')) {
      const filePath = path.join(DATA_DIR, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      pages.push(JSON.parse(content));
    }
  }

  return pages;
};

export const getPageBySlug = (slug: string): ComparisonPage | null => {
  const filePath = path.join(DATA_DIR, `${slug}.json`);
  
  if (!fs.existsSync(filePath)) {
    return null;
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content);
};

export const getAllSlugs = (): string[] => {
  if (!fs.existsSync(DATA_DIR)) {
    return [];
  }

  return fs
    .readdirSync(DATA_DIR)
    .filter((file) => file.endsWith('.json'))
    .map((file) => file.replace('.json', ''));
};

export const findRelatedPages = (currentPage: ComparisonPage, allPages: ComparisonPage[], limit: number = 4): ComparisonPage[] => {
  const currentWords = currentPage.keyword.toLowerCase().split(' ');
  
  const scored = allPages
    .filter((page) => page.slug !== currentPage.slug)
    .map((page) => {
      const pageWords = page.keyword.toLowerCase().split(' ');
      const commonWords = currentWords.filter((word) => 
        pageWords.includes(word) && word.length > 2
      );
      const score = commonWords.length;
      return { page, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((item) => item.page);
};
