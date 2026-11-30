import Link from 'next/link';
import { ArrowRight, Laptop, ShieldCheck, Smartphone, Truck } from 'lucide-react';
import { getDb } from '@/lib/db';
import { listBrands, listProducts } from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import CatalogSection from '@/components/CatalogSection';

export const dynamic = 'force-dynamic';

interface HomePageProps {
  searchParams: Promise<{ search?: string }>;
}

const CATEGORY_CARDS = [
  {
    type: 'PHONE',
    title: 'Điện thoại',
    subtitle: 'iPhone 16 Series, Galaxy S25, flagship chính hãng',
    icon: Smartphone,
    accent: 'from-sky-500 to-cyan-600',
  },
  {
    type: 'LAPTOP',
    title: 'Laptop',
    subtitle: 'Ultrabook mỏng nhẹ, Laptop Gaming hiệu năng cao',
    icon: Laptop,
    accent: 'from-slate-700 to-slate-900',
  },
  {
    type: 'MACBOOK',
    title: 'MacBook',
    subtitle: 'MacBook Air M3, MacBook Pro M4 chính hãng Apple VN',
    icon: Laptop,
    accent: 'from-blue-600 to-indigo-700',
  },
];

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedSearchParams = await searchParams;
  const initialSearch = (resolvedSearchParams.search ?? '').trim();

  const db = getDb();
  const allProducts = listProducts(db, {
    search: initialSearch || undefined,
  });
  const featuredProducts = listProducts(db, {}).filter(
    (p) => p.is_featured === 1,
  );
  const brands = listBrands(db);

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-slate-900 to-[#0284C7] px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
        <div className="max-w-2xl space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-sky-200 backdrop-blur">
            Orca Store • Chính hãng 100%
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Công nghệ đỉnh cao cho công việc & cuộc sống
          </h1>
          <p className="text-base leading-relaxed text-slate-200 sm:text-lg">
            Khám phá bộ sưu tập Điện thoại, Laptop và MacBook mới nhất với mức
            giá cạnh tranh, trả góp linh hoạt và giao hàng siêu tốc toàn quốc.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="#catalog"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-500"
            >
              Khám phá ngay
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/track"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Tra cứu đơn hàng
            </Link>
          </div>

          <div className="flex flex-wrap gap-6 pt-4 text-xs text-slate-300 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-sky-300" />
              Bảo hành chính hãng 12 tháng
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-sky-300" />
              Miễn phí vận chuyển toàn quốc
            </span>
          </div>
        </div>
      </section>

      {/* 3 Category Cards */}
      <section className="grid gap-5 md:grid-cols-3">
        {CATEGORY_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.type}
              href={`/category/${card.type}`}
              className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#0284C7]/50 hover:shadow-md"
            >
              <div className="space-y-1.5 pr-4">
                <h2 className="text-lg font-bold text-[#0F172A] group-hover:text-[#0284C7]">
                  {card.title}
                </h2>
                <p className="text-sm text-slate-500">{card.subtitle}</p>
              </div>
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${card.accent} text-white shadow-sm`}
              >
                <Icon className="h-6 w-6" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Featured Products */}
      {!initialSearch && featuredProducts.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#0F172A]">
                Sản phẩm nổi bật
              </h2>
              <p className="text-sm text-slate-500">
                Những mẫu máy được ưa chuộng nhất tại Orca
              </p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Full Interactive Catalog */}
      <div id="catalog">
        <CatalogSection
          initialProducts={allProducts}
          brands={brands}
          initialSearch={initialSearch}
          title={
            initialSearch
              ? `Kết quả tìm kiếm cho "${initialSearch}"`
              : 'Tất cả sản phẩm'
          }
        />
      </div>
    </div>
  );
}
