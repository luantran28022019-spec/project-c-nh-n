'use client';

import { useState } from 'react';
import { PackageSearch, Search } from 'lucide-react';
import OrderDetailView from '@/components/OrderDetailView';
import type { OrderWithItems } from '@/lib/orders';

export default function TrackOrderPage() {
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<OrderWithItems | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setOrder(null);
    setLoading(true);

    try {
      const params = new URLSearchParams({
        code: code.trim(),
        phone: phone.trim(),
      });
      const res = await fetch(`/api/orders/track?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = (await res.json()) as {
        order?: OrderWithItems;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setError(
          data.error ||
            'Không tìm thấy đơn hàng khớp với mã đơn và số điện thoại.',
        );
        setLoading(false);
        return;
      }

      setOrder(data.order);
      setLoading(false);
    } catch {
      setError('Không thể kết nối máy chủ. Vui lòng thử lại.');
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0284C7]/10 text-[#0284C7]">
          <PackageSearch className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-display mt-4 text-2xl font-bold text-[#0F172A] sm:text-3xl">
          Tra cứu đơn hàng
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Nhập mã đơn hàng và số điện thoại đặt hàng để kiểm tra trạng thái giao nhận.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mx-auto mt-8 max-w-2xl rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-7"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="track-code"
              className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
            >
              Mã đơn hàng
            </label>
            <input
              id="track-code"
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ví dụ: ORCA-20261130-A1B2"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
            />
          </div>

          <div>
            <label
              htmlFor="track-phone"
              className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
            >
              Số điện thoại
            </label>
            <input
              id="track-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ví dụ: 0901234567"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0284C7] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#0369A1] disabled:opacity-60"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          {loading ? 'Đang tra cứu...' : 'Tra cứu đơn hàng'}
        </button>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            {error}
          </div>
        )}
      </form>

      {order && (
        <div className="mt-8">
          <OrderDetailView order={order} />
        </div>
      )}
    </div>
  );
}
