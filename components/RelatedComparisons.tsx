import { getComparisonsByCategory, getLatestComparisons } from '../utils/supabase';
import { Comparison } from '../types/sparkcompare';

interface RelatedComparisonsProps {
  currentId: string;
  category: string;
}

export async function RelatedComparisons({ currentId, category }: RelatedComparisonsProps) {
  // Get related comparisons by category
  let related = await getComparisonsByCategory(category, 4);
  
  // Filter out current and limit to 3
  related = related
    .filter(comp => comp.id !== currentId)
    .slice(0, 3);
  
  // If not enough, get latest
  if (related.length < 3) {
    const latest = await getLatestComparisons(6);
    const additional = latest
      .filter(comp => comp.id !== currentId && !related.find(r => r.id === comp.id))
      .slice(0, 3 - related.length);
    related = [...related, ...additional];
  }
  
  if (related.length === 0) {
    return null;
  }

  return (
    <section className="mb-16">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Related Comparisons
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {related.map((comp) => (
          <a
            key={comp.id}
            href={`/compare/${comp.slug}`}
            className="block border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow bg-white"
          >
            <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
              {comp.h1}
            </h3>
            <p className="text-sm text-gray-600 line-clamp-2 mb-3">
              {comp.meta_description}
            </p>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{comp.category}</span>
              <span>{new Date(comp.published_at || comp.created_at).toLocaleDateString()}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
