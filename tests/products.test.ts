import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { initSchema } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { formatVND } from '@/lib/format';
import {
  listProducts,
  getProductBySlug,
  listBrands,
} from '@/lib/products';
import {
  findVariantByColor,
  findVariantByConfig,
  formatVariantConfig,
} from '@/lib/variant-selection';

function createSeededDb(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema(db);
  seedDatabase(db);
  return db;
}

describe('formatVND', () => {
  it('test_format_vnd', () => {
    expect(formatVND(24990000)).toBe('24.990.000 ₫');
    expect(formatVND(0)).toBe('0 ₫');
    expect(formatVND(990000)).toBe('990.000 ₫');
  });
});

describe('products catalog queries', () => {
  it('test_list_products_filters_by_category_brand_price_and_search', () => {
    const db = createSeededDb();

    // Filter by category MACBOOK
    const macbooks = listProducts(db, { category: 'MACBOOK' });
    expect(macbooks.length).toBeGreaterThanOrEqual(1);
    expect(macbooks.every((p) => p.category === 'MACBOOK')).toBe(true);
    expect(macbooks.every((p) => p.variants.length >= 1)).toBe(true);

    // Filter by brand
    const applePhones = listProducts(db, { category: 'PHONE', brand: 'Apple' });
    expect(applePhones.length).toBeGreaterThanOrEqual(1);
    expect(
      applePhones.every((p) => p.category === 'PHONE' && p.brand === 'Apple'),
    ).toBe(true);

    // Filter by minPrice / maxPrice
    const midRange = listProducts(db, {
      minPrice: 20000000,
      maxPrice: 35000000,
    });
    expect(midRange.length).toBeGreaterThanOrEqual(1);
    expect(
      midRange.every(
        (p) => p.base_price >= 20000000 && p.base_price <= 35000000,
      ),
    ).toBe(true);

    // Filter by search (case-insensitive substring on name/brand)
    const searchResults = listProducts(db, { search: 'iphone' });
    expect(searchResults.length).toBeGreaterThanOrEqual(1);
    expect(
      searchResults.every(
        (p) =>
          p.name.toLowerCase().includes('iphone') ||
          p.brand.toLowerCase().includes('iphone'),
      ),
    ).toBe(true);

    // Sort price_asc
    const asc = listProducts(db, { sort: 'price_asc' });
    for (let i = 1; i < asc.length; i++) {
      expect(asc[i].base_price).toBeGreaterThanOrEqual(asc[i - 1].base_price);
    }

    // Sort price_desc
    const desc = listProducts(db, { sort: 'price_desc' });
    for (let i = 1; i < desc.length; i++) {
      expect(desc[i].base_price).toBeLessThanOrEqual(desc[i - 1].base_price);
    }

    // listBrands
    const brands = listBrands(db);
    expect(brands).toContain('Apple');

    db.close();
  });

  it('test_get_product_by_slug_returns_variants_and_specs', () => {
    const db = createSeededDb();

    const product = getProductBySlug(db, 'iphone-16-pro-max');
    expect(product).not.toBeNull();
    expect(product?.slug).toBe('iphone-16-pro-max');
    expect(product?.variants.length).toBeGreaterThanOrEqual(1);
    expect(product?.specs).toBeTypeOf('object');
    expect(product?.specs['Màn hình']).toBeDefined();

    const missing = getProductBySlug(db, 'non-existent-product-slug');
    expect(missing).toBeNull();

    db.close();
  });

  it('test_seeded_products_preserve_color_when_switching_config', () => {
    const db = createSeededDb();

    const iphone = getProductBySlug(db, 'iphone-16-pro-max');
    expect(iphone).not.toBeNull();
    const variants = iphone!.variants;

    const initial = variants[0];
    expect(formatVariantConfig(initial)).toBe('8GB / 256GB');

    const switchedTo512 = findVariantByConfig(
      variants,
      '8GB / 512GB',
      initial.color,
    );
    expect(switchedTo512).toBeDefined();
    expect(formatVariantConfig(switchedTo512!)).toBe('8GB / 512GB');
    expect(switchedTo512!.color).toBe(initial.color);

    const switchedToBlack = findVariantByColor(
      variants,
      'Titan Đen',
      '8GB / 512GB',
    );
    expect(switchedToBlack).toBeDefined();
    expect(switchedToBlack!.color).toBe('Titan Đen');
    expect(formatVariantConfig(switchedToBlack!)).toBe('8GB / 512GB');

    // Every seeded product exposes a full matrix of its advertised configs × colors
    const allProducts = listProducts(db);
    for (const product of allProducts) {
      const configs = new Set(product.variants.map((v) => formatVariantConfig(v)));
      const colors = new Set(product.variants.map((v) => v.color));
      expect(product.variants.length).toBe(configs.size * colors.size);
    }

    db.close();
  });
});
