import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Affiliate Disclosure - SparkCompare',
  description: 'Our affiliate disclosure and how we earn from product recommendations.',
};

export default function DisclosurePage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">Affiliate Disclosure</h1>
        
        <div className="prose prose-lg max-w-none">
          <p className="text-gray-600 mb-6">
            SparkCompare is a participant in the Amazon Services LLC Associates Program, an affiliate 
            advertising program designed to provide a means for sites to earn advertising fees by 
            advertising and linking to Amazon.com.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">How We Make Money</h2>
          <p className="text-gray-600 mb-6">
            When you click on an affiliate link and make a purchase, we may earn a small commission. 
            This comes at no additional cost to you. These commissions help us keep the lights on 
            and continue providing free, in-depth product reviews and comparisons.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Our Promise</h2>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
            <li>We only recommend products we&apos;ve tested or would use ourselves</li>
            <li>Affiliate relationships do not influence our editorial decisions</li>
            <li>We disclose affiliate relationships transparently</li>
            <li>We never accept payment for positive reviews</li>
          </ul>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Other Affiliate Programs</h2>
          <p className="text-gray-600 mb-6">
            In addition to Amazon, we may participate in other affiliate programs including 
            ShareASale, CJ Affiliate, and direct brand partnerships. All affiliate relationships 
            are disclosed on relevant pages.
          </p>
        </div>
      </div>
    </div>
  );
}
