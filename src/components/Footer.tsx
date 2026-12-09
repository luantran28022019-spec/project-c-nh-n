import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { OrcaLogoMark } from './Navbar';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-xl font-bold text-white transition hover:opacity-90"
            >
              <OrcaLogoMark />
              <span className="font-display">
                Orca<span className="text-sky-400">.</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Hệ thống bán lẻ Điện thoại, Laptop và Tablet chính hãng tại Việt
              Nam. Bảo hành chuẩn hãng, giao nhanh toàn quốc.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Danh mục sản phẩm
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/category/PHONE"
                  className="text-slate-300 transition hover:text-sky-300"
                >
                  Điện thoại chính hãng
                </Link>
              </li>
              <li>
                <Link
                  href="/category/LAPTOP"
                  className="text-slate-300 transition hover:text-sky-300"
                >
                  Laptop văn phòng &amp; Gaming
                </Link>
              </li>
              <li>
                <Link
                  href="/category/TABLET"
                  className="text-slate-300 transition hover:text-sky-300"
                >
                  Tablet &amp; iPad chính hãng
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Hỗ trợ khách hàng
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/track"
                  className="text-slate-300 transition hover:text-sky-300"
                >
                  Tra cứu đơn hàng
                </Link>
              </li>
              <li>
                <Link
                  href="/orders"
                  className="text-slate-300 transition hover:text-sky-300"
                >
                  Lịch sử mua hàng
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="text-slate-300 transition hover:text-sky-300"
                >
                  Giỏ hàng của bạn
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Liên hệ Orca
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                <span>Hotline: 1900 6868 (8:00 - 21:30)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                <span>hotro@orca.vn</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                <span>123 Nguyễn Huệ, Quận 1, TP.HCM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <span>© {new Date().getFullYear()} Orca Store. Bảo lưu mọi quyền.</span>
          <span>Thiết kế chuẩn hệ thống Bento • Chính hãng 100%</span>
        </div>
      </div>
    </footer>
  );
}
