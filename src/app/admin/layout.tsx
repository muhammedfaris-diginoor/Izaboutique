'use client';

import Link from 'next/link';
import { LayoutDashboard, ShoppingBag, Tags, Settings, LogOut } from 'lucide-react';
import './admin.css';
import { signOut } from 'next-auth/react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand">
          <ShoppingBag className="admin-brand-icon" size={28} />
          <span>Iza Admin</span>
        </Link>
        
        <nav className="admin-nav">
          <Link href="/admin" className="admin-nav-link">
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          <Link href="/admin/products" className="admin-nav-link">
            <ShoppingBag size={20} />
            Products
          </Link>
          <Link href="/admin/categories" className="admin-nav-link">
            <Tags size={20} />
            Categories
          </Link>
          
          <div style={{ flex: 1 }}></div>
          
          <Link href="/admin/settings" className="admin-nav-link">
            <Settings size={20} />
            Settings
          </Link>
          <button 
            onClick={() => signOut({ callbackUrl: '/admin-login' })}
            className="admin-nav-link" 
            style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer', marginTop: 'auto' }}
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-header">
          <div></div> {/* Placeholder for search or breadcrumbs */}
          <div className="admin-user">
            <span>Admin User</span>
            <div className="admin-avatar">A</div>
          </div>
        </header>
        <div className="admin-content">
          {children}
        </div>
      </main>
    </div>
  );
}
