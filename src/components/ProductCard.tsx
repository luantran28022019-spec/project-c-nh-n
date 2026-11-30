import Link from 'next/link';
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
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-[#0284C7]/50 hover:shadow-lg"
    >
      <div className="relative flex aspect-[4/3] items-center justify-center bg-slate-50 p-6">
        <img
          src={product.image_url}
          alt={product.name}
          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full bg-[#0F172A]/90 px-2.5 py-1 text-xs font-medium text-white">
          {CATEGORY_LABELS[product.category]}
        </span>
        {discountPercent > 0 && (
          <span className="absolute top-3 right-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white">
            -{discountPercent}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="text-xs font-medium uppercase tracking-wide text-[#0284C7]">
          {product.brand}
        </div>
        <h3 className="mt-1 line-clamp-2 text-base font-semibold text-[#0F172A] group-hover:text-[#0284C7]">
          {product.name}
        </h3>

        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-bold text-[#0F172A]">
              {formatVND(product.base_price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                {formatVND(product.original_price)}
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between text-xs">
            <span
              className={
                totalStock > 0
                  ? 'font-medium text-emerald-600'
                  : 'font-medium text-rose-600'
              }
            >
              {totalStock > 0 ? `Còn ${totalStock} sản phẩm` : 'Hết hàng'}
            </span>
            <span className="text-slate-400">
              {product.variants.length} phiên bản
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
