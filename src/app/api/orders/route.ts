import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import {
  createOrder,
  listUserOrders,
  OrderValidationError,
  type CreateOrderInput,
} from '@/lib/orders';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Vui lòng đăng nhập để xem đơn hàng' },
      { status: 401 },
    );
  }

  const db = getDb();
  const orders = listUserOrders(db, user.id);
  return NextResponse.json({ orders }, { status: 200 });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: 'Vui lòng đăng nhập để đặt hàng' },
      { status: 401 },
    );
  }

  let body: Partial<CreateOrderInput>;
  try {
    body = (await request.json()) as Partial<CreateOrderInput>;
  } catch {
    return NextResponse.json(
      { error: 'Dữ liệu yêu cầu không hợp lệ' },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const order = createOrder(db, user.id, {
      customerName: String(body.customerName ?? ''),
      customerPhone: String(body.customerPhone ?? ''),
      shippingAddress: String(body.shippingAddress ?? ''),
      note: body.note ? String(body.note) : '',
      paymentMethod: body.paymentMethod === 'VIETQR' ? 'VIETQR' : 'COD',
      markPaid: Boolean(body.markPaid),
      items: Array.isArray(body.items)
        ? body.items.map((item) => ({
            variantId: Number(item?.variantId),
            quantity: Number(item?.quantity),
          }))
        : [],
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof OrderValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Không thể tạo đơn hàng. Vui lòng thử lại.' },
      { status: 500 },
    );
  }
}
