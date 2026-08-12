'use client';

import Link from 'next/link';
import { ShoppingBag, Search, Menu, User, LogOut } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import './header.css';
import { useEffect, useState } from 'react';
import { auth } from '@/firebase/firebase';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';

export default function Header() {
  const { cartCount } = useCart();
  const displayCount = cartCount > 0;
  
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };
  
  return (
    <header className="header">
      <div className="container header-container">
        <div className="header-left">
          <button 
            className="mobile-menu-btn" 
            aria-label="Menu"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <Menu size={24} />
          </button>
          <nav className="nav-links">
            <Link href="/" className="nav-link">Home</Link>
            <Link href="/shop" className="nav-link">Shop</Link>
            <Link href="/category/newborn" className="nav-link">Newborn</Link>
            <Link href="/category/traditional" className="nav-link">Traditional</Link>
          </nav>
        </div>
        
        <div className="header-center">
          <Link href="/" className="logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', textDecoration: 'none' }}>
            <img src="/brand-logo.jpg" alt="Logo" style={{ height: '40px', width: 'auto', objectFit: 'contain', borderRadius: '4px' }} />
            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent)', letterSpacing: '2px' }}>IZA BOUTIQUE</span>
          </Link>
        </div>

        <div className="header-right">
          <button className="icon-btn" aria-label="Search">
            <Search size={20} />
          </button>
          
          {user ? (
            <>
              <Link href="/account/profile" className="icon-btn" aria-label="My Account" title="My Account">
                <User size={20} />
              </Link>
              <button onClick={handleLogout} className="icon-btn" aria-label="Sign Out" title="Sign Out">
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <Link href="/login" className="icon-btn" aria-label="Account" title="Sign In">
              <User size={20} />
            </Link>
          )}

          <Link href="/cart" className="icon-btn" aria-label="Cart">
            <ShoppingBag size={20} />
            {displayCount && <span className="cart-count">{cartCount}</span>}
          </Link>
        </div>
      </div>

      <div className={`mobile-nav-overlay ${isMobileMenuOpen ? 'open' : ''}`}>
        <Link href="/" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
        <Link href="/shop" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Shop</Link>
        <Link href="/category/newborn" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Newborn</Link>
        <Link href="/category/traditional" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Traditional</Link>
      </div>
    </header>
  );
}
