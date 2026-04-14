import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us - SparkCompare',
  description: 'Learn how SparkCompare tests and reviews products to help you find the best value.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">About SparkCompare</h1>
        
        <div className="prose prose-lg max-w-none">
          <p className="text-gray-600 mb-6">
            SparkCompare was founded in 2024 with a simple mission: help people find the best products 
            within their budget. We test, compare, and review products so you don&apos;t have to waste time 
            researching or money on products that don&apos;t deliver.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">How We Test</h2>
          <p className="text-gray-600 mb-6">
            Every product we recommend goes through hands-on testing in real-world conditions. 
            We evaluate performance, durability, ease of use, and value for money. Our reviews 
            are independent—we purchase most products ourselves and never accept payment for positive reviews.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Why Trust Us</h2>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
            <li>Hands-on testing of every product we recommend</li>
            <li>No paid placements or sponsored reviews</li>
            <li>Regular updates to reflect price changes and new models</li>
            <li>Transparent affiliate disclosure</li>
          </ul>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Contact</h2>
          <p className="text-gray-600">
            Have questions or suggestions? Email us at{' '}
            <a href="mailto:hello@sparkcompare.com" className="text-blue-600 hover:underline">
              hello@sparkcompare.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
