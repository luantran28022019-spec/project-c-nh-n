import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Headphones,
  Laptop,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  Truck,
  Zap,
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
    subtitle: 'iPhone 16 Series, Galaxy S24 Ultra, Z Flip6 & Xiaomi 14 Ultra',
    icon: Smartphone,
    previewImage: '/images/products/iphone-16-pro-max.jpg',
    cardBg: 'from-sky-50/90 via-white to-white hover:border-sky-400/60',
    pillClass: 'bg-sky-500/10 text-sky-700',
    accentText: 'group-hover:text-[#0284C7]',
  },
  {
    type: 'LAPTOP' as const,
    title: 'Laptop',
    subtitle: 'Ultrabook OLED mỏng nhẹ, Dell XPS, ThinkPad & Gaming RTX',
    icon: Laptop,
    previewImage: '/images/products/dell-xps-13.jpg',
    cardBg: 'from-slate-100/90 via-white to-white hover:border-slate-400/60',
    pillClass: 'bg-slate-900/10 text-slate-800',
    accentText: 'group-hover:text-[#0F172A]',
  },
  {
    type: 'TABLET' as const,
    title: 'Tablet',
    subtitle: 'iPad Pro M4, iPad Air M2, Galaxy Tab S10 Ultra & Xiaomi Pad',
    icon: Tablet,
    previewImage: '/images/products/ipad-pro-m4-13.jpg',
    cardBg: 'from-indigo-50/90 via-white to-white hover:border-indigo-400/60',
    pillClass: 'bg-indigo-500/10 text-indigo-700',
    accentText: 'group-hover:text-indigo-700',
  },
];

const VALUE_PROPS = [
  {
    icon: ShieldCheck,
    title: 'Chính hãng 100%',
    desc: 'Nguyên seal VN/A, bảo hành chuẩn hãng 12 tháng toàn quốc',
    iconClass: 'from-sky-500 to-blue-600 text-white shadow-sky-500/25',
  },
  {
    icon: Truck,
    title: 'Giao hỏa tốc 2H',
    desc: 'Miễn phí vận chuyển nhanh nội thành & toàn quốc',
    iconClass: 'from-indigo-500 to-violet-600 text-white shadow-indigo-500/25',
  },
  {
    icon: RefreshCw,
    title: 'Đổi trả 15 ngày',
    desc: '1 đổi 1 siêu tốc nếu phát sinh lỗi nhà sản xuất',
    iconClass: 'from-emerald-500 to-teal-600 text-white shadow-emerald-500/25',
  },
  {
    icon: Headphones,
    title: 'Chuyên gia 24/7',
    desc: 'Tư vấn cấu hình chuẩn nhu cầu làm việc & giải trí',
    iconClass: 'from-amber-500 to-orange-600 text-white shadow-amber-500/25',
  },
];

