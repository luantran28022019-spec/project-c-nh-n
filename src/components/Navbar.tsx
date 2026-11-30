'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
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

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter();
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
      router.push('/');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-[#0F172A]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F172A] text-sm font-extrabold text-white">
            O
          </span>
          <span>
            Orca<span className="text-[#0284C7]">.</span>
          </span>
        </Link>

        {/* Category Links (Desktop) */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 lg:flex">
          <Link
            href="/category/PHONE"
            className="flex items-center gap-1.5 transition hover:text-[#0284C7]"
          >
            <Smartphone className="h-4 w-4" />
            Điện thoại
          </Link>
          <Link
            href="/category/LAPTOP"
            className="flex items-center gap-1.5 transition hover:text-[#0284C7]"
          >
            <Laptop className="h-4 w-4" />
            Laptop
          </Link>
          <Link
            href="/category/MACBOOK"
            className="flex items-center gap-1.5 transition hover:text-[#0284C7]"
          >
            <Laptop className="h-4 w-4" />
            MacBook
          </Link>
          <Link
            href="/track"
            className="flex items-center gap-1.5 transition hover:text-[#0284C7]"
          >
            <PackageSearch className="h-4 w-4" />
            Tra cứu đơn
          </Link>
        </nav>

        {/* Search */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden max-w-xs flex-1 md:flex"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm điện thoại, laptop, MacBook..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            aria-label="Giỏ hàng"
            className="relative flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-[#0284C7] hover:text-[#0284C7]"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            {cartCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0284C7] px-1.5 text-xs font-semibold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/orders"
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <UserIcon className="h-4 w-4 text-[#0284C7]" />
                <span className="max-w-[120px] truncate">{user.name}</span>
              </Link>
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="flex items-center gap-1 rounded-lg bg-[#0F172A] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Quản trị
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title="Đăng xuất"
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-2 text-sm text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden xl:inline">Đăng xuất</span>
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-[#0284C7] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#0369A1]"
              >
                Đăng ký
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Mở menu"
            className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm điện thoại, laptop, MacBook..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-[#0284C7] focus:bg-white focus:outline-none"
              />
            </div>
          </form>

          <nav className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            <Link
              href="/category/PHONE"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-100"
            >
              Điện thoại
            </Link>
            <Link
              href="/category/LAPTOP"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-100"
            >
              Laptop
            </Link>
            <Link
              href="/category/MACBOOK"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-100"
            >
              MacBook
            </Link>
            <Link
              href="/track"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-100"
            >
              Tra cứu đơn
            </Link>

            <div className="my-2 border-t border-slate-100" />

            {user ? (
              <>
                <Link
                  href="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 hover:bg-slate-100"
                >
                  Đơn hàng của tôi ({user.name})
                </Link>
                {user.role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 font-semibold text-[#0284C7] hover:bg-slate-100"
                  >
                    Trang quản trị
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-lg px-3 py-2 text-left text-red-600 hover:bg-red-50"
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg bg-[#0284C7] px-3 py-2 text-center font-semibold text-white"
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
