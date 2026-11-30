import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { getDb } from '@/lib/db';
import { getProductBySlug } from '@/lib/products';
import type { ProductCategory } from '@/lib/types';
import ProductDetailClient from '@/components/ProductDetailClient';

export const dynamic = 'force-dynamic';

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  PHONE: 'Điện thoại',
  LAPTOP: 'Laptop',
  MACBOOK: 'MacBook',
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDb();
  const product = getProductBySlug(db, slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link href="/" className="hover:text-[#0284C7]">
          Trang chủ
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link
          href={`/category/${product.category}`}
          className="hover:text-[#0284C7]"
        >
          {CATEGORY_LABELS[product.category]}
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="font-medium text-[#0F172A]">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />
    </div>
  );
}
