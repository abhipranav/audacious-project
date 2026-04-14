import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getComparisonBySlug, getLatestComparisons } from '../../../utils/supabase';
import { getCachedComparison, setCachedComparison } from '../../../utils/redis';
import { ComparisonWithProducts } from '../../../types/sparkcompare';
import { ProductCard } from '../../../components/ProductCard';
import { ComparisonTable } from '../../../components/ComparisonTable';
import { FAQAccordion } from '../../../components/FAQAccordion';
import { RelatedComparisons } from '../../../components/RelatedComparisons';
import { AffiliateDisclosure } from '../../../components/AffiliateDisclosure';
import { StickyCta } from '../../../components/StickyCta';

// ISR: Revalidate every 24 hours
export const revalidate = 86400;

// Generate static params for all published comparisons
export async function generateStaticParams() {
  const comparisons = await getLatestComparisons(100);
  return comparisons.map((comp) => ({
    slug: comp.slug,
  }));
}

// Generate metadata for SEO
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const comparison = await getComparison(params.slug);
  
  if (!comparison) {
    return {
      title: 'Not Found - SparkCompare',
    };
  }
  
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sparkcompare.com';
  const canonicalUrl = `${baseUrl}/compare/${comparison.slug}`;
  
  return {
    title: comparison.title,
    description: comparison.meta_description,
    keywords: comparison.keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: comparison.title,
      description: comparison.meta_description,
      type: 'article',
      url: canonicalUrl,
      images: comparison.og_image_url ? [{
        url: comparison.og_image_url,
        width: 1200,
        height: 630,
        alt: comparison.title,
      }] : [],
      siteName: 'SparkCompare',
      publishedTime: comparison.published_at,
      modifiedTime: comparison.last_updated,
    },
    twitter: {
      card: 'summary_large_image',
      title: comparison.title,
      description: comparison.meta_description,
      images: comparison.og_image_url ? [comparison.og_image_url] : [],
    },
    robots: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  };
}

// Get comparison with caching
async function getComparison(slug: string): Promise<ComparisonWithProducts | null> {
  // Try cache first
  const cached = await getCachedComparison(slug);
  if (cached) {
    return cached;
  }
  
  // Fetch from database
  const comparison = await getComparisonBySlug(slug);
  
  if (comparison) {
    await setCachedComparison(slug, comparison);
  }
  
  return comparison;
}

// Generate structured data JSON-LD
function generateStructuredData(comparison: ComparisonWithProducts) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sparkcompare.com';
  
  return {
    '@context': 'https://schema.org',
    '@graph': [
      // Article
      {
        '@type': 'TechArticle',
        headline: comparison.h1,
        description: comparison.meta_description,
        url: `${baseUrl}/compare/${comparison.slug}`,
        datePublished: comparison.published_at,
        dateModified: comparison.last_updated,
        author: {
          '@type': 'Organization',
          name: 'SparkCompare',
          url: baseUrl,
        },
        publisher: {
          '@type': 'Organization',
          name: 'SparkCompare',
          url: baseUrl,
          logo: {
            '@type': 'ImageObject',
            url: `${baseUrl}/logo.png`,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `${baseUrl}/compare/${comparison.slug}`,
        },
      },
      // ItemList (Comparison)
      {
        '@type': 'ItemList',
        name: comparison.h1,
        itemListElement: comparison.products?.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Product',
            name: product.title,
            image: product.image_url,
            brand: {
              '@type': 'Brand',
              name: product.brand || 'Unknown',
            },
            description: product.description,
            sku: product.asin,
            offers: {
              '@type': 'Offer',
              price: product.price_usd,
              priceCurrency: 'USD',
              priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              availability: product.availability_status === 'in_stock'
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
              url: `https://www.amazon.com/dp/${product.asin}`,
              seller: {
                '@type': 'Organization',
                name: 'Amazon',
              },
            },
            aggregateRating: product.rating ? {
              '@type': 'AggregateRating',
              ratingValue: product.rating.toFixed(1),
              bestRating: '5',
              worstRating: '1',
              reviewCount: product.review_count,
            } : undefined,
            featureList: product.features,
          },
        })),
      },
      // FAQ Page
      comparison.faqs && comparison.faqs.length > 0 ? {
        '@type': 'FAQPage',
        mainEntity: comparison.faqs.map(faq => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      } : undefined,
      // Organization
      {
        '@type': 'Organization',
        name: 'SparkCompare',
        url: baseUrl,
        logo: `${baseUrl}/logo.png`,
        sameAs: [
          'https://twitter.com/sparkcompare',
        ],
      },
    ].filter(Boolean),
  };
}

