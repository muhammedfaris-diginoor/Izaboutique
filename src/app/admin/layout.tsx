'use client';

import Link from 'next/link';
import { LayoutDashboard, ShoppingBag, Tags, Settings, LogOut, Menu, X } from 'lucide-react';
import './admin.css';
import { auth } from '@/firebase/firebase';
import { signOut, onAuthStateChanged, User } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.push('/admin-login');
      } else {
        // Enforce the admin email if needed (extra security layer on frontend)
        if (currentUser.email?.toLowerCase() !== 'izaboutique@gmail.com') {
          signOut(auth);
          router.push('/admin-login');
        } else {
          setUser(currentUser);
          setLoading(false);
        }
      }
    });

    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#0D0D0D' }}>
        <p style={{ color: '#C8A96B', fontSize: '1.25rem' }}>Authenticating Admin...</p>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="admin-sidebar-overlay" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <Link href="/admin" className="admin-brand" onClick={() => setIsSidebarOpen(false)}>
          <ShoppingBag className="admin-brand-icon" size={28} />
          <span>Iza Admin</span>
        </Link>
        
        <nav className="admin-nav">
          <Link href="/" className="admin-nav-link" onClick={() => setIsSidebarOpen(false)} style={{ marginBottom: '1rem', borderBottom: '1px solid #333', paddingBottom: '1rem', borderRadius: 0 }}>
            <span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>←</span>
            Back to Store
          </Link>
          <Link href="/admin" className="admin-nav-link" onClick={() => setIsSidebarOpen(false)}>
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          <Link href="/admin/products" className="admin-nav-link" onClick={() => setIsSidebarOpen(false)}>
            <ShoppingBag size={20} />
            Products
          </Link>
          <Link href="/admin/categories" className="admin-nav-link" onClick={() => setIsSidebarOpen(false)}>
            <Tags size={20} />
            Categories
          </Link>
          
          <div style={{ flex: 1 }}></div>
          
          <Link href="/admin/settings" className="admin-nav-link" onClick={() => setIsSidebarOpen(false)}>
            <Settings size={20} />
            Settings
          </Link>
          <button 
            onClick={async () => {
              await signOut(auth);
              window.location.href = '/admin-login';
            }}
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
          <button 
            className="admin-mobile-menu-btn" 
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          <div className="admin-user">
            <span>{user?.email || 'Admin User'}</span>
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
