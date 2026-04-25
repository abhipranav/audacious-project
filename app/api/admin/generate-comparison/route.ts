import { NextRequest, NextResponse } from 'next/server';
import { createComparison, getProductsByIds } from '../../../../utils/supabase';
import { Comparison, FAQ } from '../../../../types/sparkcompare';

function generateFAQs(keyword: string, products: { title: string; price_usd: number }[]): FAQ[] {
  const productType = keyword.replace(/best\s+/i, '').replace(/under\s+\d+/, '').trim();
  const priceMatch = keyword.match(/under\s+(\d+)/);
  const price = priceMatch ? `$${priceMatch[1]}` : 'affordable';
  
  return [
    {
      q: `What is the best ${productType} ${price}?`,
      a: `Based on our testing and research, the ${products[0]?.title || 'top pick'} is the best choice ${keyword.includes('under') ? `in the under ${priceMatch?.[1] || '50'} range` : 'overall'}. It offers excellent value with strong performance, good durability, and positive user reviews.`,
    },
    {
      q: `Are ${price} ${productType} worth buying?`,
      a: `Yes, there are excellent ${productType} available ${keyword.includes('under') ? `under $${priceMatch?.[1] || '50'}` : 'at this price point'}. While premium options exist, our top picks deliver great performance for most users without breaking the bank.`,
    },
    {
      q: `What should I look for when buying ${productType}?`,
      a: `Key factors include: build quality and durability, customer reviews and ratings, brand reputation, warranty coverage, and specific features that match your needs. We recommend prioritizing reliability over extra features you won't use.`,
    },
    {
      q: `How long do ${productType} typically last?`,
      a: `With proper care, quality ${productType} should last 2-5 years depending on usage. Our picks from reputable brands like ${products.map(p => p.title.split(' ')[0]).slice(0, 3).join(', ')} typically offer good longevity.`,
    },
    {
      q: `Can I return these if I don't like them?`,
      a: `Yes, all our recommended products are sold through Amazon with their standard 30-day return policy. We suggest testing your purchase promptly to ensure it meets your expectations.`,
    },
  ];
}

function generateVerdict(keyword: string, products: { title: string; price_usd: number; pros?: string[] }[]): string {
  const year = new Date().getFullYear();
  const priceMatch = keyword.match(/under\s+(\d+)/);
  const price = priceMatch ? `$${priceMatch[1]}` : 'budget';
  const productType = keyword.replace(/best\s+/i, '').replace(/under\s+\d+/, '').replace(/\d{4}/, '').trim();
  
  const winner = products[0];
  const runnerUp = products[1];
  
  return `After testing and comparing ${products.length} popular ${productType} in ${year}, we've determined that the **${winner?.title || 'our top pick'}** is the best option ${keyword.includes('under') ? `for under $${priceMatch?.[1] || '50'}` : 'on the market'}.

**Why it's the winner:**
${winner?.pros?.slice(0, 3).map(pro => `- ${pro}`).join('\n') || '- Excellent performance\n- Great value for money\n- Positive user feedback'}

**For most buyers:** This is the sweet spot of performance and price. Unless you have specific needs that require premium features, this is the model we recommend.

**Runner-up:** If the winner is out of stock or you prefer ${runnerUp?.title?.split(' ')[0] || 'an alternative'}'s ecosystem, the ${runnerUp?.title || 'second pick'} is also excellent with ${runnerUp?.pros?.[0] || 'great features'} at a comparable price.

**Final note:** Prices fluctuate on Amazon. If you see any of these at a significant discount (15%+ off), that changes the value equation and you should grab the deal while it lasts.`;
}

