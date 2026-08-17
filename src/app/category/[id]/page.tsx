'use client';

import ProductCard from '@/components/ProductCard';
import { db } from '@/firebase/firebase';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { useEffect, useState, use } from 'react';

export default function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const categoryNameMap: Record<string, string> = {
    'newborn': 'Newborn Nooluket Girls',
    'traditional': 'Traditional',
  };
  
  const categoryName = categoryNameMap[id.toLowerCase()] || id;

  useEffect(() => {
    async function fetchCategoryProducts() {
      try {
        const q = query(
          collection(db, 'products'), 
          where('categoryId', '==', id.toLowerCase())
        );
        const querySnapshot = await getDocs(q);
        const fetchedProducts = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Sorting manually since we can't easily compound index equality + orderBy desc without deploying indexes
        fetchedProducts.sort((a: any, b: any) => {
          const tA = typeof a.createdAt?.toMillis === 'function' ? a.createdAt.toMillis() : 0;
          const tB = typeof b.createdAt?.toMillis === 'function' ? b.createdAt.toMillis() : 0;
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
  }, [categoryName]);

  return (
    <div className="container" style={{ padding: '4rem 1.5rem', minHeight: '60vh' }}>
      <h1 className="text-accent" style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '1rem' }}>
        {categoryName}
      </h1>
      
      {loading ? (
        <p className="text-secondary" style={{ textAlign: 'center' }}>Loading collection...</p>
      ) : products.length === 0 ? (
        <p className="text-secondary" style={{ textAlign: 'center' }}>No products available in this category.</p>
      ) : (
        <div className="grid grid-cols-4 gap-8">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
