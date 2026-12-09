import Link from 'next/link';
import { ArrowUpRight, Flame, Sparkles } from 'lucide-react';
import { formatVND } from '@/lib/format';
import type { ProductWithVariants } from '@/lib/products';
import type { ProductCategory } from '@/lib/types';

const CATEGORY_META: Record<
  ProductCategory,
  { label: string; badgeClass: string }
> = {
  PHONE: {
    label: 'Điện thoại',
    badgeClass: 'bg-white/90 text-sky-800 ring-1 ring-sky-500/20',
  },
  LAPTOP: {
    label: 'Laptop',
    badgeClass: 'bg-white/90 text-slate-800 ring-1 ring-slate-900/10',
  },
  TABLET: {
    label: 'Tablet',
    badgeClass: 'bg-white/90 text-indigo-800 ring-1 ring-indigo-500/20',
  },
};

function getColorSwatchClass(colorName: string): string {
  const lower = colorName.toLowerCase();
  if (lower.includes('đen') || lower.includes('carbon') || lower.includes('graphite')) {
    return 'bg-slate-900';
  }
  if (lower.includes('sa mạc') || lower.includes('vàng') || lower.includes('ánh sao')) {
    return 'bg-amber-200';
  }
  if (lower.includes('xanh lá') || lower.includes('mint')) {
    return 'bg-emerald-400';
  }
  if (lower.includes('xanh')) {
    return 'bg-sky-500';
  }
  if (lower.includes('tím')) {
    return 'bg-violet-400';
  }
  if (lower.includes('hồng')) {
    return 'bg-rose-300';
  }
  if (lower.includes('trắng')) {
    return 'bg-white';
  }
  if (lower.includes('bạc') || lower.includes('tự nhiên') || lower.includes('platinum')) {
    return 'bg-slate-300';
  }
  return 'bg-slate-500';
}

interface ProductCardProps {
  product: ProductWithVariants;
}

export default function ProductCard({ product }: ProductCardProps) {
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const uniqueColors = Array.from(new Set(product.variants.map((v) => v.color)));
  const hasDiscount = product.original_price > product.base_price;
  const savings = hasDiscount ? product.original_price - product.base_price : 0;
  const discountPercent = hasDiscount
    ? Math.round((savings / product.original_price) * 100)
    : 0;
  const categoryInfo = CATEGORY_META[product.category];
  const isPhotoCover = product.image_url.endsWith('.jpg');

  return (
    <Link
      href={`/products/${product.slug}`}
      className="card-elevated group relative flex flex-col overflow-hidden rounded-[26px] border border-slate-200/80 bg-white/95 p-3 transition-all duration-300 hover:-translate-y-1.5 hover:border-sky-400/50"
    >
      {/* Visual Stage */}
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[20px] bg-gradient-to-br from-[#F6F8FC] via-[#EEF2F7] to-[#E8EEF6]">
        <img
          src={product.image_url}
          alt={product.name}
          className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-105 ${
            isPhotoCover ? 'object-cover' : 'object-contain p-5'
          }`}
        />

        {/* Soft bottom gradient for readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-900/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* Category Pill */}
        <span
          className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs backdrop-blur-md ${categoryInfo.badgeClass}`}
        >
          {categoryInfo.label}
        </span>

        {/* Discount / Featured Badges */}
        <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1.5">
          {discountPercent > 0 && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-gradient-to-r from-rose-600 to-orange-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm tabular-nums">
              <Flame className="h-3 w-3" aria-hidden="true" />-{discountPercent}%
            </span>
          )}
          {product.is_featured === 1 && discountPercent === 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0F172A]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-300 backdrop-blur-md">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Hot
            </span>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col px-2 pt-4 pb-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
            {product.brand}
          </span>

          {/* Color Swatches */}
          <div
            className="flex items-center gap-1"
            title={`${uniqueColors.length} tùy chọn màu sắc`}
          >
            {uniqueColors.slice(0, 4).map((color) => (
              <span
                key={color}
                aria-hidden="true"
                className={`h-3 w-3 rounded-full ring-1 ring-slate-900/15 ${getColorSwatchClass(color)}`}
              />
            ))}
            {uniqueColors.length > 4 && (
              <span className="text-[10px] font-semibold text-slate-400">
                +{uniqueColors.length - 4}
              </span>
            )}
          </div>
        </div>

        <h3 className="font-display mt-2 line-clamp-2 text-[16px] font-bold leading-snug text-[#0B1220] transition-colors group-hover:text-[#0284C7]">
          {product.name}
        </h3>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-[19px] font-extrabold tracking-tight text-[#0B1220] tabular-nums">
              {formatVND(product.base_price)}
            </span>
            {hasDiscount && (
              <span className="text-xs font-medium text-slate-400 line-through tabular-nums">
                {formatVND(product.original_price)}
              </span>
            )}
          </div>

          {savings >= 1000000 && (
            <p className="mt-1 text-[11px] font-semibold text-emerald-700 tabular-nums">
              Tiết kiệm {formatVND(savings)}
            </p>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  totalStock > 0
                    ? 'bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.18)]'
                    : 'bg-rose-500'
                }`}
              />
              <span className={totalStock > 0 ? 'text-emerald-700' : 'text-rose-700'}>
                {totalStock > 0 ? `Sẵn hàng (${totalStock})` : 'Tạm hết hàng'}
              </span>
            </span>

            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 transition-all duration-200 group-hover:bg-[#0284C7] group-hover:text-white">
              Xem ngay
              <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
