'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Zap,
} from 'lucide-react';
import { formatVND } from '@/lib/format';
import type { ProductWithVariants } from '@/lib/products';
import type { ProductVariant } from '@/lib/types';
import {
  findVariantByColor,
  findVariantByConfig,
  formatVariantConfig,
  hasVariantCombination,
} from '@/lib/variant-selection';

interface StoredCartItem {
  productId: number;
  variantId: number;
  slug: string;
  name: string;
  brand: string;
  imageUrl: string;
  color: string;
  storage: string;
  ram: string;
  sku: string;
  price: number;
  stock: number;
  quantity: number;
}

interface ProductDetailClientProps {
  product: ProductWithVariants;
}

function addToLocalCart(
  product: ProductWithVariants,
  variant: ProductVariant,
  quantity: number,
) {
  if (typeof window === 'undefined') return;

  let cart: StoredCartItem[] = [];
  try {
    const raw = window.localStorage.getItem('orca_cart');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) cart = parsed;
    }
  } catch {
    cart = [];
  }

  const newItem: StoredCartItem = {
    productId: product.id,
    variantId: variant.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    imageUrl: variant.image_url || product.image_url,
    color: variant.color,
    storage: variant.storage,
    ram: variant.ram,
    sku: variant.sku,
    price: variant.price,
    stock: variant.stock,
    quantity,
  };

  const existingIdx = cart.findIndex((item) => item.variantId === variant.id);
  if (existingIdx >= 0) {
    const nextQty = Math.min(
      variant.stock,
      cart[existingIdx].quantity + quantity,
    );
    cart[existingIdx] = { ...cart[existingIdx], ...newItem, quantity: nextQty };
  } else {
    cart.push(newItem);
  }

  window.localStorage.setItem('orca_cart', JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent('orca:add-to-cart', { detail: newItem }));
  window.dispatchEvent(new Event('orca:cart-updated'));
}

