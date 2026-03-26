export interface ComparisonItem {
  name: string;
  description: string;
  pricing: string;
  pros: string[];
  cons: string[];
  best_for: string;
  affiliate_link?: string;
  rating?: number;
  logo_url?: string;
}

export interface FAQ {
  q: string;
  a: string;
}

export interface ComparisonPage {
  keyword: string;
  slug: string;
  intent: 'commercial' | 'comparison' | 'transactional' | 'informational';
  title: string;
  meta_description: string;
  intro: string;
  items: ComparisonItem[];
  comparison_table: {
    feature: string;
    [key: string]: string | boolean;
  }[];
  faqs: FAQ[];
  final_verdict: string;
  related_keywords: string[];
  last_updated: string;
  schema_markup?: object;
}

export interface KeywordInput {
  keyword: string;
  intent?: ComparisonPage['intent'];
  category?: string;
}
