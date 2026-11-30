import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getSessionUser } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Orca — Cửa hàng Điện thoại, Laptop & MacBook chính hãng',
  description:
    'Hệ thống bán lẻ điện thoại, laptop và MacBook chính hãng tại Việt Nam với giá tốt và giao hàng nhanh.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <html lang="vi">
      <body className="flex min-h-screen flex-col bg-white text-slate-900 antialiased">
        <Navbar user={user} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