export default function ProductDetailClient({
  product,
}: ProductDetailClientProps) {
  const router = useRouter();
  const variants = product.variants;

  const [selectedVariantId, setSelectedVariantId] = useState<number>(
    variants[0]?.id ?? 0,
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [addedNotice, setAddedNotice] = useState<string>('');
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const selectedVariant = useMemo(
    () => variants.find((v) => v.id === selectedVariantId) ?? variants[0],
    [variants, selectedVariantId],
  );

  const uniqueColors = useMemo(
    () => Array.from(new Set(variants.map((v) => v.color))),
    [variants],
  );

  const uniqueConfigs = useMemo(
    () => Array.from(new Set(variants.map((v) => formatVariantConfig(v)))),
    [variants],
  );

  function selectByColor(color: string) {
    if (!selectedVariant) return;
    const target = findVariantByColor(
      variants,
      color,
      formatVariantConfig(selectedVariant),
    );
    if (target) {
      setSelectedVariantId(target.id);
      setQuantity(1);
    }
  }

  function selectByConfig(config: string) {
    if (!selectedVariant) return;
    const target = findVariantByConfig(variants, config, selectedVariant.color);
    if (target) {
      setSelectedVariantId(target.id);
      setQuantity(1);
    }
  }

  if (!selectedVariant) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-slate-600 shadow-xs">
        Sản phẩm hiện chưa có phiên bản khả dụng.
      </div>
    );
  }

  const currentPrice = selectedVariant.price;
  const hasDiscount = product.original_price > currentPrice;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.original_price - currentPrice) / product.original_price) *
          100,
      )
    : 0;
  const inStock = selectedVariant.stock > 0;

  function handleAddToCart() {
    if (!inStock) return;
    addToLocalCart(product, selectedVariant, quantity);
    setAddedNotice('Đã thêm sản phẩm vào giỏ hàng!');
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setAddedNotice(''), 3000);
  }

  function handleBuyNow() {
    if (!inStock) return;
    addToLocalCart(product, selectedVariant, quantity);
    router.push('/cart');
  }

  return (
    <div className="space-y-8">
      {/* Main Bento Product Section */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sticky Image Showcase */}
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-28">
            <div className="card-elevated relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[28px] border border-slate-200/80 bg-gradient-to-br from-[#F6F8FC] via-[#EEF2F7] to-[#E8EEF6]">
              <img
                src={selectedVariant.image_url || product.image_url}
                alt={`${product.name} - ${selectedVariant.color}`}
                className={
                  (selectedVariant.image_url || product.image_url).endsWith('.jpg')
                    ? 'h-full w-full object-cover'
                    : 'max-h-full max-w-full object-contain p-8'
                }
              />
              {discountPercent > 0 && (
                <span className="absolute top-5 left-5 rounded-full bg-gradient-to-r from-rose-600 to-orange-500 px-3.5 py-1 text-xs font-bold text-white shadow-md tabular-nums">
                  Tiết kiệm {discountPercent}%
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Info & Variant Selector Card */}
        <div className="lg:col-span-6">
          <div className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex rounded-full bg-sky-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                {product.brand}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  inStock
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    inStock ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                {inStock
                  ? `Còn hàng (${selectedVariant.stock} sản phẩm)`
                  : 'Tạm hết hàng'}
              </span>
            </div>

            <h1 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-2 text-xs text-slate-500">
              Mã SKU:{' '}
              <strong className="font-mono font-semibold text-slate-800">
                {selectedVariant.sku}
              </strong>
            </div>

            {/* Price Box */}
            <div className="mt-5 flex flex-wrap items-baseline gap-3 rounded-2xl border border-slate-200/80 bg-[#F5F5F7] p-4 sm:p-5">
              <span className="font-display text-3xl font-extrabold text-[#0F172A] tabular-nums">
                {formatVND(currentPrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-slate-400 line-through tabular-nums">
                    {formatVND(product.original_price)}
                  </span>
                  <span className="rounded-full bg-[#E11D48] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
                    -{discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>

            {/* Config selector (RAM / Storage) */}
            <div className="mt-6">
              <div className="text-sm font-semibold text-[#0F172A]">
                Cấu hình (RAM / Bộ nhớ)
              </div>
              <div
                role="group"
                aria-label="Chọn cấu hình"
                className="mt-2.5 flex flex-wrap gap-2.5"
              >
                {uniqueConfigs.map((cfg) => {
                  const isSelected =
                    formatVariantConfig(selectedVariant) === cfg;
                  return (
                    <button
                      key={cfg}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => selectByConfig(cfg)}
                      className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition duration-200 ${
                        isSelected
                          ? 'border-[#0284C7] bg-[#0284C7]/10 text-[#0284C7] ring-2 ring-[#0284C7]/20'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {isSelected && (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {cfg}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color selector */}
            <div className="mt-5">
              <div className="text-sm font-semibold text-[#0F172A]">
                Màu sắc:{' '}
                <span className="font-medium text-[#0284C7]">
                  {selectedVariant.color}
                </span>
              </div>
              <div
                role="group"
                aria-label="Chọn màu sắc"
                className="mt-2.5 flex flex-wrap gap-2.5"
              >
                {uniqueColors.map((color) => {
                  const isSelected = selectedVariant.color === color;
                  const matchesConfig = hasVariantCombination(
                    variants,
                    formatVariantConfig(selectedVariant),
                    color,
                  );
                  return (
                    <button
                      key={color}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => selectByColor(color)}
                      title={
                        matchesConfig
                          ? undefined
                          : 'Màu này thuộc cấu hình khác — nhấn để chuyển phiên bản phù hợp'
                      }
                      className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition duration-200 ${
                        isSelected
                          ? 'border-[#0284C7] bg-[#0284C7]/10 text-[#0284C7] ring-2 ring-[#0284C7]/20'
                          : matchesConfig
                            ? 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            : 'border-dashed border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-300 hover:text-slate-600'
                      }`}
                    >
                      {isSelected && (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="flex min-h-[46px] items-center rounded-xl border border-slate-200 bg-slate-50">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={!inStock || quantity <= 1}
                  className="p-3 text-slate-600 transition hover:text-[#0F172A] disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="min-w-10 text-center text-sm font-bold text-[#0F172A] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  onClick={() =>
                    setQuantity((q) => Math.min(selectedVariant.stock, q + 1))
                  }
                  disabled={!inStock || quantity >= selectedVariant.stock}
                  className="p-3 text-slate-600 transition hover:text-[#0F172A] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock}
                className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#0284C7] bg-white px-5 py-3 text-sm font-bold text-[#0284C7] transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                Thêm vào giỏ
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!inStock}
                className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Zap className="h-4 w-4 text-sky-400" aria-hidden="true" />
                Mua ngay
              </button>
            </div>

            {addedNotice && (
              <div
                role="status"
                aria-live="polite"
                className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {addedNotice}
              </div>
            )}

            {/* Guarantees */}
            <div className="mt-7 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600">
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-[#0284C7]"
                  aria-hidden="true"
                />
                <span>Bảo hành 12 tháng</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600">
                <Truck
                  className="h-4 w-4 shrink-0 text-[#0284C7]"
                  aria-hidden="true"
                />
                <span>Freeship toàn quốc</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600">
                <RefreshCw
                  className="h-4 w-4 shrink-0 text-[#0284C7]"
                  aria-hidden="true"
                />
                <span>Đổi mới 15 ngày</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Specs Table */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="font-display text-xl font-bold text-[#0F172A]">
          Thông số kỹ thuật
        </h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <tbody>
              {Object.entries(product.specs).map(([key, value], idx) => (
                <tr
                  key={key}
                  className={idx % 2 === 0 ? 'bg-[#F5F5F7]/70' : 'bg-white'}
                >
                  <th className="w-1/3 px-5 py-3.5 font-semibold text-slate-600 sm:w-1/4">
                    {key}
                  </th>
                  <td className="px-5 py-3.5 font-medium text-[#0F172A]">
                    {value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
