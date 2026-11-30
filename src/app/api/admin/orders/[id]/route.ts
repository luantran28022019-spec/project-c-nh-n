import { NextResponse } from 'next/server';
import { AdminValidationError, updateOrderStatus } from '@/lib/admin';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import type { OrderStatus, PaymentStatus } from '@/lib/types';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const { id } = await context.params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json(
      { error: 'Mã đơn hàng không hợp lệ' },
      { status: 400 },
    );
  }

  let body: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus };
  try {
    body = (await request.json()) as {
      orderStatus?: OrderStatus;
      paymentStatus?: PaymentStatus;
    };
  } catch {
    return NextResponse.json(
      { error: 'Dữ liệu yêu cầu không hợp lệ' },
      { status: 400 },
    );
  }

  if (!body.orderStatus) {
    return NextResponse.json(
      { error: 'Thiếu trạng thái đơn hàng' },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const updated = updateOrderStatus(
      db,
      orderId,
      body.orderStatus,
      body.paymentStatus,
    );
    if (!updated) {
      return NextResponse.json(
        { error: 'Không tìm thấy đơn hàng' },
        { status: 404 },
      );
    }
    return NextResponse.json({ order: updated }, { status: 200 });
  } catch (err) {
    if (err instanceof AdminValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Không thể cập nhật trạng thái đơn hàng' },
      { status: 500 },
    );
  }
}
