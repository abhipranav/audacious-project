import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy - SparkCompare',
  description: 'How we collect, use, and protect your information.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">Privacy Policy</h1>
        
        <div className="prose prose-lg max-w-none">
          <p className="text-gray-600 mb-6">
            Last updated: April 2026
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Information We Collect</h2>
          <p className="text-gray-600 mb-6">
            We collect minimal information to improve our service:
          </p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
            <li>Search queries (anonymous)</li>
            <li>Click data on affiliate links (for analytics)</li>
            <li>Basic usage analytics via Vercel Analytics</li>
          </ul>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">How We Use Your Information</h2>
          <p className="text-gray-600 mb-6">
            We use this information to:
          </p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
            <li>Improve our product recommendations</li>
            <li>Understand which comparisons are most helpful</li>
            <li>Track affiliate commissions (without personally identifying you)</li>
          </ul>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Third-Party Services</h2>
          <p className="text-gray-600 mb-6">
            We use the following third-party services:
          </p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
            <li>Vercel Analytics - for website performance and usage metrics</li>
            <li>Supabase - for data storage</li>
            <li>Amazon Associates - for affiliate tracking</li>
          </ul>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Your Rights</h2>
          <p className="text-gray-600 mb-6">
            You have the right to:
          </p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
            <li>Request access to any personal data we hold</li>
            <li>Request deletion of your data</li>
            <li>Opt out of analytics tracking</li>
          </ul>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Contact Us</h2>
          <p className="text-gray-600">
            For privacy-related questions, email{' '}
            <a href="mailto:privacy@sparkcompare.com" className="text-blue-600 hover:underline">
              privacy@sparkcompare.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
