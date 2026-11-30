import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { formatVND } from '@/lib/format';
import type { ProductWithVariants } from '@/lib/products';
import type { ProductCategory } from '@/lib/types';

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  PHONE: 'Điện thoại',
  LAPTOP: 'Laptop',
  MACBOOK: 'MacBook',
};

interface ProductCardProps {
  product: ProductWithVariants;
}

export default function ProductCard({ product }: ProductCardProps) {
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const uniqueColorsCount = new Set(product.variants.map((v) => v.color)).size;
  const hasDiscount = product.original_price > product.base_price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.original_price - product.base_price) /
          product.original_price) *
          100,
      )
    : 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-3 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#0284C7]/40 hover:shadow-xl"
    >
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-[#F5F5F7] p-6">
        <img
          src={product.image_url}
          alt={product.name}
          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] shadow-2xs backdrop-blur">
          {CATEGORY_LABELS[product.category]}
        </span>
        {discountPercent > 0 && (
          <span className="absolute top-3 right-3 rounded-full bg-[#E11D48] px-2.5 py-1 text-[11px] font-bold text-white shadow-2xs tabular-nums">
            -{discountPercent}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
            {product.brand}
          </span>
          <span className="text-[11px] font-medium text-slate-500 tabular-nums">
            {uniqueColorsCount} màu sắc
          </span>
        </div>

        <h3 className="font-display mt-1.5 line-clamp-2 text-base font-bold leading-snug text-[#0F172A] transition group-hover:text-[#0284C7]">
          {product.name}
        </h3>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-extrabold text-[#0F172A] tabular-nums">
              {formatVND(product.base_price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through tabular-nums">
                {formatVND(product.original_price)}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  totalStock > 0 ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              <span className={totalStock > 0 ? 'text-emerald-700' : 'text-rose-700'}>
                {totalStock > 0 ? `Còn ${totalStock} máy` : 'Tạm hết hàng'}
              </span>
            </span>
            <span className="inline-flex items-center gap-0.5 font-semibold text-slate-500 transition group-hover:text-[#0284C7]">
              Chi tiết
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
