'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  QrCode,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatVND } from '@/lib/format';
import type { PaymentMethod, PublicUser } from '@/lib/types';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, hydrated, clearCart } = useCart();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [vietqrPaid, setVietqrPaid] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const errorAlertRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    async function loadMe() {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        const data = (await res.json()) as { user: PublicUser | null };
        if (!active) return;

        if (!data.user) {
          router.replace('/login?redirect=/checkout');
          return;
        }

        setCustomerName(data.user.name || '');
        setCustomerPhone(data.user.phone || '');
        setShippingAddress(data.user.address || '');
        setCheckingAuth(false);
      } catch {
        if (active) {
          router.replace('/login?redirect=/checkout');
        }
      }
    }
    loadMe();
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (error && errorAlertRef.current) {
      errorAlertRef.current.focus();
    }
  }, [error]);

  async function copyAccountNumber() {
    try {
      await navigator.clipboard.writeText('1029384756');
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 2000);
    } catch {
      // Clipboard unavailable in some environments
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) {
      setError('Giỏ hàng đang trống');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          shippingAddress,
          note,
          paymentMethod,
          markPaid: paymentMethod === 'VIETQR' && vietqrPaid,
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await res.json()) as {
        order?: { order_code: string };
        error?: string;
      };

      if (res.status === 401) {
        router.replace('/login?redirect=/checkout');
        return;
      }

      if (!res.ok || !data.order) {
        setError(data.error || 'Đặt hàng thất bại. Vui lòng thử lại.');
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/orders/${data.order.order_code}`);
    } catch {
      setError('Không thể kết nối máy chủ. Vui lòng thử lại.');
      setSubmitting(false);
    }
  }

  if (checkingAuth || !hydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-500">
        Đang kiểm tra thông tin tài khoản và giỏ hàng...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-12 shadow-xs">
          <h1 className="font-display text-2xl font-bold text-[#0F172A]">
            Giỏ hàng của bạn đang trống
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Vui lòng thêm sản phẩm vào giỏ trước khi tiến hành thanh toán.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[#0284C7] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0369A1]"
          >
            Quay lại cửa hàng
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Progress Steps */}
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold">
        <Link
          href="/cart"
          className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600 hover:border-[#0284C7] hover:text-[#0284C7]"
        >
          1. Giỏ hàng
        </Link>
        <span aria-hidden="true" className="text-slate-400">
          →
        </span>
        <span className="rounded-full bg-[#0F172A] px-3 py-1 text-white">
          2. Thanh toán &amp; Giao hàng
        </span>
        <span aria-hidden="true" className="text-slate-400">
          →
        </span>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-500">
          3. Hoàn tất
        </span>
      </div>

      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
          Thanh toán đơn hàng
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Vui lòng kiểm tra thông tin giao hàng và chọn phương thức thanh toán phù hợp.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
        {/* Left: Shipping + Payment */}
        <div className="space-y-6 lg:col-span-2">
          {error && (
            <div
              ref={errorAlertRef}
              role="alert"
              tabIndex={-1}
              className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm font-semibold text-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              {error}
            </div>
          )}

          {/* Shipping Info */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-7">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Thông tin giao hàng
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="customerName"
                  className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
                >
                  Họ và tên người nhận *
                </label>
                <input
                  id="customerName"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nguyễn Văn An"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="customerPhone"
                  className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
                >
                  Số điện thoại *
                </label>
                <input
                  id="customerPhone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0901234567"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="shippingAddress"
                  className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
                >
                  Địa chỉ giao hàng *
                </label>
                <input
                  id="shippingAddress"
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="note"
                  className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
                >
                  Ghi chú đơn hàng (tùy chọn)
                </label>
                <textarea
                  id="note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: Giao hàng trong giờ hành chính..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-7">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Phương thức thanh toán
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={paymentMethod === 'COD'}
                onClick={() => setPaymentMethod('COD')}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition duration-200 ${
                  paymentMethod === 'COD'
                    ? 'border-[#0284C7] bg-[#0284C7]/5 ring-2 ring-[#0284C7]/20'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Truck
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#0284C7]"
                  aria-hidden="true"
                />
                <div>
                  <div className="font-bold text-[#0F172A]">
                    Thanh toán khi nhận hàng (COD)
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Kiểm tra sản phẩm trước khi thanh toán cho shipper.
                  </div>
                </div>
              </button>

              <button
                type="button"
                aria-pressed={paymentMethod === 'VIETQR'}
                onClick={() => setPaymentMethod('VIETQR')}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition duration-200 ${
                  paymentMethod === 'VIETQR'
                    ? 'border-[#0284C7] bg-[#0284C7]/5 ring-2 ring-[#0284C7]/20'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <QrCode
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#0284C7]"
                  aria-hidden="true"
                />
                <div>
                  <div className="font-bold text-[#0F172A]">
                    Chuyển khoản VietQR
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Quét mã QR ngân hàng nhanh chóng, xác nhận tức thì.
                  </div>
                </div>
              </button>
            </div>

            {/* Simulated VietQR Transfer Box */}
            {paymentMethod === 'VIETQR' && (
              <div className="mt-5 rounded-2xl border border-sky-200 bg-sky-50/70 p-5">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="flex h-36 w-36 shrink-0 flex-col items-center justify-center rounded-2xl border border-sky-200 bg-white p-3 text-center shadow-xs">
                    <QrCode className="h-20 w-20 text-[#0F172A]" aria-hidden="true" />
                    <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#0284C7]">
                      VietQR Orca
                    </span>
                  </div>
                  <div className="flex-1 space-y-2 text-sm text-slate-700">
                    <div className="font-display text-base font-bold text-[#0F172A]">
                      Thông tin chuyển khoản ngân hàng
                    </div>
                    <div>
                      Ngân hàng: <strong>Vietcombank (VCB)</strong>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span>Số tài khoản:</span>
                      <strong className="font-mono text-[#0F172A]">
                        1029384756
                      </strong>
                      <button
                        type="button"
                        onClick={copyAccountNumber}
                        className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0284C7] hover:bg-sky-50"
                      >
                        {copiedAccount ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Đã chép
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            Sao chép
                          </>
                        )}
                      </button>
                    </div>
                    <div>
                      Chủ tài khoản: <strong>CONG TY TNHH ORCA TECH</strong>
                    </div>
                    <div>
                      Số tiền:{' '}
                      <strong className="text-[#0284C7] tabular-nums">
                        {formatVND(subtotal)}
                      </strong>
                    </div>
                    <div>
                      Nội dung CK:{' '}
                      <strong className="font-mono text-[#0F172A]">
                        ORCA {customerPhone || 'THANHTOAN'}
                      </strong>
                    </div>

                    <label className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-sky-300 bg-white px-3.5 py-2 text-sm font-semibold text-[#0F172A]">
                      <input
                        type="checkbox"
                        checked={vietqrPaid}
                        onChange={(e) => setVietqrPaid(e.target.checked)}
                        className="h-4 w-4 accent-[#0284C7]"
                      />
                      <span>Tôi đã chuyển khoản</span>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Đơn hàng của bạn ({items.length})
            </h2>

            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto border-t border-slate-100 pt-4">
              {items.map((item) => (
                <div
                  key={item.variantId}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[#0F172A]">
                      {item.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {item.variantLabel} × {item.quantity}
                    </div>
                  </div>
                  <div className="shrink-0 font-bold text-[#0F172A] tabular-nums">
                    {formatVND(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Tạm tính</span>
                <span className="tabular-nums">{formatVND(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Phí vận chuyển</span>
                <span className="font-semibold text-emerald-600">Miễn phí</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-[#0F172A]">
                <span>Tổng thanh toán</span>
                <span className="font-display text-xl text-[#0284C7] tabular-nums">
                  {formatVND(subtotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#0284C7] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0369A1] disabled:opacity-60"
            >
              {paymentMethod === 'VIETQR' && vietqrPaid ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <CreditCard className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? 'Đang xử lý đơn hàng...' : 'Xác nhận đặt hàng'}
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span>Bảo hành chính hãng &amp; đổi trả trong 15 ngày</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