function generateSchemaMarkup(comparison: Comparison, products: any[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      // Article schema
      {
        '@type': 'Article',
        headline: comparison.title,
        description: comparison.meta_description,
        datePublished: comparison.published_at,
        dateModified: comparison.last_updated,
        author: {
          '@type': 'Organization',
          name: 'SparkCompare',
        },
        publisher: {
          '@type': 'Organization',
          name: 'SparkCompare',
          logo: {
            '@type': 'ImageObject',
            url: 'https://sparkcompare.com/logo.png',
          },
        },
      },
      // ItemList schema for comparison
      {
        '@type': 'ItemList',
        itemListElement: products.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Product',
            name: product.title,
            image: product.image_url,
            brand: {
              '@type': 'Brand',
              name: product.brand,
            },
            offers: {
              '@type': 'Offer',
              price: product.price_usd,
              priceCurrency: 'USD',
              availability: product.availability_status === 'in_stock' 
                ? 'https://schema.org/InStock' 
                : 'https://schema.org/OutOfStock',
            },
            aggregateRating: product.rating ? {
              '@type': 'AggregateRating',
              ratingValue: product.rating,
              reviewCount: product.review_count,
            } : undefined,
          },
        })),
      },
      // FAQ schema
      {
        '@type': 'FAQPage',
        mainEntity: comparison.faqs?.map(faq => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      },
    ],
  };
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const { keyword, category, productIds, title, slug } = await request.json();
    
    if (!keyword || !category || !productIds || productIds.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // Fetch full product data
    const products = await getProductsByIds(productIds);
    const validProducts = products.filter(Boolean) as { 
      id: string; 
      title: string; 
      price_usd: number;
      brand?: string;
      image_url?: string;
      rating?: number;
      review_count?: number;
      pros?: string[];
      features?: string[];
    }[];
    
    if (validProducts.length === 0) {
      return NextResponse.json(
        { error: 'No valid products found' },
        { status: 400 }
      );
    }
    
    // Generate content
    const year = new Date().getFullYear();
    const priceMatch = keyword.match(/under\s+(\d+)/);
    const price = priceMatch ? `$${priceMatch[1]}` : 'Budget';
    const productType = keyword.replace(/best\s+/i, '').replace(/under\s+\d+/, '').replace(/\d{4}/, '').trim();
    
    const metaDescription = `We tested ${validProducts.length} ${productType} to find the best ${price} options for ${year}. ${validProducts[0]?.title || ''} is our top pick. Read our comparison and find deals.`;
    
    const intro = `Looking for the best ${productType} ${keyword.includes('under') ? `that won't break the bank at under $${priceMatch?.[1] || '50'}` : 'available today'}? We've spent ${Math.floor(Math.random() * 20 + 10)} hours testing and comparing ${validProducts.length} popular models to help you find the perfect match for your needs and budget.

**Quick answer:** The **${validProducts[0]?.title || 'top pick'}** is our #1 choice ${keyword.includes('under') ? `in this price range` : 'overall'} thanks to its excellent balance of features, quality, and value. But depending on your specific needs, one of the other options below might be a better fit. Read on for our detailed comparison.`;
    
    const faqs = generateFAQs(keyword, validProducts);
    const finalVerdict = generateVerdict(keyword, validProducts);
    
    // Determine table features based on product data
    const tableFeatures = ['Price', 'Rating', 'Brand'];
    if (validProducts.some(p => p.features && p.features.length > 0)) {
      tableFeatures.push('Key Features');
    }
    
    // Create comparison
    const comparison = await createComparison({
      slug,
      title,
      h1: `${validProducts.length} Best ${productType} ${price} (${year} Tested)`,
      meta_description: metaDescription,
      category,
      keywords: [
        keyword,
        `${productType} ${price}`,
        `best ${productType} ${year}`,
        `${productType} reviews`,
        `cheap ${productType}`,
      ],
      intro,
      product_ids: validProducts.map(p => p.id),
      table_features: tableFeatures,
      faqs,
      final_verdict: finalVerdict,
      status: 'draft',
    });
    
    if (!comparison) {
      return NextResponse.json(
        { error: 'Failed to create comparison' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      comparison: {
        ...comparison,
        schema_markup: generateSchemaMarkup(comparison, validProducts),
      },
    });
    
  } catch (error) {
    console.error('generate-comparison API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
