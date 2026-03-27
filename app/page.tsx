import { getAllPages } from '../utils/data';
import { HomeClient } from './HomeClient';

export const metadata = {
  title: 'Answer Engine - Expert Software Comparisons & Reviews',
  description: 'Cut through the noise. We compare software tools side-by-side with real data, honest pros/cons, and pricing that actually matters.',
  keywords: 'software comparison, CRM, project management, email marketing, accounting, cloud storage',
  openGraph: {
    title: 'Answer Engine - Expert Software Comparisons',
    description: 'Compare software tools side-by-side with real data and honest reviews.',
    type: 'website',
    url: 'https://answer-engine.vercel.app',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Answer Engine - Software Comparisons',
    description: 'Compare software tools side-by-side with real data.',
  },
  alternates: {
    canonical: 'https://answer-engine.vercel.app',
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

export default function Home() {
  const pages = getAllPages();
  return <HomeClient pages={pages} />;
}
