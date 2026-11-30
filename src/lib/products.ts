import type { DatabaseSync, SQLInputValue } from 'node:sqlite';
import type { Product, ProductCategory, ProductVariant } from './types';

export type ProductWithVariants = Product & {
  specs: Record<string, string>;
  variants: ProductVariant[];
};

export interface ProductFilters {
  category?: ProductCategory;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: 'featured' | 'price_asc' | 'price_desc';
  includeInactive?: boolean;
}

function parseSpecs(specsJson: string): Record<string, string> {
  try {
    const parsed = JSON.parse(specsJson) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
    return {};
  } catch {
    return {};
  }
}

function attachVariants(
  db: DatabaseSync,
  products: Product[],
): ProductWithVariants[] {
  if (products.length === 0) {
    return [];
  }

  const ids = products.map((p) => p.id);
  const placeholders = ids.map(() => '?').join(', ');
  const variants = db
    .prepare(
      `SELECT * FROM product_variants WHERE product_id IN (${placeholders}) ORDER BY price ASC, id ASC`,
    )
    .all(...ids) as unknown as ProductVariant[];

  const variantsByProduct = new Map<number, ProductVariant[]>();
  for (const variant of variants) {
    const list = variantsByProduct.get(variant.product_id) ?? [];
    list.push({ ...variant });
    variantsByProduct.set(variant.product_id, list);
  }

  return products.map((product) => ({
    ...product,
    specs: parseSpecs(product.specs_json),
    variants: variantsByProduct.get(product.id) ?? [],
  }));
}

export function listProducts(
  db: DatabaseSync,
  filters: ProductFilters = {},
): ProductWithVariants[] {
  const conditions: string[] = [];
  const params: SQLInputValue[] = [];

  if (!filters.includeInactive) {
    conditions.push('is_active = 1');
  }

  if (filters.category) {
    conditions.push('category = ?');
    params.push(filters.category);
  }

  if (filters.brand && filters.brand.trim()) {
    conditions.push('lower(brand) = lower(?)');
    params.push(filters.brand.trim());
  }

  if (typeof filters.minPrice === 'number' && !Number.isNaN(filters.minPrice)) {
    conditions.push('base_price >= ?');
    params.push(filters.minPrice);
  }

  if (typeof filters.maxPrice === 'number' && !Number.isNaN(filters.maxPrice)) {
    conditions.push('base_price <= ?');
    params.push(filters.maxPrice);
  }

  if (filters.search && filters.search.trim()) {
    const term = `%${filters.search.trim().toLowerCase()}%`;
    conditions.push('(lower(name) LIKE ? OR lower(brand) LIKE ?)');
    params.push(term, term);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  let orderBy = 'ORDER BY is_featured DESC, id ASC';
  if (filters.sort === 'price_asc') {
    orderBy = 'ORDER BY base_price ASC, id ASC';
  } else if (filters.sort === 'price_desc') {
    orderBy = 'ORDER BY base_price DESC, id ASC';
  }

  const sql = `SELECT * FROM products ${whereClause} ${orderBy}`;
  const products = db.prepare(sql).all(...params) as unknown as Product[];

  return attachVariants(db, products);
}

export function getProductBySlug(
  db: DatabaseSync,
  slug: string,
): ProductWithVariants | null {
  const product = db
    .prepare('SELECT * FROM products WHERE slug = ? AND is_active = 1')
    .get(slug) as unknown as Product | undefined;

  if (!product) {
    return null;
  }

  const [withVariants] = attachVariants(db, [product]);
  return withVariants ?? null;
}

export function listBrands(
  db: DatabaseSync,
  category?: ProductCategory,
): string[] {
  const rows = category
    ? (db
        .prepare(
          'SELECT DISTINCT brand FROM products WHERE is_active = 1 AND category = ? ORDER BY brand ASC',
        )
        .all(category) as Array<{ brand: string }>)
    : (db
        .prepare(
          'SELECT DISTINCT brand FROM products WHERE is_active = 1 ORDER BY brand ASC',
        )
        .all() as Array<{ brand: string }>);

  return rows.map((r) => r.brand);
}
