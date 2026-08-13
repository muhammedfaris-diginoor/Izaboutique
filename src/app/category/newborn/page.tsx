'use client';

import { useState, useEffect } from 'react';
import ProductCard from '@/components/ProductCard';
import { db } from '@/firebase/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';

export default function NewbornCategoryPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [gender, setGender] = useState<'boy' | 'girl'>('girl');

  useEffect(() => {
    async function fetchCategoryProducts() {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'products'), 
          where('categoryId', '==', 'newborn')
        );
        const querySnapshot = await getDocs(q);
        const fetchedProducts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Sorting manually by newest
        fetchedProducts.sort((a: any, b: any) => {
          const tA = a.createdAt?.toMillis() || 0;
          const tB = b.createdAt?.toMillis() || 0;
          return tB - tA;
        });

        setProducts(fetchedProducts);
      } catch (error) {
        console.error("Error fetching category products:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchCategoryProducts();
  }, []);

  const filteredProducts = products.filter(p => p.gender === gender);

  return (
    <div className="container" style={{ padding: '4rem 1.5rem', minHeight: '60vh' }}>
      <h1 className="text-accent" style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '1.5rem' }}>
        Newborn Nooluket
      </h1>
      
      {/* Sliding Toggle Button */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '3rem' }}>
        <div style={{ 
          display: 'flex', 
          background: '#f3f4f6', 
          borderRadius: '9999px', 
          padding: '0.25rem',
          position: 'relative',
          width: '300px'
        }}>
          {/* Animated Slider Background */}
          <div style={{
            position: 'absolute',
            top: '0.25rem',
            bottom: '0.25rem',
            left: gender === 'girl' ? '0.25rem' : '50%',
            width: 'calc(50% - 0.25rem)',
            background: 'var(--accent)',
            borderRadius: '9999px',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            zIndex: 1
          }}></div>
          
          <button 
            onClick={() => setGender('girl')}
            style={{ 
              flex: 1, 
              padding: '0.75rem 1rem', 
              borderRadius: '9999px', 
              border: 'none', 
              background: 'transparent',
              color: gender === 'girl' ? '#fff' : '#6b7280',
              fontWeight: 600,
              cursor: 'pointer',
              position: 'relative',
              zIndex: 2,
              transition: 'color 0.3s ease'
            }}
          >
            Girls
          </button>
          <button 
            onClick={() => setGender('boy')}
            style={{ 
              flex: 1, 
              padding: '0.75rem 1rem', 
              borderRadius: '9999px', 
              border: 'none', 
              background: 'transparent',
              color: gender === 'boy' ? '#fff' : '#6b7280',
              fontWeight: 600,
              cursor: 'pointer',
              position: 'relative',
              zIndex: 2,
              transition: 'color 0.3s ease'
            }}
          >
            Boys
          </button>
        </div>
      </div>
      
      {loading ? (
        <p className="text-secondary" style={{ textAlign: 'center' }}>Loading collection...</p>
      ) : filteredProducts.length === 0 ? (
        <p className="text-secondary" style={{ textAlign: 'center' }}>
          No products available in this category. (Admin may need to seed the database).
        </p>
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
