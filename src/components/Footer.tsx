import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xl font-bold text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0284C7] text-sm font-extrabold text-white">
                O
              </span>
              <span>Orca</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Hệ thống bán lẻ Điện thoại, Laptop và MacBook chính hãng tại Việt
              Nam. Bảo hành uy tín, giao nhanh toàn quốc.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Danh mục sản phẩm
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/category/PHONE"
                  className="transition hover:text-white"
                >
                  Điện thoại chính hãng
                </Link>
              </li>
              <li>
                <Link
                  href="/category/LAPTOP"
                  className="transition hover:text-white"
                >
                  Laptop văn phòng & Gaming
                </Link>
              </li>
              <li>
                <Link
                  href="/category/MACBOOK"
                  className="transition hover:text-white"
                >
                  MacBook Air & Pro
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Hỗ trợ khách hàng
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/track" className="transition hover:text-white">
                  Tra cứu đơn hàng
                </Link>
              </li>
              <li>
                <Link href="/orders" className="transition hover:text-white">
                  Lịch sử mua hàng
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition hover:text-white">
                  Giỏ hàng của bạn
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Liên hệ Orca
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>Hotline: 1900 6868 (8:00 - 21:30)</li>
              <li>Email: hotro@orca.vn</li>
              <li>Địa chỉ: 123 Nguyễn Huệ, Quận 1, TP.HCM</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Orca Store. Bảo lưu mọi quyền.
        </div>
      </div>
    </footer>
  );
}
