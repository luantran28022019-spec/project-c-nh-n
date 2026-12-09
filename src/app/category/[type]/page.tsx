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
  { title: string; badge: string; description: string }
> = {
  PHONE: {
    title: 'Điện thoại chính hãng',
    badge: 'Smartphone Flagship',
    description:
      'Flagship iPhone, Samsung Galaxy và điện thoại cao cấp chính hãng VN/A.',
  },
  LAPTOP: {
    title: 'Laptop văn phòng & Gaming',
    badge: 'Windows Ultrabook & Gaming',
    description:
      'Laptop mỏng nhẹ, đồ họa và gaming mạnh mẽ từ Dell, ASUS, Lenovo.',
  },
  TABLET: {
    title: 'Tablet chính hãng',
    badge: 'iPad & Android Tablet',
    description:
      'Máy tính bảng iPad Pro, iPad Air, Galaxy Tab và Xiaomi Pad màn hình sắc nét, hiệu năng mạnh mẽ.',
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
      <nav aria-label="Đường dẫn" className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-[#0284C7]">
          Trang chủ
        </Link>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
        <span className="font-semibold text-[#0F172A]">{meta.title}</span>
      </nav>

      {/* Category Bento Banner */}
      <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-[#070E1D] via-[#0F1B33] to-[#0C4A6E] px-7 py-10 text-white shadow-xl sm:px-10">
        <div
          aria-hidden="true"
          className="bg-hero-grid pointer-events-none absolute inset-0 opacity-50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-sky-400/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-200">
              {meta.badge}
            </span>
            <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              {meta.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-200 sm:text-base">
              {meta.description}
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur tabular-nums">
            {products.length} sản phẩm
          </div>
        </div>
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
