import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getProductBySlug } from '@/lib/products';

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const db = getDb();
  const product = getProductBySlug(db, slug);

  if (!product) {
    return NextResponse.json(
      { error: 'Không tìm thấy sản phẩm' },
      { status: 404 },
    );
  }

  return NextResponse.json({ product });
}
