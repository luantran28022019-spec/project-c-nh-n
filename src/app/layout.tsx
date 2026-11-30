import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Orca — Cửa hàng Điện thoại, Laptop & MacBook chính hãng',
  description:
    'Hệ thống bán lẻ điện thoại, laptop và MacBook chính hãng tại Việt Nam với giá tốt và giao hàng nhanh.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
