'use client';

import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import ProductCard from './ProductCard';
import type { ProductWithVariants } from '@/lib/products';
import type { ProductCategory } from '@/lib/types';

interface CatalogSectionProps {
  initialProducts: ProductWithVariants[];
  brands: string[];
  lockedCategory?: ProductCategory;
  initialSearch?: string;
  title?: string;
}

type PriceRangeKey = 'ALL' | 'UNDER_20' | '20_TO_35' | 'OVER_35';
type SortOption = 'featured' | 'price_asc' | 'price_desc';

const PRICE_RANGES: Record<
  PriceRangeKey,
  { label: string; minPrice?: number; maxPrice?: number }
> = {
  ALL: { label: 'Tất cả mức giá' },
  UNDER_20: { label: 'Dưới 20 triệu', maxPrice: 19999999 },
  '20_TO_35': {
    label: '20 - 35 triệu',
    minPrice: 20000000,
    maxPrice: 35000000,
  },
  OVER_35: { label: 'Trên 35 triệu', minPrice: 35000001 },
};

const CATEGORY_TABS: Array<{ value: ProductCategory | ''; label: string }> = [
  { value: '', label: 'Tất cả' },
  { value: 'PHONE', label: 'Điện thoại' },
  { value: 'LAPTOP', label: 'Laptop' },
  { value: 'TABLET', label: 'Tablet' },
];

export default function CatalogSection({
  initialProducts,
  brands,
  lockedCategory,
  initialSearch = '',
  title = 'Tất cả sản phẩm',
}: CatalogSectionProps) {
  const [products, setProducts] =
    useState<ProductWithVariants[]>(initialProducts);
  const [category, setCategory] = useState<ProductCategory | ''>(
    lockedCategory ?? '',
  );
  const [brand, setBrand] = useState<string>('');
  const [priceRange, setPriceRange] = useState<PriceRangeKey>('ALL');
  const [sort, setSort] = useState<SortOption>('featured');
  const [search, setSearch] = useState<string>(initialSearch);
  const [loading, setLoading] = useState(false);

  const isFirstRender = useRef(true);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();
    const params = new URLSearchParams();

    const activeCategory = lockedCategory ?? category;
    if (activeCategory) params.set('category', activeCategory);
    if (brand) params.set('brand', brand);

    const range = PRICE_RANGES[priceRange];
    if (range.minPrice !== undefined) {
      params.set('minPrice', String(range.minPrice));
    }
    if (range.maxPrice !== undefined) {
      params.set('maxPrice', String(range.maxPrice));
    }

    if (search.trim()) params.set('search', search.trim());
    if (sort !== 'featured') params.set('sort', sort);

    setLoading(true);
    fetch(`/api/products?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data: { products?: ProductWithVariants[] }) => {
        if (Array.isArray(data.products)) {
          setProducts(data.products);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name !== 'AbortError') {
          // Keep current list on transient network errors
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [category, brand, priceRange, sort, search, lockedCategory]);

  function resetFilters() {
    if (!lockedCategory) setCategory('');
    setBrand('');
    setPriceRange('ALL');
    setSort('featured');
    setSearch('');
  }

  const hasActiveFilter =
    Boolean(brand) ||
    priceRange !== 'ALL' ||
    sort !== 'featured' ||
    Boolean(search) ||
    (!lockedCategory && Boolean(category));

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Hiển thị{' '}
            <strong className="font-semibold text-[#0F172A] tabular-nums">
              {products.length}
            </strong>{' '}
            sản phẩm chính hãng
          </p>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-[38px] items-center gap-1.5 self-start rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="glass-panel space-y-4 rounded-[28px] border border-slate-200/80 p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-[#0284C7]">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            Bộ lọc thông minh
          </div>

          {!lockedCategory && (
            <div
              role="group"
              aria-label="Lọc nhanh theo danh mục"
              className="flex flex-wrap gap-1.5 rounded-full bg-slate-100/90 p-1"
            >
              {CATEGORY_TABS.map((tab) => {
                const active = category === tab.value;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(tab.value)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all duration-200 ${
                      active
                        ? 'bg-gradient-to-r from-[#0F172A] to-[#0C4A6E] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white/80 hover:text-[#0F172A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search */}
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Tìm tên sản phẩm hoặc hãng"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên sản phẩm, hãng..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-10 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Brand */}
          <select
            aria-label="Hãng"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-[#0F172A] transition focus:border-[#0284C7] focus:bg-white focus:outline-none"
          >
            <option value="">Tất cả hãng</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          {/* Price Range */}
          <select
            aria-label="Khoảng giá"
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value as PriceRangeKey)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-[#0F172A] transition focus:border-[#0284C7] focus:bg-white focus:outline-none"
          >
            {Object.entries(PRICE_RANGES).map(([key, item]) => (
              <option key={key} value={key}>
                {item.label}
              </option>
            ))}
          </select>

          {/* Sort */}
          <select
            aria-label="Sắp xếp"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-[#0F172A] transition focus:border-[#0284C7] focus:bg-white focus:outline-none"
          >
            <option value="featured">Nổi bật nhất</option>
            <option value="price_asc">Giá: Thấp đến cao</option>
            <option value="price_desc">Giá: Cao đến thấp</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-88 animate-pulse rounded-3xl border border-slate-200 bg-white p-3"
            >
              <div className="h-48 rounded-2xl bg-slate-100" />
              <div className="mt-4 h-4 w-20 rounded bg-slate-100" />
              <div className="mt-2 h-5 w-3/4 rounded bg-slate-100" />
              <div className="mt-6 h-6 w-1/2 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center shadow-xs">
          <p className="text-base font-semibold text-slate-700">
            Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Thử đổi khoảng giá, thương hiệu hoặc xóa bộ lọc để xem toàn bộ danh mục.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-full bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0369A1]"
          >
            Xem tất cả sản phẩm
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
