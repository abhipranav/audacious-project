import { getLatestComparisons, getTrendingComparisons, getCategories } from '../utils/supabase';
import { SparkHomeClient } from './SparkHomeClient';
import { AffiliateDisclosure } from '../components/AffiliateDisclosure';

export const metadata = {
  title: 'SparkCompare - Best Products Under $X (2026 Tested)',
  description: 'We test and compare the best products under every budget. Find the best wireless earbuds, smart home devices, and kitchen gadgets with real reviews and deals.',
  keywords: 'best products 2026, product reviews, amazon deals, comparison shopping',
  openGraph: {
    title: 'SparkCompare - Best Products Under $X (2026)',
    description: 'Expert product comparisons with real testing and honest reviews. Find the best deals on Amazon.',
    type: 'website',
    url: 'https://sparkcompare.com',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SparkCompare - Product Comparisons',
    description: 'Find the best products under any budget with our expert comparisons.',
  },
  alternates: {
    canonical: 'https://sparkcompare.com',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default async function Home() {
  const [latest, trending, categories] = await Promise.all([
    getLatestComparisons(6),
    getTrendingComparisons(6),
    getCategories(),
  ]);
  
  return (
    <>
      <AffiliateDisclosure />
      <SparkHomeClient 
        latest={latest} 
        trending={trending} 
        categories={categories}
      />
    </>
  );
}
