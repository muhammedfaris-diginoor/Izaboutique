'use client';

import ProductCard from '@/components/ProductCard';
import { db } from '@/firebase/firebase';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useSearch } from '@/context/SearchContext';
import { X } from 'lucide-react';

export default function ShopPage() {
  const { searchQuery, setSearchQuery } = useSearch();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const q = query(collection(db, 'products'));
        const querySnapshot = await getDocs(q);
        const fetchedProducts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // Sort manually by newest
        fetchedProducts.sort((a: any, b: any) => {
          const tA = typeof a.createdAt?.toMillis === 'function' ? a.createdAt.toMillis() : 0;
          const tB = typeof b.createdAt?.toMillis === 'function' ? b.createdAt.toMillis() : 0;
          return tB - tA;
        });

        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  const [filter, setFilter] = useState('all');

  const normalizeText = (text: string) => (text || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const getProductSearchString = (p: any) => {
    return normalizeText([
      p.name, p.categoryId, p.categoryName, p.gender, p.description, 
      p.sizes ? (typeof p.sizes === 'string' ? p.sizes : JSON.stringify(p.sizes)) : ''
    ].join(' '));
  };
  const normalizedSearchTerms = normalizeText(searchQuery).split(' ').filter(Boolean);

  const filteredProducts = products.filter(p => {
    // 1. Category Filter
    let categoryMatch = true;
    if (filter === 'newborn') categoryMatch = p.categoryId === 'newborn';
    else if (filter === 'girls') categoryMatch = p.categoryId === 'newborn' && p.gender === 'girl';
    else if (filter === 'boys') categoryMatch = p.categoryId === 'newborn' && p.gender === 'boy';
    else if (filter === 'traditional') categoryMatch = p.categoryId === 'traditional';

    if (!categoryMatch) return false;

    // 2. Search Filter
    if (normalizedSearchTerms.length > 0) {
      const searchString = getProductSearchString(p);
      if (!normalizedSearchTerms.every(term => searchString.includes(term))) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className="container" style={{ padding: '4rem 1.5rem', minHeight: '60vh' }}>
      <h1 className="text-accent" style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '2rem' }}>
        All Collection
      </h1>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '3rem', flexWrap: 'wrap' }}>
        <button 
          onClick={() => setFilter('all')} 
          className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
        >All</button>
        <button 
          onClick={() => setFilter('newborn')} 
          className={`btn ${filter === 'newborn' ? 'btn-primary' : 'btn-secondary'}`}
        >Newborn Nooluket</button>
        <button 
          onClick={() => setFilter('girls')} 
          className={`btn ${filter === 'girls' ? 'btn-primary' : 'btn-secondary'}`}
        >Girls</button>
        <button 
          onClick={() => setFilter('boys')} 
          className={`btn ${filter === 'boys' ? 'btn-primary' : 'btn-secondary'}`}
        >Boys</button>
        <button 
          onClick={() => setFilter('traditional')} 
          className={`btn ${filter === 'traditional' ? 'btn-primary' : 'btn-secondary'}`}
        >Traditional</button>
      </div>
      
      {searchQuery.trim() && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginBottom: '2rem', backgroundColor: 'var(--background-secondary)', padding: '0.75rem 1.5rem', borderRadius: '50px', width: 'max-content', margin: '0 auto 3rem auto' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Showing results for <strong style={{ color: 'var(--text)' }}>"{searchQuery}"</strong>
          </span>
          <button 
            onClick={() => setSearchQuery('')}
            style={{ display: 'flex', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)' }}
            aria-label="Clear Search"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {loading ? (
        <p className="text-secondary" style={{ textAlign: 'center' }}>Loading products...</p>
      ) : filteredProducts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <p className="text-secondary" style={{ marginBottom: '1.5rem', fontSize: '1.125rem' }}>
            We couldn't find any products matching your search.
          </p>
          <button onClick={() => setSearchQuery('')} className="btn-primary">
            Clear Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-8">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
