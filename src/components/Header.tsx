'use client';

import Link from 'next/link';
import { ShoppingBag, Search, Menu, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import './header.css';

export default function Header() {
  const { cartCount } = useCart();
  const displayCount = cartCount > 0;
  
  return (
    <header className="header">
      <div className="container header-container">
        <div className="header-left">
          <button className="mobile-menu-btn" aria-label="Menu">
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
          <Link href="/" className="logo">
            IZA BOUTIQUE
          </Link>
        </div>

        <div className="header-right">
          <button className="icon-btn" aria-label="Search">
            <Search size={20} />
          </button>
          <Link href="/auth/login" className="icon-btn" aria-label="Account">
            <User size={20} />
          </Link>
          <Link href="/cart" className="icon-btn" aria-label="Cart">
            <ShoppingBag size={20} />
            {displayCount && <span className="cart-count">{cartCount}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
