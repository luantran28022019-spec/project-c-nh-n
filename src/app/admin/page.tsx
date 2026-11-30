import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import AdminDashboardClient from '@/components/AdminDashboardClient';
import { getAdminStats, listAllOrders } from '@/lib/admin';
import { getSessionUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { listProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login?redirect=/admin');
  }

  if (user.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-[#0F172A]">
          Không có quyền truy cập
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Tài khoản của bạn không có quyền quản trị viên để truy cập trang này.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0369A1]"
        >
          Quay về trang chủ
        </Link>
      </div>
    );
  }

  const db = getDb();
  const stats = getAdminStats(db);
  const orders = listAllOrders(db);
  const products = listProducts(db, { includeInactive: true });

  return (
    <AdminDashboardClient
      initialStats={stats}
      initialOrders={orders}
      initialProducts={products}
    />
  );
}
