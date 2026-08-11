import { describe, it } from 'node:test';
import assert from 'node:assert';
import { productQuerySchema } from '../src/validations/catalog.validation';

describe('Catalog & Search Engine Tests', () => {
  it('should parse and transform catalog filter queries correctly', () => {
    const rawQuery = {
      page: '2',
      limit: '12',
      minPrice: '1000',
      maxPrice: '50000',
      minRating: '4',
      sortBy: 'price-asc',
    };

    const parsed = productQuerySchema.parse(rawQuery);
    assert.strictEqual(parsed.page, 2);
    assert.strictEqual(parsed.limit, 12);
    assert.strictEqual(parsed.minPrice, 1000);
    assert.strictEqual(parsed.maxPrice, 50000);
    assert.strictEqual(parsed.minRating, 4);
    assert.strictEqual(parsed.sortBy, 'price-asc');
  });

  it('should calculate discount percentages accurately', () => {
    const originalPrice = 34990;
    const salePrice = 28990;

    const discountPercentage = Math.round(((originalPrice - salePrice) / originalPrice) * 100);
    assert.strictEqual(discountPercentage, 17); // 17.14% rounded
  });

  it('should generate URL-friendly slugs for products', () => {
    const title = 'Apple iPhone 15 Pro (Natural Titanium, 128 GB)';
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    assert.strictEqual(slug, 'apple-iphone-15-pro-natural-titanium-128-gb');
  });
});
