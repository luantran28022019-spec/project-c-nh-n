import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { getDb } from '@/lib/db';
import { listBrands, listProducts } from '@/lib/products';
import type { ProductCategory } from '@/lib/types';
import CatalogSection from '@/components/CatalogSection';

export const dynamic = 'force-dynamic';

const CATEGORY_META: Record<
  ProductCategory,
  { title: string; description: string }
> = {
  PHONE: {
    title: 'Điện thoại chính hãng',
    description:
      'Flagship iPhone, Samsung Galaxy và điện thoại cao cấp chính hãng VN/A.',
  },
  LAPTOP: {
    title: 'Laptop văn phòng & Gaming',
    description:
      'Laptop mỏng nhẹ, đồ họa và gaming mạnh mẽ từ Dell, ASUS, Lenovo.',
  },
  MACBOOK: {
    title: 'MacBook chính hãng Apple',
    description:
      'MacBook Air và MacBook Pro chip Apple Silicon hiệu năng vượt trội.',
  },
};

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const upperType = type.toUpperCase() as ProductCategory;

  if (!CATEGORY_META[upperType]) {
    notFound();
  }

  const db = getDb();
  const products = listProducts(db, { category: upperType });
  const brands = listBrands(db, upperType);
  const meta = CATEGORY_META[upperType];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/" className="hover:text-[#0284C7]">
          Trang chủ
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="font-medium text-[#0F172A]">{meta.title}</span>
      </nav>

      {/* Category Header */}
      <div className="rounded-3xl bg-[#0F172A] px-6 py-10 text-white sm:px-10">
        <h1 className="text-3xl font-bold">{meta.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
          {meta.description}
        </p>
      </div>

      {/* Filtered Catalog */}
      <CatalogSection
        initialProducts={products}
        brands={brands}
        lockedCategory={upperType}
        title={`Danh sách ${meta.title.toLowerCase()}`}
      />
    </div>
  );
}