const PARTNER_BRANDS = ['Apple', 'Samsung', 'ASUS', 'Dell', 'Lenovo', 'Xiaomi'];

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
    TABLET: catalogForCounts.filter((p) => p.category === 'TABLET').length,
  };

  const heroProduct = featuredProducts[0] ?? catalogForCounts[0];
  const spotlightItems = featuredProducts.slice(1, 3);
  const displaySpotlights =
    spotlightItems.length >= 2 ? spotlightItems : featuredProducts.slice(0, 2);

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6 lg:px-8">
      {/* Flagship Bento Hero Showcase */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Primary Hero Card (8 cols) */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-[#070E1D] via-[#0F1B33] to-[#0C4A6E] p-7 text-white shadow-2xl sm:p-10 lg:col-span-8">
          {/* Subtle architectural grid & aurora light blobs */}
          <div
            aria-hidden="true"
            className="bg-hero-grid pointer-events-none absolute inset-0 opacity-60"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -right-20 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl"
          />

          <div className="relative grid items-center gap-8 md:grid-cols-12">
            {/* Hero Copy */}
            <div className="space-y-5 md:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-400/15 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-sky-200 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                Orca Flagship • Chính hãng 100%
              </span>

              <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-[42px] sm:leading-[1.1]">
                Công nghệ đỉnh cao cho{' '}
                <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-indigo-300 bg-clip-text text-transparent">
                  công việc &amp; sáng tạo
                </span>
              </h1>

              <p className="max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
                Khám phá bộ sưu tập Điện thoại, Laptop và Tablet thế hệ mới với
                cấu hình chuẩn xác, ưu đãi minh bạch và giao hỏa tốc 2H toàn quốc.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#catalog"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-r from-[#0284C7] to-[#2563EB] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/30 transition duration-200 hover:brightness-110"
                >
                  Khám phá ngay
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link
                  href="/category/TABLET"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition duration-200 hover:bg-white/20"
                >
                  <Tablet className="h-4 w-4 text-sky-300" aria-hidden="true" />
                  Xem Tablet mới
                </Link>
              </div>
            </div>

            {/* Hero Visual Showcase Card */}
            {heroProduct && (
              <div className="md:col-span-5">
                <Link
                  href={`/products/${heroProduct.slug}`}
                  className="animate-float-slow group relative block overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-3.5 shadow-2xl backdrop-blur-xl transition duration-300 hover:border-sky-300/40 hover:bg-white/15"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100">
                    <img
                      src={heroProduct.image_url}
                      alt={heroProduct.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#070E1D]/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-300 backdrop-blur-md">
                      <Zap className="h-3 w-3" aria-hidden="true" />
                      Tâm điểm
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 px-1">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        {heroProduct.name}
                      </p>
                      <p className="text-xs font-extrabold text-sky-300 tabular-nums">
                        Chỉ từ {formatVND(heroProduct.base_price)}
                      </p>
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition group-hover:bg-sky-400 group-hover:text-slate-950">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </div>
            )}
          </div>

          {/* Hero Bottom Trust Metrics */}
          <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5 text-xs text-slate-300 sm:text-sm">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-sky-300" aria-hidden="true" />
                Bảo hành chính hãng 12 tháng
              </span>
              <span className="inline-flex items-center gap-2">
                <Truck className="h-4 w-4 text-sky-300" aria-hidden="true" />
                Miễn phí giao hỏa tốc 2H
              </span>
              <span className="inline-flex items-center gap-2">
                <Award className="h-4 w-4 text-sky-300" aria-hidden="true" />
                Trả góp 0% lãi suất
              </span>
            </div>
          </div>
        </div>

        {/* Secondary Bento Spotlight Tiles (4 cols) */}
        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          {displaySpotlights.map((item, idx) => {
            const hasDiscount = item.original_price > item.base_price;
            const discountPct = hasDiscount
              ? Math.round(
                  ((item.original_price - item.base_price) /
                    item.original_price) *
                    100,
                )
              : 0;
            const isPhotoCover = item.image_url.endsWith('.jpg');
            return (
              <Link
                key={item.id}
                href={`/products/${item.slug}`}
                className="card-elevated group relative flex items-center justify-between gap-4 overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/95 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-sky-400/50"
              >
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-100 ${
                    idx === 0
                      ? 'bg-sky-400/15 opacity-60'
                      : 'bg-indigo-400/15 opacity-60'
                  }`}
                />
                <div className="relative min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        idx === 0
                          ? 'bg-sky-50 text-[#0284C7] ring-1 ring-sky-200'
                          : 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
                      }`}
                    >
                      {idx === 0 ? 'Bán chạy nhất' : 'Đề xuất hàng đầu'}
                    </span>
                    {discountPct > 0 && (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 tabular-nums">
                        -{discountPct}%
                      </span>
                    )}
                  </div>
                  <h2 className="font-display mt-2.5 line-clamp-2 text-[17px] font-bold leading-snug text-[#0B1220] transition group-hover:text-[#0284C7]">
                    {item.name}
                  </h2>
                  <div className="mt-1.5 text-base font-extrabold text-[#0284C7] tabular-nums">
                    {formatVND(item.base_price)}
                  </div>
                  <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition group-hover:text-[#0B1220]">
                    Xem cấu hình
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-[#F4F6FB] ring-1 ring-slate-200/70">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className={`h-full w-full transition duration-500 group-hover:scale-108 ${
                      isPhotoCover ? 'object-cover' : 'object-contain p-2.5'
                    }`}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Brand Ribbon */}
      <section
        aria-label="Thương hiệu chính hãng"
        className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/70 px-6 py-3.5 shadow-2xs"
      >
        <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Đối tác chính hãng
        </span>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
          {PARTNER_BRANDS.map((brandName) => (
            <span
              key={brandName}
              className="font-display text-sm font-bold tracking-tight text-slate-600 transition hover:text-[#0284C7]"
            >
              {brandName}
            </span>
          ))}
        </div>
      </section>

      {/* 3 Visual Bento Category Showcase Cards */}
      <section aria-label="Danh mục nổi bật" className="grid gap-5 md:grid-cols-3">
        {CATEGORY_CARDS.map((card) => {
          const Icon = card.icon;
          const count = countByCategory[card.type];
          return (
            <Link
              key={card.type}
              href={`/category/${card.type}`}
              className={`card-elevated group relative flex items-center justify-between gap-4 overflow-hidden rounded-[28px] border border-slate-200/80 bg-gradient-to-br p-5 transition-all duration-300 hover:-translate-y-1 ${card.cardBg}`}
            >
              <div className="relative z-10 flex flex-1 flex-col justify-between space-y-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${card.pillClass}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-bold text-slate-600 ring-1 ring-slate-200/80 tabular-nums">
                    {count} mẫu
                  </span>
                </div>

                <div>
                  <h2
                    className={`font-display text-xl font-bold text-[#0B1220] transition ${card.accentText}`}
                  >
                    {card.title}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {card.subtitle}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 pt-1 text-xs font-bold text-[#0284C7]">
                  Khám phá ngay
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>

              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
                <img
                  src={card.previewImage}
                  alt={card.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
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
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0284C7] ring-1 ring-sky-200/70">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Flagship Tuyển Chọn
              </span>
              <h2 className="font-display mt-2.5 text-2xl font-bold tracking-tight text-[#0B1220] sm:text-3xl">
                Sản phẩm nổi bật
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Những mẫu flagship mới nhất được khách hàng Orca tin chọn nhiều nhất
              </p>
            </div>
            <a
              href="#catalog"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#0B1220] shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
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

      {/* Editorial Promo & Service Banner */}
      {!initialSearch && (
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-[#0B1220] via-[#111E38] to-[#0C4A6E] p-7 text-white shadow-xl sm:p-10">
          <div
            aria-hidden="true"
            className="bg-hero-grid pointer-events-none absolute inset-0 opacity-40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -bottom-16 h-64 w-64 rounded-full bg-sky-400/25 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sky-300 backdrop-blur">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                Đặc quyền khách hàng Orca
              </span>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Thu cũ đổi mới trợ giá đến 3.000.000 ₫ &amp; Trả góp 0%
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                Nâng cấp lên iPhone 16 Pro Max, Galaxy S24 Ultra, iPad Pro M4 hay
                Ultrabook OLED dễ dàng với thủ tục duyệt nhanh 5 phút và giao tận nơi.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="#catalog"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-bold text-[#0B1220] shadow-md transition hover:bg-sky-50"
              >
                Chọn máy ngay
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/track"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Tra cứu đơn hàng
              </Link>
            </div>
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
              className="card-elevated flex items-start gap-4 rounded-3xl border border-slate-200/80 bg-white/95 p-5 transition duration-200 hover:-translate-y-0.5"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br shadow-md ${prop.iconClass}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="font-display text-sm font-bold text-[#0B1220]">
                  {prop.title}
                </div>
                <div className="mt-1 text-xs leading-relaxed text-slate-500">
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
