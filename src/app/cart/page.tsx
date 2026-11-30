'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatVND } from '@/lib/format';

export default function CartPage() {
  const { items, totalCount, subtotal, hydrated, updateQuantity, removeItem } =
    useCart();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Progress Steps */}
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className="rounded-full bg-[#0F172A] px-3 py-1 text-white">
          1. Giỏ hàng
        </span>
        <span aria-hidden="true" className="text-slate-400">
          →
        </span>
        <span className="rounded-full bg-white px-3 py-1 text-slate-500 border border-slate-200">
          2. Thanh toán &amp; Giao hàng
        </span>
        <span aria-hidden="true" className="text-slate-400">
          →
        </span>
        <span className="rounded-full bg-white px-3 py-1 text-slate-500 border border-slate-200">
          3. Hoàn tất
        </span>
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Giỏ hàng của bạn
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {hydrated
              ? `Hiện có ${totalCount} sản phẩm trong giỏ hàng`
              : 'Đang tải giỏ hàng...'}
          </p>
        </div>
        <Link
          href="/"
          className="text-sm font-semibold text-[#0284C7] hover:underline"
        >
          ← Tiếp tục mua sắm
        </Link>
      </div>

      {!hydrated ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-xs">
          Đang tải dữ liệu giỏ hàng...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F5F7] text-slate-400">
            <ShoppingBag className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-4 text-xl font-bold text-[#0F172A]">
            Giỏ hàng đang trống
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Hãy khám phá các sản phẩm điện thoại, laptop và MacBook chính hãng tại Orca.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0284C7] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0369A1]"
          >
            Khám phá sản phẩm
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div
                key={item.variantId}
                className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-slate-300 sm:flex-row sm:items-center sm:p-5"
              >
                <Link
                  href={item.slug ? `/products/${item.slug}` : '/'}
                  className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-[#F5F5F7] p-2.5"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <ShoppingBag className="h-8 w-8 text-slate-300" aria-hidden="true" />
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    href={item.slug ? `/products/${item.slug}` : '/'}
                    className="font-display text-base font-bold text-[#0F172A] transition hover:text-[#0284C7]"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    Phiên bản: {item.variantLabel}
                  </p>
                  <div className="mt-2 text-base font-bold text-[#0284C7] tabular-nums">
                    {formatVND(item.price)}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      aria-label={`Giảm số lượng ${item.name}`}
                      onClick={() =>
                        updateQuantity(item.variantId, item.quantity - 1)
                      }
                      className="p-2.5 text-slate-600 transition hover:text-[#0F172A]"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-bold text-[#0F172A] tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Tăng số lượng ${item.name}`}
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        updateQuantity(item.variantId, item.quantity + 1)
                      }
                      className="p-2.5 text-slate-600 transition hover:text-[#0F172A] disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="min-w-[115px] text-right">
                    <div className="text-sm font-extrabold text-[#0F172A] tabular-nums">
                      {formatVND(item.price * item.quantity)}
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label={`Xóa ${item.name}`}
                    onClick={() => removeItem(item.variantId)}
                    className="rounded-xl p-2.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Box */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-[#0F172A]">
                Tóm tắt đơn hàng
              </h2>

              <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Số lượng sản phẩm</span>
                  <span className="font-semibold text-[#0F172A] tabular-nums">
                    {totalCount}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Tạm tính</span>
                  <span className="font-semibold text-[#0F172A] tabular-nums">
                    {formatVND(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Phí vận chuyển</span>
                  <span className="font-semibold text-emerald-600">Miễn phí</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-base font-bold text-[#0F172A]">
                  <span>Tổng cộng</span>
                  <span className="font-display text-xl text-[#0284C7] tabular-nums">
                    {formatVND(subtotal)}
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
              >
                Tiến hành thanh toán
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>Chính hãng 100% • Giao nhanh toàn quốc</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
