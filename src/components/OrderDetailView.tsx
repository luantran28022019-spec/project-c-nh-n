import {
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Phone,
  Truck,
  User as UserIcon,
  XCircle,
} from 'lucide-react';
import { formatVND } from '@/lib/format';
import type { OrderWithItems } from '@/lib/orders';
import type { OrderStatus, PaymentMethod, PaymentStatus } from '@/lib/types';

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: 'Chờ xác nhận',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  PROCESSING: {
    label: 'Đang xử lý',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  SHIPPING: {
    label: 'Đang giao',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  COMPLETED: {
    label: 'Hoàn thành',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  CANCELLED: {
    label: 'Đã hủy',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export function getPaymentMethodLabel(method: PaymentMethod): string {
  return method === 'VIETQR'
    ? 'Chuyển khoản VietQR'
    : 'Thanh toán khi nhận hàng (COD)';
}

export function getPaymentStatusMeta(status: PaymentStatus): {
  label: string;
  badgeClass: string;
} {
  return status === 'PAID'
    ? {
        label: 'Đã thanh toán',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      }
    : {
        label: 'Chưa thanh toán',
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
      };
}

const STEPPER_STEPS: Array<{
  status: Exclude<OrderStatus, 'CANCELLED'>;
  label: string;
  icon: typeof Clock;
}> = [
  { status: 'PENDING', label: 'Chờ xác nhận', icon: Clock },
  { status: 'PROCESSING', label: 'Đang xử lý', icon: Package },
  { status: 'SHIPPING', label: 'Đang giao', icon: Truck },
  { status: 'COMPLETED', label: 'Hoàn thành', icon: CheckCircle2 },
];

export function formatDateTimeVN(isoString: string): string {
  try {
    const normalized = isoString.includes('T')
      ? isoString
      : isoString.replace(' ', 'T') + 'Z';
    return new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(normalized));
  } catch {
    return isoString;
  }
}

export default function OrderDetailView({ order }: { order: OrderWithItems }) {
  const statusMeta = ORDER_STATUS_META[order.order_status];
  const paymentMeta = getPaymentStatusMeta(order.payment_status);
  const currentStepIdx = STEPPER_STEPS.findIndex(
    (s) => s.status === order.order_status,
  );

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Mã đơn hàng
            </div>
            <h2 className="mt-1 font-mono text-2xl font-bold text-[#0F172A]">
              {order.order_code}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Đặt lúc: {formatDateTimeVN(order.created_at)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
            >
              {statusMeta.label}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-semibold ${paymentMeta.badgeClass}`}
            >
              {paymentMeta.label}
            </span>
          </div>
        </div>

        {/* Visual Status Stepper */}
        {order.order_status === 'CANCELLED' ? (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm font-semibold text-rose-700">
            <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Đơn hàng này đã bị hủy.</span>
          </div>
        ) : (
          <div className="relative mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[22px] right-[12%] left-[12%] hidden h-0.5 bg-slate-200 sm:block"
            />
            {STEPPER_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isCompletedOrCurrent = idx <= currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              return (
                <div
                  key={step.status}
                  className="relative z-10 flex flex-col items-center text-center"
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition ${
                      isCompletedOrCurrent
                        ? 'border-[#0284C7] bg-[#0284C7] text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-400'
                    } ${isCurrent ? 'ring-4 ring-[#0284C7]/20' : ''}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span
                    className={`mt-2.5 text-xs font-semibold sm:text-sm ${
                      isCompletedOrCurrent ? 'text-[#0F172A]' : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Shipping & Payment Info */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h3 className="font-display text-base font-bold text-[#0F172A]">
            Thông tin nhận hàng
          </h3>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="flex items-start gap-2.5">
              <UserIcon
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]"
                aria-hidden="true"
              />
              <span>
                <strong className="text-[#0F172A]">{order.customer_name}</strong>
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]"
                aria-hidden="true"
              />
              <span className="tabular-nums">{order.customer_phone}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]"
                aria-hidden="true"
              />
              <span>{order.shipping_address}</span>
            </div>
            {order.note && (
              <div className="rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-xs text-slate-600">
                Ghi chú: {order.note}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h3 className="font-display text-base font-bold text-[#0F172A]">
            Thông tin thanh toán
          </h3>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="flex items-center gap-2.5">
              <CreditCard
                className="h-4 w-4 shrink-0 text-[#0284C7]"
                aria-hidden="true"
              />
              <span>{getPaymentMethodLabel(order.payment_method)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <span>Trạng thái thanh toán</span>
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${paymentMeta.badgeClass}`}
              >
                {paymentMeta.label}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-base font-bold text-[#0F172A]">
              <span>Tổng cộng</span>
              <span className="font-display text-lg text-[#0284C7] tabular-nums">
                {formatVND(order.total_amount)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Itemized List */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="font-display text-base font-bold text-[#0F172A]">
            Sản phẩm đã đặt ({order.items.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
            >
              <div>
                <div className="font-semibold text-[#0F172A]">
                  {item.product_name}
                </div>
                <div className="mt-0.5 text-xs text-slate-500">
                  Phiên bản: {item.variant_label}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-[#0F172A] tabular-nums">
                  {formatVND(item.unit_price * item.quantity)}
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  {formatVND(item.unit_price)} × {item.quantity}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
