'use client';

import { useState } from 'react';
import ProductCard from '@/components/ProductCard';
import { newbornProducts } from '@/lib/newbornData';

export default function NewbornCategoryPage() {
  const [gender, setGender] = useState<'boy' | 'girl'>('girl');

  const filteredProducts = newbornProducts.filter(p => p.gender === gender);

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
      
      {filteredProducts.length === 0 ? (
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
