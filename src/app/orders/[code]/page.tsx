import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, PackageX } from 'lucide-react';
import OrderDetailView from '@/components/OrderDetailView';
import { getSessionUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { getOrderByCode } from '@/lib/orders';

export const dynamic = 'force-dynamic';

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?redirect=${encodeURIComponent(`/orders/${code}`)}`);
  }

  const db = getDb();
  const order = getOrderByCode(db, code, { id: user.id, role: user.role });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách đơn hàng
        </Link>
      </div>

      {!order ? (
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
            <PackageX className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#0F172A]">
            Không tìm thấy đơn hàng
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Mã đơn hàng <strong className="font-mono">{code}</strong> không tồn tại hoặc bạn không có quyền xem đơn hàng này.
          </p>
        </div>
      ) : (
        <OrderDetailView order={order} />
      )}
    </div>
  );
}
