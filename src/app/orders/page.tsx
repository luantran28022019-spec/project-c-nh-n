import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, Package } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { formatVND } from '@/lib/format';
import { listUserOrders } from '@/lib/orders';
import {
  formatDateTimeVN,
  getPaymentMethodLabel,
  getPaymentStatusMeta,
  ORDER_STATUS_META,
} from '@/components/OrderDetailView';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login?redirect=/orders');
  }

  const db = getDb();
  const orders = listUserOrders(db, user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Đơn hàng của tôi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Theo dõi lịch sử mua hàng và trạng thái giao nhận tại Orca
          </p>
        </div>
        <Link
          href="/track"
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
        >
          Tra cứu theo mã đơn
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F5F7] text-slate-400">
            <Package className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-4 text-xl font-bold text-[#0F172A]">
            Bạn chưa có đơn hàng nào
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Khám phá các sản phẩm công nghệ chính hãng để bắt đầu đặt hàng.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0284C7] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0369A1]"
          >
            Mua sắm ngay
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusMeta = ORDER_STATUS_META[order.order_status];
            const paymentMeta = getPaymentStatusMeta(order.payment_status);

            return (
              <Link
                key={order.id}
                href={`/orders/${order.order_code}`}
                className="block rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-[#0284C7]/50 hover:shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-base font-bold text-[#0F172A]">
                        {order.order_code}
                      </span>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${paymentMeta.badgeClass}`}
                      >
                        {paymentMeta.label}
                      </span>
                    </div>
                    <div className="mt-1.5 text-xs text-slate-500">
                      Đặt lúc: {formatDateTimeVN(order.created_at)} •{' '}
                      {getPaymentMethodLabel(order.payment_method)}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-base font-extrabold text-[#0284C7] tabular-nums">
                        {formatVND(order.total_amount)}
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums">
                        {order.items.length} sản phẩm
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
