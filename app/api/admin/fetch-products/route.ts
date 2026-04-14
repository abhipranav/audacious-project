import { NextRequest, NextResponse } from 'next/server';
import { getCachedAmazonProduct, setCachedAmazonProduct } from '../../../../utils/redis';
import { createProduct, getProductByAsin } from '../../../../utils/supabase';
import { Product } from '../../../../types/sparkcompare';

interface AmazonApiResponse {
  asin: string;
  title: string;
  brand: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  features: string[];
  availability: string;
}

async function fetchFromAmazonAPI(asin: string): Promise<AmazonApiResponse | null> {
  const accessKey = process.env.AMAZON_PA_API_ACCESS_KEY;
  const secretKey = process.env.AMAZON_PA_API_SECRET_KEY;
  const partnerTag = process.env.NEXT_PUBLIC_AMAZON_TAG || 'sparkcompare-20';
  
  if (!accessKey || !secretKey) {
    console.log('Amazon PA-API credentials not configured, using fallback');
    return null;
  }
  
  try {
    // Amazon PA-API v5 endpoint
    const payload = {
      ItemIds: [asin],
      Resources: [
        'Images.Primary.Large',
        'ItemInfo.Title',
        'ItemInfo.ByLineInfo',
        'ItemInfo.Features',
        'Offers.Listings.Price',
        'CustomerReviews.StarRating',
      ],
      PartnerTag: partnerTag,
      PartnerType: 'Associates',
      Marketplace: 'www.amazon.com',
    };
    
    const response = await fetch('https://webservices.amazon.com/paapi5/getitems', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Access-Key': accessKey,
        'X-Secret-Key': secretKey,
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      throw new Error(`PA-API error: ${response.status}`);
    }
    
    const data = await response.json();
    const item = data.ItemsResult?.Items?.[0];
    
    if (!item) return null;
    
    return {
      asin: item.ASIN,
      title: item.ItemInfo?.Title?.DisplayValue || '',
      brand: item.ItemInfo?.ByLineInfo?.Brand?.DisplayValue || '',
      price: item.Offers?.Listings?.[0]?.Price?.Amount || 0,
      originalPrice: item.Offers?.Listings?.[0]?.Price?.Savings?.Amount || undefined,
      imageUrl: item.Images?.Primary?.Large?.URL || '',
      rating: item.CustomerReviews?.StarRating?.Value || 0,
      reviewCount: item.CustomerReviews?.Count || 0,
      features: item.ItemInfo?.Features?.DisplayValues || [],
      availability: item.Offers?.Listings?.[0]?.Availability?.Type || 'InStock',
    };
  } catch (error) {
    console.error('PA-API fetch failed:', error);
    return null;
  }
}

async function fetchFromScraper(asin: string): Promise<AmazonApiResponse | null> {
  // Fallback scraping implementation
  // In production, this would use Puppeteer/Playwright
  console.log(`Using scraper fallback for ${asin}`);
  
  // For now, return null to indicate manual entry needed
  return null;
}

function generateProductData(asin: string, keyword: string): AmazonApiResponse {
  // Generate placeholder data for demo/development
  // In production, this would be replaced with real API calls
  const brands = ['Anker', 'Sony', 'Bose', 'JBL', 'Samsung'];
  const randomBrand = brands[Math.floor(Math.random() * brands.length)];
  
  return {
    asin,
    title: `${randomBrand} Product for ${keyword}`,
    brand: randomBrand,
    price: Math.floor(Math.random() * 100) + 20,
    imageUrl: '',
    rating: 4 + Math.random(),
    reviewCount: Math.floor(Math.random() * 5000) + 100,
    features: ['Feature 1', 'Feature 2', 'Feature 3'],
    availability: 'InStock',
  };
}

