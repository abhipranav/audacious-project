import { FAQ } from '../types';

interface FAQSectionProps {
  faqs: FAQ[];
  keyword: string;
}

export function FAQSection({ faqs, keyword }: FAQSectionProps) {
  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Frequently Asked Questions about {keyword}
      </h2>
      <div className="space-y-4">
        {faqs.map((faq, idx) => (
          <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-6 py-4">
              <h3 className="font-semibold text-gray-900">{faq.q}</h3>
            </div>
            <div className="px-6 py-4">
              <p className="text-gray-600">{faq.a}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
