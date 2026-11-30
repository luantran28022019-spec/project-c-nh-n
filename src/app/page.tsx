import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Headphones,
  Laptop,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
} from 'lucide-react';
import { getDb } from '@/lib/db';
import { formatVND } from '@/lib/format';
import { listBrands, listProducts } from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import CatalogSection from '@/components/CatalogSection';

export const dynamic = 'force-dynamic';

interface HomePageProps {
  searchParams: Promise<{ search?: string }>;
}

const CATEGORY_CARDS = [
  {
    type: 'PHONE' as const,
    title: 'Điện thoại',
    subtitle: 'iPhone 16 Series, Galaxy S24 Ultra, flagship chính hãng',
    icon: Smartphone,
    iconBg: 'bg-sky-50 text-[#0284C7] border-sky-200/80',
  },
  {
    type: 'LAPTOP' as const,
    title: 'Laptop',
    subtitle: 'Ultrabook OLED mỏng nhẹ, Laptop Gaming RTX hiệu năng cao',
    icon: Laptop,
    iconBg: 'bg-slate-100 text-[#0F172A] border-slate-200',
  },
  {
    type: 'MACBOOK' as const,
    title: 'MacBook',
    subtitle: 'MacBook Air M3 & MacBook Pro M4 chính hãng Apple VN',
    icon: Cpu,
    iconBg: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  },
];

const VALUE_PROPS = [
  {
    icon: ShieldCheck,
    title: 'Chính hãng 100%',
    desc: 'Bảo hành chuẩn hãng 12 tháng toàn quốc',
  },
  {
    icon: Truck,
    title: 'Giao hỏa tốc 2H',
    desc: 'Miễn phí vận chuyển cho mọi đơn hàng',
  },
  {
    icon: RefreshCw,
    title: 'Đổi trả 15 ngày',
    desc: '1 đổi 1 nhanh chóng nếu có lỗi nhà sản xuất',
  },
  {
    icon: Headphones,
    title: 'Hỗ trợ 24/7',
    desc: 'Tư vấn cấu hình chuẩn nhu cầu thực tế',
  },
];

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedSearchParams = await searchParams;
  const initialSearch = (resolvedSearchParams.search ?? '').trim();

  const db = getDb();
  const allProducts = listProducts(db, {
    search: initialSearch || undefined,
  });
  const catalogForCounts = initialSearch ? listProducts(db, {}) : allProducts;
  const featuredProducts = catalogForCounts.filter((p) => p.is_featured === 1);
  const brands = listBrands(db);

  const countByCategory = {
    PHONE: catalogForCounts.filter((p) => p.category === 'PHONE').length,
    LAPTOP: catalogForCounts.filter((p) => p.category === 'LAPTOP').length,
    MACBOOK: catalogForCounts.filter((p) => p.category === 'MACBOOK').length,
  };

  const spotlightItems = featuredProducts.slice(0, 2);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      {/* Bento Hero Showcase */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Primary Hero Card (2/3 width) */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#0F172A] to-[#075985] px-7 py-10 text-white shadow-xl sm:px-11 sm:py-12 lg:col-span-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#0284C7]/30 blur-3xl"
          />

          <div className="relative space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-sky-200 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              Orca Store • Chính hãng 100%
            </span>

            <h1 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
              Công nghệ đỉnh cao cho công việc &amp; cuộc sống
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Khám phá bộ sưu tập Điện thoại, Laptop và MacBook mới nhất với cấu
              hình chuẩn xác, giá minh bạch và giao hàng siêu tốc toàn quốc.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#catalog"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0284C7] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-sky-500"
              >
                Khám phá ngay
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/track"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Tra cứu đơn hàng
              </Link>
            </div>
          </div>

          <div className="relative mt-8 flex flex-wrap gap-6 border-t border-white/15 pt-5 text-xs text-slate-200 sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-sky-300" aria-hidden="true" />
              Bảo hành chính hãng 12 tháng
            </span>
            <span className="inline-flex items-center gap-2">
              <Truck className="h-4 w-4 text-sky-300" aria-hidden="true" />
              Miễn phí vận chuyển toàn quốc
            </span>
          </div>
        </div>

        {/* Secondary Bento Spotlight Tiles (1/3 width) */}
        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          {spotlightItems.map((item, idx) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="group flex items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-[#0284C7]/40 hover:shadow-lg"
            >
              <div className="min-w-0 flex-1">
                <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                  {idx === 0 ? 'Bán chạy nhất' : 'Lựa chọn hàng đầu'}
                </span>
                <h2 className="font-display mt-2 truncate text-lg font-bold text-[#0F172A] transition group-hover:text-[#0284C7]">
                  {item.name}
                </h2>
                <div className="mt-1 text-base font-extrabold text-[#0284C7] tabular-nums">
                  Từ {formatVND(item.base_price)}
                </div>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 group-hover:text-[#0F172A]">
                  Xem cấu hình
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>

              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-[#F5F5F7] p-2.5">
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3 Bento Category Cards */}
      <section aria-label="Danh mục nổi bật" className="grid gap-5 md:grid-cols-3">
        {CATEGORY_CARDS.map((card) => {
          const Icon = card.icon;
          const count = countByCategory[card.type];
          return (
            <Link
              key={card.type}
              href={`/category/${card.type}`}
              className="group flex items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-[#0284C7]/40 hover:shadow-lg"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg font-bold text-[#0F172A] transition group-hover:text-[#0284C7]">
                    {card.title}
                  </h2>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 tabular-nums">
                    {count}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-500">
                  {card.subtitle}
                </p>
              </div>
              <div
                className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border transition duration-200 group-hover:scale-105 ${card.iconBg}`}
              >
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Featured Products */}
      {!initialSearch && featuredProducts.length > 0 && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Sản phẩm nổi bật
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Những mẫu flagship được khách hàng Orca tin chọn nhiều nhất
              </p>
            </div>
            <a
              href="#catalog"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0284C7] hover:underline"
            >
              Xem toàn bộ ({catalogForCounts.length})
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Trust & Benefits Bento Strip */}
      <section
        aria-label="Cam kết dịch vụ Orca"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {VALUE_PROPS.map((prop) => {
          const Icon = prop.icon;
          return (
            <div
              key={prop.title}
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-sm font-bold text-[#0F172A]">
                  {prop.title}
                </div>
                <div className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  {prop.desc}
                </div>
              </div>
            </div>
          );
        })}
      </section>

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
