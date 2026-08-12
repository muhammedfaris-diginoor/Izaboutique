'use client';

import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminPath = pathname?.startsWith('/admin') || pathname?.startsWith('/admin-login');

  return (
    <>
      {!isAdminPath && <Header />}
      <main>{children}</main>
      {!isAdminPath && <Footer />}
    </>
  );
}
