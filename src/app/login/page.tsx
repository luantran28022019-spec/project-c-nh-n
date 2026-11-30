'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { LogIn, ShieldCheck, User as UserIcon } from 'lucide-react';
import { OrcaLogoMark } from '@/components/Navbar';

function getSafeRedirect(redirectParam: string | null): string | null {
  if (!redirectParam) return null;
  if (redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
    return redirectParam;
  }
  return null;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = getSafeRedirect(searchParams.get('redirect'));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const errorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.focus();
    }
  }, [error]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as {
        user?: { role: 'CUSTOMER' | 'ADMIN' };
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error || 'Đăng nhập thất bại');
        setLoading(false);
        return;
      }

      const target =
        redirectParam ?? (data.user.role === 'ADMIN' ? '/admin' : '/');
      router.push(target);
      router.refresh();
    } catch {
      setError('Không thể kết nối máy chủ. Vui lòng thử lại.');
      setLoading(false);
    }
  }

  function fillDemoCustomer() {
    setEmail('customer@orca.vn');
    setPassword('123456');
    setError('');
  }

  function fillDemoAdmin() {
    setEmail('admin@orca.vn');
    setPassword('admin123');
    setError('');
  }

  return (
    <div className="flex min-h-[calc(100vh-140px)] flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center sm:mx-auto sm:w-full sm:max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#0F172A]"
        >
          <OrcaLogoMark />
          <span className="font-display">
            Orca<span className="text-[#0284C7]">.</span>
          </span>
        </Link>
        <h1 className="font-display mt-5 text-2xl font-bold text-[#0F172A] sm:text-3xl">
          Đăng nhập tài khoản
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Chào mừng bạn quay lại hệ thống cửa hàng công nghệ Orca
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-3xl border border-slate-200/80 bg-white px-6 py-8 shadow-sm sm:px-8">
          <div className="mb-6 rounded-2xl border border-slate-200/80 bg-[#F5F5F7] p-3.5">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              Điền nhanh tài khoản dùng thử
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={fillDemoCustomer}
                className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
              >
                <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Khách hàng demo
              </button>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] shadow-2xs transition hover:border-[#0284C7] hover:text-[#0284C7]"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Admin demo
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                ref={errorRef}
                role="alert"
                tabIndex={-1}
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@orca.vn"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-[#0F172A]"
              >
                Mật khẩu
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0284C7] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#0369A1] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Chưa có tài khoản?{' '}
            <Link
              href={
                redirectParam
                  ? `/register?redirect=${encodeURIComponent(redirectParam)}`
                  : '/register'
              }
              className="font-semibold text-[#0284C7] hover:underline"
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
          Đang tải...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
