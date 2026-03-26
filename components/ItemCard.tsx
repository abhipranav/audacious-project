import { ComparisonItem } from '../types';

interface ItemCardProps {
  item: ComparisonItem;
  rank: number;
}

export function ItemCard({ item, rank }: ItemCardProps) {
  return (
    <div className="border border-gray-200 rounded-lg p-6 bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
          {rank}
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900">{item.name}</h3>
          {item.rating && (
            <div className="flex items-center gap-1">
              <span className="text-yellow-500">{'★'.repeat(Math.floor(item.rating))}</span>
              <span className="text-gray-500 text-sm">({item.rating}/5)</span>
            </div>
          )}
        </div>
      </div>

      <p className="text-gray-600 mb-4">{item.description}</p>

      <div className="mb-4">
        <span className="text-lg font-semibold text-green-600">{item.pricing}</span>
      </div>

      <div className="mb-4">
        <h4 className="font-medium text-gray-900 mb-2">Best for:</h4>
        <p className="text-sm text-gray-600">{item.best_for}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <h4 className="font-medium text-green-700 mb-2 text-sm">Pros</h4>
          <ul className="space-y-1">
            {item.pros.map((pro, idx) => (
              <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                <span className="text-green-500 mt-0.5">+</span>
                {pro}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-red-700 mb-2 text-sm">Cons</h4>
          <ul className="space-y-1">
            {item.cons.map((con, idx) => (
              <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                <span className="text-red-500 mt-0.5">−</span>
                {con}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {item.affiliate_link && (
        <a
          href={item.affiliate_link}
          className="block w-full text-center bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Visit Site →
        </a>
      )}
    </div>
  );
}
