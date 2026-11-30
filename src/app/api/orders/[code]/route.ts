import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { getOrderByCode } from '@/lib/orders';

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Vui lòng đăng nhập để xem chi tiết đơn hàng' },
      { status: 401 },
    );
  }

  const { code } = await context.params;
  const db = getDb();
  const order = getOrderByCode(db, code, { id: user.id, role: user.role });

  if (!order) {
    return NextResponse.json(
      { error: 'Không tìm thấy đơn hàng' },
      { status: 404 },
    );
  }

  return NextResponse.json({ order }, { status: 200 });
}
