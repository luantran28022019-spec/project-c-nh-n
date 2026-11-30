import { NextResponse } from 'next/server';
import { AdminValidationError, listAllOrders } from '@/lib/admin';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import type { OrderStatus } from '@/lib/types';

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get('status')?.trim();

  try {
    const db = getDb();
    const orders = listAllOrders(
      db,
      statusParam ? (statusParam as OrderStatus) : undefined,
    );
    return NextResponse.json({ orders }, { status: 200 });
  } catch (err) {
    if (err instanceof AdminValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Không thể tải danh sách đơn hàng' },
      { status: 500 },
    );
  }
}
