'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Laptop,
  LogOut,
  Menu,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Tablet,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { PublicUser } from '@/lib/types';

interface NavbarProps {
  user: PublicUser | null;
}

function readCartCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem('orca_cart');
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as Array<{ quantity?: number }>;
    if (!Array.isArray(parsed)) return 0;
    return parsed.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  } catch {
    return 0;
  }
}

export function OrcaLogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F172A] to-[#0284C7] text-white shadow-sm ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path
          d="M4 14.5C4 9.5 8 5.5 13 5.5C16.2 5.5 18.8 7.1 20.2 9.5C17.8 9.2 15.8 10.4 15 12.2C14.2 10.2 12.3 9 10.2 9.2C7.8 9.5 6.2 11.7 6.5 14.2C6.8 16.5 8.8 18 11.2 18C13.9 18 16 16.4 17.5 14.6C18.5 15.8 19.6 16.8 20.5 17.3C18.6 19.6 15.7 21 12.3 21C7.6 21 4 18.2 4 14.5Z"
          fill="currentColor"
        />
        <circle cx="10.2" cy="13.5" r="1.4" fill="#38BDF8" />
      </svg>
    </span>
  );
}

const NAV_ITEMS = [
  { href: '/category/PHONE', label: 'Điện thoại', icon: Smartphone },
  { href: '/category/LAPTOP', label: 'Laptop', icon: Laptop },
  { href: '/category/TABLET', label: 'Tablet', icon: Tablet },
  { href: '/track', label: 'Tra cứu đơn', icon: PackageSearch },
];

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setCartCount(readCartCount());

    const syncCart = () => setCartCount(readCartCount());
    window.addEventListener('orca:cart-updated', syncCart);
    window.addEventListener('orca:add-to-cart', syncCart);
    window.addEventListener('storage', syncCart);

    return () => {
      window.removeEventListener('orca:cart-updated', syncCart);
      window.removeEventListener('orca:add-to-cart', syncCart);
      window.removeEventListener('storage', syncCart);
    };
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    if (trimmed) {
      router.push(`/?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/');
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setMobileOpen(false);
      router.push('/');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40">
      {/* Top Announcement Ribbon */}
      <div className="bg-gradient-to-r from-[#070E1D] via-[#0F1B33] to-[#0C4A6E] px-4 py-1.5 text-center text-[11px] font-medium text-sky-100 sm:text-xs">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
          Chính hãng 100% VN/A • Miễn phí giao hỏa tốc 2H • Trả góp 0% lãi suất
        </span>
      </div>

      <div className="border-b border-slate-200/75 bg-white/80 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#0F172A] transition hover:opacity-90"
        >
          <OrcaLogoMark />
          <span className="font-display">
            Orca<span className="text-[#0284C7]">.</span>
          </span>
        </Link>

        {/* Category Links (Desktop) */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden shrink-0 items-center gap-0.5 rounded-full border border-slate-200/80 bg-slate-100/70 p-1 text-[13px] font-medium lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 transition duration-200 ${
                  active
                    ? 'bg-white text-[#0284C7] shadow-xs font-semibold'
                    : 'text-slate-600 hover:bg-white/70 hover:text-[#0F172A]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Search */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden max-w-xs flex-1 md:flex lg:hidden xl:flex xl:min-w-[220px]"
        >
          <div className="relative w-full">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Tìm kiếm sản phẩm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm sản phẩm..."
              className="w-full rounded-full border border-slate-200 bg-slate-50/90 py-2 pr-4 pl-10 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/cart"
            aria-label={`Giỏ hàng (${cartCount} sản phẩm)`}
            className="relative flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-[#0F172A] shadow-2xs transition duration-200 hover:border-[#0284C7] hover:text-[#0284C7]"
          >
            <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            {cartCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0284C7] px-1.5 text-xs font-bold text-white tabular-nums">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/orders"
                className="flex min-h-[40px] items-center gap-1.5 rounded-full border border-transparent px-2.5 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-200 hover:bg-slate-50 hover:text-[#0F172A]"
              >
                <UserIcon className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
                <span className="max-w-[96px] truncate">{user.name}</span>
              </Link>
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-slate-800"
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
                  Quản trị
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title="Đăng xuất"
                aria-label="Đăng xuất"
                className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden 2xl:inline">Đăng xuất</span>
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className="rounded-full px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-[#0F172A]"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-[#0284C7] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0369A1]"
              >
                Đăng ký
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileOpen}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-50 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      </div>
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-4">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                aria-label="Tìm kiếm sản phẩm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm điện thoại, laptop, tablet..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-10 text-sm text-[#0F172A] focus:border-[#0284C7] focus:bg-white focus:outline-none"
              />
            </div>
          </form>

          <nav aria-label="Menu di động" className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2.5 transition hover:bg-slate-100"
                >
                  <Icon className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}

            <div className="my-2 border-t border-slate-100" />

            {user ? (
              <>
                <Link
                  href="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-slate-100"
                >
                  <UserIcon className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                  Đơn hàng của tôi ({user.name})
                </Link>
                {user.role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2.5 font-semibold text-[#0284C7] hover:bg-sky-50"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Trang quản trị
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Đăng xuất
                </button>
              </>
            ) : (
              <div className="flex gap-2.5 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-center font-semibold"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#0284C7] px-3 py-2.5 text-center font-semibold text-white"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
