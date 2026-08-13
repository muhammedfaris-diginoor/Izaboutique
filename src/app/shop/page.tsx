'use client';

import ProductCard from '@/components/ProductCard';
import { db } from '@/firebase/firebase';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';

export default function ShopPage() {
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

        console.log("DEBUG: products fetched count:", fetchedProducts.length);
        console.log("DEBUG: first fetched product:", fetchedProducts[0]);

        // Sort manually by newest
        fetchedProducts.sort((a: any, b: any) => {
          const tA = a.createdAt?.toMillis() || 0;
          const tB = b.createdAt?.toMillis() || 0;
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

  const filteredProducts = products.filter(p => {
    if (filter === 'all') return true;
    if (filter === 'newborn') return p.categoryId === 'newborn';
    if (filter === 'girls') return p.categoryId === 'newborn' && p.gender === 'girl';
    if (filter === 'boys') return p.categoryId === 'newborn' && p.gender === 'boy';
    if (filter === 'traditional') return p.categoryId === 'traditional';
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
      
      {loading ? (
        <p className="text-secondary" style={{ textAlign: 'center' }}>Loading products...</p>
      ) : filteredProducts.length === 0 ? (
        <p className="text-secondary" style={{ textAlign: 'center' }}>No products available yet.</p>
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
