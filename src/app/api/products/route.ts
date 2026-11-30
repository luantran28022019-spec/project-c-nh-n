import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { listProducts, type ProductFilters } from '@/lib/products';
import type { ProductCategory } from '@/lib/types';

const VALID_CATEGORIES = new Set<ProductCategory>([
  'PHONE',
  'LAPTOP',
  'MACBOOK',
]);

const VALID_SORTS = new Set<NonNullable<ProductFilters['sort']>>([
  'featured',
  'price_asc',
  'price_desc',
]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const filters: ProductFilters = {};

  const categoryParam = searchParams.get('category')?.toUpperCase();
  if (categoryParam && VALID_CATEGORIES.has(categoryParam as ProductCategory)) {
    filters.category = categoryParam as ProductCategory;
  }

  const brandParam = searchParams.get('brand');
  if (brandParam && brandParam.trim()) {
    filters.brand = brandParam.trim();
  }

  const minPriceParam = searchParams.get('minPrice');
  if (minPriceParam !== null && minPriceParam !== '') {
    const parsed = Number(minPriceParam);
    if (!Number.isNaN(parsed)) {
      filters.minPrice = parsed;
    }
  }

  const maxPriceParam = searchParams.get('maxPrice');
  if (maxPriceParam !== null && maxPriceParam !== '') {
    const parsed = Number(maxPriceParam);
    if (!Number.isNaN(parsed)) {
      filters.maxPrice = parsed;
    }
  }

  const searchParam = searchParams.get('search');
  if (searchParam && searchParam.trim()) {
    filters.search = searchParam.trim();
  }

  const sortParam = searchParams.get('sort');
  if (
    sortParam &&
    VALID_SORTS.has(sortParam as NonNullable<ProductFilters['sort']>)
  ) {
    filters.sort = sortParam as NonNullable<ProductFilters['sort']>;
  }

  const db = getDb();
  const products = listProducts(db, filters);

  return NextResponse.json({ products });
}
