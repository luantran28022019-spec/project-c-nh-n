import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CartProvider } from '@/context/CartContext';
import { getSessionUser } from '@/lib/auth';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['vietnamese', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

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
    <html
      lang="vi"
      className={`${plusJakarta.variable} ${spaceGrotesk.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#F5F5F7] text-[#0F172A] antialiased selection:bg-[#0284C7]/15 selection:text-[#0F172A]">
        <CartProvider>
          <Navbar user={user} />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
