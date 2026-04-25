import { describe, it, expect, beforeEach, vi } from 'vitest';
import { buildAffiliateLink, generateClickId, isAmazonProductUrl, extractAsinFromUrl } from '../affiliate-links';
import { Product } from '../../types/sparkcompare';

describe('affiliate-links', () => {
  const mockProduct: Product = {
    id: '1',
    title: 'Test Product',
    brand: 'TestBrand',
    asin: 'B08N5WRWNW',
    category: 'electronics',
    price_usd: 99.99,
    review_count: 100,
    availability_status: 'in_stock',
    merchant: 'amazon',
    last_updated: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  describe('generateClickId', () => {
    it('generates unique click IDs', () => {
      const id1 = generateClickId();
      const id2 = generateClickId();
      expect(id1).not.toBe(id2);
      expect(id1).toMatch(/^click_[a-z0-9]+$/);
    });
  });

  describe('isAmazonProductUrl', () => {
    it('returns true for amazon product URLs', () => {
      expect(isAmazonProductUrl('https://amazon.com/dp/B08N5WRWNW')).toBe(true);
      expect(isAmazonProductUrl('https://www.amazon.com/gp/product/B08N5WRWNW')).toBe(true);
    });

    it('returns false for non-amazon URLs', () => {
      expect(isAmazonProductUrl('https://example.com/product')).toBe(false);
    });
  });

  describe('extractAsinFromUrl', () => {
    it('extracts ASIN from amazon URL', () => {
      const asin = extractAsinFromUrl('https://amazon.com/dp/B08N5WRWNW');
      expect(asin).toBe('B08N5WRWNW');
    });

    it('returns null for invalid URLs', () => {
      expect(extractAsinFromUrl('https://example.com')).toBeNull();
    });
  });

  describe('buildAffiliateLink', () => {
    it('builds Amazon affiliate link with ASIN', () => {
      const link = buildAffiliateLink(mockProduct, { position: 'card' });
      
      expect(link.url).toContain('amazon.com');
      expect(link.url).toContain('B08N5WRWNW');
      expect(link.url).toContain('tag=test-tag-20');
      expect(link.network).toBe('amazon');
      expect(link.click_id).toMatch(/^click_/);
    });

    it('includes position and comparison ID in URL', () => {
      const link = buildAffiliateLink(mockProduct, { 
        position: 'sticky',
        comparisonId: 'test-comparison' 
      });
      
      expect(link.url).toContain('position=sticky');
      expect(link.url).toContain('comparison_id=test-comparison');
    });
  });
});
