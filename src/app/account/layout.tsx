'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, ShoppingBag } from 'lucide-react';
import './account.css';

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="section container">
      <div className="account-layout">
        {/* Sidebar Nav */}
        <aside className="account-sidebar">
          <h2 className="account-sidebar-title">My Account</h2>
          <nav className="account-nav">
            <Link 
              href="/account/profile" 
              className={`account-nav-link ${pathname === '/account/profile' ? 'active' : ''}`}
            >
              <User size={20} />
              Profile Details
            </Link>
            <Link 
              href="/account/orders" 
              className={`account-nav-link ${pathname === '/account/orders' || pathname.startsWith('/account/orders/edit') ? 'active' : ''}`}
            >
              <ShoppingBag size={20} />
              My Orders
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="account-main">
          {children}
        </main>
      </div>
    </div>
  );
}
