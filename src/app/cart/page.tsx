'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Minus,
  Plus,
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
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] sm:text-3xl">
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
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Đang tải dữ liệu giỏ hàng...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#0F172A]">
            Giỏ hàng đang trống
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Hãy khám phá các sản phẩm điện thoại, laptop và MacBook chính hãng tại Orca.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0369A1]"
          >
            Khám phá sản phẩm
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div
                key={item.variantId}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <Link
                  href={item.slug ? `/products/${item.slug}` : '/'}
                  className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 p-2"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <ShoppingBag className="h-8 w-8 text-slate-300" />
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    href={item.slug ? `/products/${item.slug}` : '/'}
                    className="font-bold text-[#0F172A] hover:text-[#0284C7]"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Phiên bản: {item.variantLabel}
                  </p>
                  <div className="mt-2 text-base font-bold text-[#0284C7]">
                    {formatVND(item.price)}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      aria-label="Giảm số lượng"
                      onClick={() =>
                        updateQuantity(item.variantId, item.quantity - 1)
                      }
                      className="p-2 text-slate-600 transition hover:text-[#0F172A] cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold text-[#0F172A]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Tăng số lượng"
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        updateQuantity(item.variantId, item.quantity + 1)
                      }
                      className="p-2 text-slate-600 transition hover:text-[#0F172A] disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="min-w-[110px] text-right">
                    <div className="text-sm font-bold text-[#0F172A]">
                      {formatVND(item.price * item.quantity)}
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label="Xóa sản phẩm"
                    onClick={() => removeItem(item.variantId)}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Box */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-[#0F172A]">
                Tóm tắt đơn hàng
              </h2>

              <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Số lượng sản phẩm</span>
                  <span className="font-medium text-slate-900">
                    {totalCount}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Tạm tính</span>
                  <span className="font-medium text-slate-900">
                    {formatVND(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Phí vận chuyển</span>
                  <span className="font-medium text-emerald-600">Miễn phí</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-base font-bold text-[#0F172A]">
                  <span>Tổng cộng</span>
                  <span className="text-lg text-[#0284C7]">
                    {formatVND(subtotal)}
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Tiến hành thanh toán
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
