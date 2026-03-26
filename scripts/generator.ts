import { ComparisonPage, ComparisonItem, FAQ, KeywordInput } from '../types';

const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

const generateTitle = (keyword: string, intent: string): string => {
  const templates: Record<string, string[]> = {
    commercial: [
      `Best ${keyword} in 2024: Top Picks Compared`,
      `${keyword}: Complete Buyer's Guide`,
      `Top 10 ${keyword} Ranked & Reviewed`,
    ],
    comparison: [
      `${keyword} vs Competitors: Which is Better?`,
      `Complete ${keyword} Comparison Guide`,
      `${keyword}: Side-by-Side Analysis`,
    ],
    transactional: [
      `Best ${keyword} Deals & Pricing`,
      `${keyword}: Best Prices & Reviews`,
      `Buy ${keyword}: Expert Recommendations`,
    ],
    informational: [
      `What is ${keyword}? Complete Guide`,
      `${keyword} Explained: Everything You Need to Know`,
      `Understanding ${keyword}: A Deep Dive`,
    ],
  };

  const options = templates[intent] || templates.commercial;
  return options[Math.floor(Math.random() * options.length)];
};

const generateMetaDescription = (keyword: string, intent: string): string => {
  return `Discover the best ${keyword} with our expert comparisons, reviews, and pricing analysis. Find the perfect solution for your needs in 2024.`;
};

const generateIntro = (keyword: string, intent: string): string => {
  const intros: Record<string, string[]> = {
    commercial: [
      `Finding the right ${keyword} can be overwhelming with so many options available. We've researched and compared the top solutions to help you make an informed decision.`,
      `Choosing the best ${keyword} is crucial for your success. Our comprehensive guide breaks down the top contenders based on features, pricing, and user reviews.`,
    ],
    comparison: [
      `When comparing ${keyword} options, it's essential to understand the key differences. Our side-by-side analysis reveals what sets each solution apart.`,
      `Not all ${keyword} solutions are created equal. We've analyzed the leading options to help you find the perfect match for your specific needs.`,
    ],
    transactional: [
      `Ready to purchase ${keyword}? Before you buy, compare prices, features, and deals to ensure you're getting the best value for your investment.`,
      `Get the best deal on ${keyword} with our price comparison and expert recommendations. We help you find where to buy at the lowest price.`,
    ],
    informational: [
      `${keyword} has become increasingly important in today's market. Learn what it is, how it works, and whether it's right for you.`,
      `Understanding ${keyword} is the first step to making informed decisions. This guide covers everything from basics to advanced considerations.`,
    ],
  };

  const options = intros[intent] || intros.commercial;
  return options[Math.floor(Math.random() * options.length)];
};

const generateSampleItems = (keyword: string): ComparisonItem[] => {
  const items: ComparisonItem[] = [
    {
      name: 'Premium Option',
      description: `The top-tier ${keyword} solution with advanced features and excellent support.`,
      pricing: 'From $99/month',
      pros: ['Advanced features', '24/7 support', 'Enterprise-grade security', 'Easy integration'],
      cons: ['Higher price point', 'Steeper learning curve', 'Overkill for small users'],
      best_for: 'Large teams and enterprises requiring full feature set',
      affiliate_link: '#affiliate-link-1',
      rating: 4.8,
    },
    {
      name: 'Best Value',
      description: `Perfect balance of features and affordability for most ${keyword} users.`,
      pricing: 'From $49/month',
      pros: ['Great value', 'Intuitive interface', 'Good feature set', 'Fast setup'],
      cons: ['Limited advanced features', 'No phone support', 'API restrictions'],
      best_for: 'Small to medium businesses and growing teams',
      affiliate_link: '#affiliate-link-2',
      rating: 4.6,
    },
    {
      name: 'Budget Pick',
      description: `Affordable ${keyword} option that covers the essentials without breaking the bank.`,
      pricing: 'From $19/month or free tier',
      pros: ['Very affordable', 'Free tier available', 'Easy to start', 'Core features included'],
      cons: ['Limited features', 'Basic support only', 'Fewer integrations', 'Usage caps'],
      best_for: 'Startups, freelancers, and budget-conscious users',
      affiliate_link: '#affiliate-link-3',
      rating: 4.2,
    },
  ];
  return items;
};