export default async function ComparisonPage({ params }: { params: { slug: string } }) {
  const comparison = await getComparison(params.slug);
  
  if (!comparison) {
    notFound();
  }
  
  const structuredData = generateStructuredData(comparison);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sparkcompare.com';
  
  // Winner is first product
  const winner = comparison.products?.[0];
  
  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      
      {/* Affiliate Disclosure Bar */}
      <AffiliateDisclosure />
      
      <article className="min-h-screen bg-white">
        {/* Header */}
        <header className="border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <nav className="text-sm text-gray-500 mb-4" aria-label="Breadcrumb">
              <ol className="flex items-center gap-2">
                <li><a href="/" className="hover:text-gray-900">Home</a></li>
                <li className="text-gray-400">/</li>
                <li><a href={`/category/${comparison.category.toLowerCase().replace(/\s+/g, '-')}`} className="hover:text-gray-900">{comparison.category}</a></li>
                <li className="text-gray-400">/</li>
                <li className="text-gray-900 font-medium truncate">{comparison.keyword}</li>
              </ol>
            </nav>
            
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              {comparison.h1}
            </h1>
            
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>Updated: {new Date(comparison.last_updated).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:inline">{comparison.products?.length} products tested</span>
            </div>
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Intro */}
          <div className="prose prose-lg max-w-none mb-12">
            <div className="text-lg text-gray-700 leading-relaxed whitespace-pre-line">
              {comparison.intro}
            </div>
          </div>

          {/* Quick Picks / Product Cards */}
          <section id="quick-comparison" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Quick Comparison
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {comparison.products?.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  rank={idx + 1}
                  isWinner={idx === 0}
                  isRunnerUp={idx === 1}
                  comparisonId={comparison.id}
                />
              ))}
            </div>
          </section>

          {/* In-Content Ad Slot (after product 2) */}
          <div className="my-12">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
              <p className="text-sm text-gray-400 mb-2">Advertisement</p>
              <div className="h-24 bg-gray-200 rounded flex items-center justify-center text-gray-400">
                AdSense / Ezoic Slot
              </div>
            </div>
          </div>

          {/* Detailed Comparison Table */}
          <section id="detailed-comparison" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Detailed Comparison
            </h2>
            
            <ComparisonTable
              products={comparison.products || []}
              features={comparison.table_features || ['Price', 'Rating', 'Brand']}
              comparisonId={comparison.id}
            />
          </section>

          {/* Individual Product Details */}
          <section id="detailed-reviews" className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Detailed Reviews
            </h2>
            
            <div className="space-y-12">
              {comparison.products?.map((product, idx) => (
                <article
                  key={product.id}
                  id={`review-${product.asin || product.id}`}
                  className="border-t border-gray-200 pt-8 first:border-0 first:pt-0"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold ${
                      idx === 0 ? 'bg-emerald-100 text-emerald-700' : 
                      idx === 1 ? 'bg-blue-100 text-blue-700' : 
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {idx + 1}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{product.title}</h3>
                      <p className="text-gray-600">{product.brand}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                      <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            No Image
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Price</span>
                          <span className="text-xl font-bold text-emerald-600">${product.price_usd}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Rating</span>
                          <span className="font-medium">{product.rating}★</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Reviews</span>
                          <span className="font-medium">{product.review_count?.toLocaleString()}</span>
                        </div>
                      </div>
                      
                      <a
                        href={`https://www.amazon.com/dp/${product.asin}?tag=${process.env.NEXT_PUBLIC_AMAZON_TAG || 'sparkcompare-20'}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-center block"
                      >
                        Check Price on Amazon →
                      </a>
                    </div>
                    
                    <div className="lg:col-span-2">
                      <p className="text-gray-700 mb-4">{product.description}</p>
                      
                      {product.best_for && (
                        <div className="mb-4">
                          <span className="inline-block bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                            Best for: {product.best_for}
                          </span>
                        </div>
                      )}
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            <svg className="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                            </svg>
                            Pros
                          </h4>
                          <ul className="space-y-2">
                            {product.pros?.slice(0, 4).map((pro, i) => (
                              <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                <span className="text-emerald-500 mt-0.5">✓</span>
                                {pro}
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
                            </svg>
                            Cons
                          </h4>
                          <ul className="space-y-2">
                            {product.cons?.slice(0, 3).map((con, i) => (
                              <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                <span className="text-red-400 mt-0.5">−</span>
                                {con}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* What to Avoid */}
          <section className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              What to Avoid
            </h2>
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <p className="text-gray-700">
                When shopping for {comparison.keyword}, avoid products with consistently poor reviews 
                (under 3.5 stars), unknown brands with no warranty information, and deals that seem 
                too good to be true. We also recommend steering clear of refurbished electronics 
                unless they come with a manufacturer warranty.
              </p>
            </div>
          </section>

          {/* Final Verdict */}
          <section className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
              </svg>
              Our Verdict
            </h2>
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6">
              <div className="prose max-w-none text-gray-700 whitespace-pre-line">
                {comparison.final_verdict}
              </div>
            </div>
          </section>

          {/* FAQ Section */}
          {comparison.faqs && comparison.faqs.length > 0 && (
            <section className="mb-16">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Frequently Asked Questions
              </h2>
              <FAQAccordion faqs={comparison.faqs} />
            </section>
          )}

          {/* Related Comparisons */}
          <RelatedComparisons 
            currentId={comparison.id} 
            category={comparison.category}
          />

          {/* Bottom Ad Slot */}
          <div className="mt-12">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
              <p className="text-sm text-gray-400 mb-2">Advertisement</p>
              <div className="h-24 bg-gray-200 rounded flex items-center justify-center text-gray-400">
                AdSense / Ezoic Slot
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Sticky Mobile CTA */}
      {winner && (
        <StickyCta
          product={winner}
          text="Check Best Price"
        />
      )}
    </>
  );
}
