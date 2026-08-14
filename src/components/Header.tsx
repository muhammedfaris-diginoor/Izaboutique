'use client';

import Link from 'next/link';
import { ShoppingBag, Search, Menu, User, LogOut, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useSearch } from '@/context/SearchContext';
import './header.css';
import { useEffect, useState, useRef } from 'react';
import { auth, db } from '@/firebase/firebase';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { collection, getDocs, query } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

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
  
  const router = useRouter();
  const { setSearchQuery } = useSearch();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState('');
  const [headerProducts, setHeaderProducts] = useState<any[]>([]);
  const [hasFetchedProducts, setHasFetchedProducts] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const normalizeText = (text: string) => (text || '').toLowerCase().replace(/\s+/g, ' ').trim();

  const getProductSearchString = (p: any) => {
    return normalizeText([
      p.name, p.categoryId, p.categoryName, p.gender, p.description, 
      p.sizes ? (typeof p.sizes === 'string' ? p.sizes : JSON.stringify(p.sizes)) : ''
    ].join(' '));
  };

  const handleSearchIconClick = async () => {
    setIsSearchOpen(true);
    setTimeout(() => searchInputRef.current?.focus(), 100);
    
    if (!hasFetchedProducts) {
      try {
        const q = query(collection(db, 'products'));
        const snap = await getDocs(q);
        const products = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setHeaderProducts(products);
        setHasFetchedProducts(true);
      } catch (err) {
        console.error("Error fetching products for search:", err);
      }
    }
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
    setLocalSearch('');
  };

  const executeSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSearchQuery(localSearch);
    setIsSearchOpen(false);
    router.push('/shop');
  };

  const normalizedSearchTerms = normalizeText(localSearch).split(' ').filter(Boolean);
  
  const searchSuggestions = localSearch.trim() ? headerProducts.filter(p => {
    if (p.isVisible === false) return false;
    const searchString = getProductSearchString(p);
    return normalizedSearchTerms.every(term => searchString.includes(term));
  }).slice(0, 5) : [];

  return (
    <header className="header" style={{ position: 'relative' }}>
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
            <img src="/brand-logo.jpg" alt="Logo" className="nav-brand-logo" />
            <span className="nav-brand-text">IZA BOUTIQUE</span>
          </Link>
        </div>

        <div className="header-right">
          <button className="icon-btn" aria-label="Search" onClick={handleSearchIconClick}>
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

      {isSearchOpen && (
        <div style={{ position: 'absolute', top: '100%', left: 0, width: '100%', backgroundColor: 'var(--background)', borderBottom: '1px solid var(--border)', zIndex: 50, padding: '1rem', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <div className="container" style={{ position: 'relative', maxWidth: '800px', margin: '0 auto' }}>
            <form onSubmit={executeSearch} style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--background-secondary)', borderRadius: '8px', padding: '0.5rem 1rem' }}>
              <Search size={20} className="text-secondary" />
              <input 
                ref={searchInputRef}
                type="text" 
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search dresses, newborn, girls, boys..." 
                style={{ flex: 1, border: 'none', background: 'transparent', padding: '0.5rem 1rem', outline: 'none', fontSize: '1rem', color: 'var(--text)' }}
              />
              <button type="button" onClick={closeSearch} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem' }}>
                <X size={20} className="text-secondary" />
              </button>
            </form>
            
            {localSearch.trim() && (
              <div style={{ marginTop: '1rem', backgroundColor: 'var(--background)', borderRadius: '8px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                {searchSuggestions.length > 0 ? (
                  <>
                    {searchSuggestions.map(product => (
                      <Link key={product.id} href={`/product/${product.id}`} onClick={closeSearch} style={{ display: 'flex', alignItems: 'center', padding: '0.75rem 1rem', textDecoration: 'none', borderBottom: '1px solid var(--border)', gap: '1rem' }}>
                        {product.image && <img src={product.image} alt={product.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />}
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, color: 'var(--text)' }}>{product.name}</div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>₹{Number(product.price).toFixed(2)}</div>
                        </div>
                      </Link>
                    ))}
                    <button type="button" onClick={executeSearch} style={{ width: '100%', padding: '0.75rem', backgroundColor: 'var(--background-secondary)', border: 'none', cursor: 'pointer', fontWeight: 500, color: 'var(--accent)' }}>
                      View all results →
                    </button>
                  </>
                ) : (
                  <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No products found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <div className={`mobile-nav-overlay ${isMobileMenuOpen ? 'open' : ''}`}>
        <Link href="/" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
        <Link href="/shop" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Shop</Link>
        <Link href="/category/newborn" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Newborn</Link>
        <Link href="/category/traditional" className="mobile-nav-link" onClick={() => setIsMobileMenuOpen(false)}>Traditional</Link>
      </div>
    </header>
  );
}