const generateComparisonTable = (keyword: string, items: ComparisonItem[]): any[] => {
  const features = [
    'Price',
    'Free Trial',
    'Support',
    'API Access',
    'Integrations',
    'Mobile App',
    'Team Collaboration',
    'Custom Branding',
  ];

  return features.map((feature, idx) => {
    const row: any = { feature };
    items.forEach((item, itemIdx) => {
      const key = `option${itemIdx + 1}`;
      switch (feature) {
        case 'Price':
          row[key] = item.pricing;
          break;
        case 'Free Trial':
          row[key] = itemIdx === 2 ? 'Yes (forever)' : 'Yes (14 days)';
          break;
        case 'Support':
          row[key] = itemIdx === 0 ? '24/7 Priority' : itemIdx === 1 ? 'Email + Chat' : 'Email only';
          break;
        case 'API Access':
          row[key] = itemIdx === 0 || itemIdx === 1;
          break;
        case 'Integrations':
          row[key] = itemIdx === 0 ? '100+' : itemIdx === 1 ? '50+' : '10+';
          break;
        case 'Mobile App':
          row[key] = itemIdx !== 2;
          break;
        case 'Team Collaboration':
          row[key] = itemIdx !== 2;
          break;
        case 'Custom Branding':
          row[key] = itemIdx === 0;
          break;
        default:
          row[key] = 'Yes';
      }
    });
    return row;
  });
};

const generateFAQs = (keyword: string): FAQ[] => {
  return [
    {
      q: `What is the best ${keyword} for beginners?`,
      a: `For beginners, we recommend the Budget Pick option. It offers a free tier, simple setup, and covers all the essential features without overwhelming complexity.`,
    },
    {
      q: `How much does ${keyword} typically cost?`,
      a: `${keyword} pricing varies widely depending on features and scale. Entry-level options start around $19/month, mid-tier solutions range from $49-99/month, and enterprise plans can cost $200+/month.`,
    },
    {
      q: `Can I switch ${keyword} providers later?`,
      a: `Yes, most ${keyword} solutions offer data export features. However, migrating can be time-consuming, so it's worth investing time in choosing the right option upfront.`,
    },
    {
      q: `Do I need technical skills to use ${keyword}?`,
      a: `Most modern ${keyword} solutions are designed for non-technical users. The Budget and Value picks typically require no coding knowledge, while the Premium option may have advanced features that benefit from technical expertise.`,
    },
    {
      q: `Is there a free ${keyword} option?`,
      a: `Yes, several providers offer free tiers with limited features. The Budget Pick mentioned in our guide offers the most generous free plan, making it ideal for testing or light usage.`,
    },
  ];
};

const generateFinalVerdict = (keyword: string, items: ComparisonItem[]): string => {
  return `After extensive testing and analysis, **${items[1].name}** emerges as our top recommendation for most users. It strikes the perfect balance between features, ease of use, and affordability.\n\nHowever, choose **${items[0].name}** if you need enterprise-grade features and have the budget for premium support. Go with **${items[2].name}** if you're just starting out or have limited requirements.\n\nAll three options offer free trials, so we recommend testing them yourself to see which fits your workflow best.`;
};

const generateRelatedKeywords = (keyword: string): string[] => {
  const baseWords = keyword.toLowerCase().split(' ');
  const related = [
    `${keyword} vs competitors`,
    `${keyword} pricing`,
    `${keyword} reviews`,
    `best ${keyword} 2024`,
    `${keyword} alternatives`,
    `cheap ${keyword}`,
    `${keyword} for small business`,
    `${keyword} enterprise`,
  ];
  return related.slice(0, 5);
};

const generateSchemaMarkup = (page: ComparisonPage): object => {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: page.title,
    description: page.meta_description,
    datePublished: page.last_updated,
    dateModified: page.last_updated,
    author: {
      '@type': 'Organization',
      name: 'Answer Engine',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Answer Engine',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://yourdomain.com/${page.slug}`,
    },
    review: page.items.map((item) => ({
      '@type': 'Review',
      reviewRating: {
        '@type': 'Rating',
        ratingValue: item.rating || 4.0,
        bestRating: 5,
      },
      name: item.name,
      reviewBody: item.description,
      author: {
        '@type': 'Organization',
        name: 'Answer Engine',
      },
    })),
  };
};

export const generatePage = (input: KeywordInput): ComparisonPage => {
  const intent = input.intent || 'commercial';
  const slug = slugify(input.keyword);
  const items = generateSampleItems(input.keyword);

  const page: ComparisonPage = {
    keyword: input.keyword,
    slug,
    intent,
    title: generateTitle(input.keyword, intent),
    meta_description: generateMetaDescription(input.keyword, intent),
    intro: generateIntro(input.keyword, intent),
    items,
    comparison_table: generateComparisonTable(input.keyword, items),
    faqs: generateFAQs(input.keyword),
    final_verdict: generateFinalVerdict(input.keyword, items),
    related_keywords: generateRelatedKeywords(input.keyword),
    last_updated: new Date().toISOString().split('T')[0],
  };

  page.schema_markup = generateSchemaMarkup(page);

  return page;
};

export const generatePages = (inputs: KeywordInput[]): ComparisonPage[] => {
  return inputs.map(generatePage);
};
