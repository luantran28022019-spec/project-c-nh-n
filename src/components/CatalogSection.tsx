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

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A]">{title}</h2>
          <p className="text-sm text-slate-500">
            Hiển thị {products.length} sản phẩm chính hãng
          </p>
        </div>

        {(brand || priceRange !== 'ALL' || sort !== 'featured' || search || (!lockedCategory && category)) && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#0284C7]" />
          Bộ lọc sản phẩm
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên sản phẩm, hãng..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          {/* Category */}
          {!lockedCategory && (
            <select
              aria-label="Danh mục"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as ProductCategory | '')
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0284C7] focus:outline-none"
            >
              <option value="">Tất cả danh mục</option>
              <option value="PHONE">Điện thoại</option>
              <option value="LAPTOP">Laptop</option>
              <option value="MACBOOK">MacBook</option>
            </select>
          )}

          {/* Brand */}
          <select
            aria-label="Hãng"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0284C7] focus:outline-none"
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
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0284C7] focus:outline-none"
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
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0284C7] focus:outline-none"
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
              className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-14 text-center">
          <p className="text-base font-medium text-slate-700">
            Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-lg bg-[#0284C7] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0369A1]"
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
