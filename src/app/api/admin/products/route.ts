import { NextResponse } from 'next/server';
import {
  AdminValidationError,
  createProductWithVariants,
  type AdminProductInput,
} from '@/lib/admin';
import { requireAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import { listProducts } from '@/lib/products';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  const db = getDb();
  const products = listProducts(db, { includeInactive: true });
  return NextResponse.json({ products }, { status: 200 });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  let body: AdminProductInput;
  try {
    body = (await request.json()) as AdminProductInput;
  } catch {
    return NextResponse.json(
      { error: 'Dữ liệu yêu cầu không hợp lệ' },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const product = createProductWithVariants(db, body);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    if (err instanceof AdminValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Không thể tạo sản phẩm mới' },
      { status: 500 },
    );
  }
}
