import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { trackOrder } from '@/lib/orders';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code')?.trim() ?? '';
  const phone = searchParams.get('phone')?.trim() ?? '';

  if (!code || !phone) {
    return NextResponse.json(
      { error: 'Vui lòng nhập đầy đủ mã đơn hàng và số điện thoại' },
      { status: 400 },
    );
  }

  const db = getDb();
  const order = trackOrder(db, code, phone);

  if (!order) {
    return NextResponse.json(
      { error: 'Không tìm thấy đơn hàng khớp với mã đơn và số điện thoại' },
      { status: 404 },
    );
  }

  return NextResponse.json({ order }, { status: 200 });
}