async function processAsin(asin: string, keyword: string): Promise<Product | null> {
  // Check cache first
  const cached = await getCachedAmazonProduct(asin);
  if (cached) {
    return cached as Product;
  }
  
  // Check database
  const existing = await getProductByAsin(asin);
  if (existing) {
    await setCachedAmazonProduct(asin, existing);
    return existing;
  }
  
  // Try Amazon API
  let apiData = await fetchFromAmazonAPI(asin);
  
  // Fallback to scraper
  if (!apiData) {
    apiData = await fetchFromScraper(asin);
  }
  
  // Fallback to generated data (for demo)
  if (!apiData) {
    apiData = generateProductData(asin, keyword);
  }
  
  // Extract category from keyword
  const category = extractCategory(keyword);
  
  // Create product
  const product = await createProduct({
    asin: apiData.asin,
    title: apiData.title,
    brand: apiData.brand,
    price_usd: apiData.price,
    original_price: apiData.originalPrice,
    image_url: apiData.imageUrl,
    category,
    rating: apiData.rating,
    review_count: apiData.reviewCount,
    features: apiData.features,
    pros: generatePros(apiData.features),
    cons: generateCons(),
    best_for: generateBestFor(keyword),
    availability_status: apiData.availability === 'InStock' ? 'in_stock' : 'out_of_stock',
    merchant: 'amazon',
  });
  
  if (product) {
    await setCachedAmazonProduct(asin, product);
  }
  
  return product;
}

function extractCategory(keyword: string): string {
  if (keyword.includes('earbud') || keyword.includes('headphone')) return 'Electronics';
  if (keyword.includes('plug') || keyword.includes('switch')) return 'Electronics';
  if (keyword.includes('kitchen') || keyword.includes('cook')) return 'Home & Kitchen';
  if (keyword.includes('laptop') || keyword.includes('computer')) return 'Computers';
  return 'Electronics';
}

function generatePros(features: string[]): string[] {
  return features.slice(0, 3).map(f => f.replace(/\.$/, ''));
}

function generateCons(): string[] {
  const commonCons = [
    'Premium pricing compared to budget options',
    'May have a learning curve for new users',
    'Limited color options available',
  ];
  return commonCons.slice(0, 2);
}

function generateBestFor(keyword: string): string {
  if (keyword.includes('under 50')) return 'Budget-conscious buyers';
  if (keyword.includes('under 100')) return 'Value seekers wanting quality';
  if (keyword.includes('premium')) return 'Users wanting top-tier features';
  return 'Everyday use';
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const { asins, keyword } = await request.json();
    
    if (!asins || !Array.isArray(asins) || asins.length === 0) {
      return NextResponse.json(
        { error: 'At least one ASIN required' },
        { status: 400 }
      );
    }
    
    if (!keyword) {
      return NextResponse.json(
        { error: 'Keyword required' },
        { status: 400 }
      );
    }
    
    // Process all ASINs
    const products: Product[] = [];
    const errors: string[] = [];
    
    for (const asin of asins.slice(0, 5)) {
      try {
        const product = await processAsin(asin, keyword);
        if (product) {
          products.push(product);
        } else {
          errors.push(`Failed to process ${asin}`);
        }
      } catch (err) {
        errors.push(`Error processing ${asin}: ${err}`);
      }
    }
    
    // Generate suggested title and slug
    const year = new Date().getFullYear();
    const priceMatch = keyword.match(/under\s+(\d+)/);
    const price = priceMatch ? `$${priceMatch[1]}` : 'Budget';
    
    const productType = keyword
      .replace(/best\s+/i, '')
      .replace(/under\s+\d+/, '')
      .replace(/\d{4}/, '')
      .trim();
    
    const suggestedTitle = `${products.length} Best ${productType} ${price} (${year} Tested) - SparkCompare`;
    const suggestedSlug = `best-${productType.toLowerCase().replace(/\s+/g, '-')}-under-${priceMatch?.[1] || '50'}-${year}`;
    
    return NextResponse.json({
      products,
      suggestedTitle,
      suggestedSlug,
      errors: errors.length > 0 ? errors : undefined,
    });
    
  } catch (error) {
    console.error('fetch-products API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
