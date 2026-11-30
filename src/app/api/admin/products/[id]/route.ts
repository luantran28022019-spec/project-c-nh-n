import { NextResponse } from 'next/server';
import {
  AdminValidationError,
  updateProductWithVariants,
  type AdminProductInput,
} from '@/lib/admin';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json(
      { error: 'ID sản phẩm không hợp lệ' },
      { status: 400 },
    );
  }

  let body: Partial<AdminProductInput> & { isActive?: boolean };
  try {
    body = (await request.json()) as Partial<AdminProductInput> & {
      isActive?: boolean;
    };
  } catch {
    return NextResponse.json(
      { error: 'Dữ liệu yêu cầu không hợp lệ' },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const product = updateProductWithVariants(db, productId, body);
    if (!product) {
      return NextResponse.json(
        { error: 'Không tìm thấy sản phẩm' },
        { status: 404 },
      );
    }
    return NextResponse.json({ product }, { status: 200 });
  } catch (err) {
    if (err instanceof AdminValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Không thể cập nhật sản phẩm' },
      { status: 500 },
    );
  }
}
