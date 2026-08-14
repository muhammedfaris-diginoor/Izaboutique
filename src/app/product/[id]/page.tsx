'use client';

import AddToCartForm from '@/components/AddToCartForm';
import './product-detail.css';
import { db } from '@/firebase/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useEffect, useState, use } from 'react';

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const router = useRouter();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        } else {
          router.push('/shop');
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id, router]);

  if (loading) {
    return (
      <div className="container product-detail-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <p className="text-secondary">Loading product details...</p>
      </div>
    );
  }

  if (!product) return null;

  let images: string[] = [];
  try {
    if (typeof product.images === 'string' && product.images.trim().startsWith('[')) {
      images = JSON.parse(product.images);
    } else if (typeof product.images === 'string' && product.images.trim() !== '') {
      images = [product.images];
    }
  } catch (e) {
    // fallback
  }
  
  if (images.length === 0) {
    images = ['https://via.placeholder.com/600x800?text=No+Image'];
  }

  let presetSizes: string[] = [];
  try {
    if (product.categoryId?.toLowerCase() === 'newborn' || product.categoryName?.toLowerCase().includes('newborn')) {
      const isGirl = product.gender?.toLowerCase() === 'girl' || product.name?.toLowerCase().includes('girl');
      if (isGirl) {
        presetSizes = [
          "2.800 kg to 3.500 kg babies (Chest: 17, Length: 13)",
          "4 kg. Baby (Chest Round: 18, Length: 14)"
        ];
      } else {
        presetSizes = [
          "3kg to 4kg weight baby (Chest round: 17, Top length: 9, Dhoti length: 9)",
          "2.5kg baby (Chest round: 16 inch, Top length: 8 inch, Dhoti length: 8 inch)"
        ];
      }
    } else if (product.sizes) {
      presetSizes = typeof product.sizes === 'string' ? JSON.parse(product.sizes) : product.sizes;
    }
  } catch (e) {
    // fallback
  }

  return (
    <div className="container product-detail-container">
      <div className="product-grid">
        {/* Image Gallery */}
        <div className="product-gallery">
          <div className="main-image-container">
            <img src={images[0]} alt={product.name} className="main-image" />
          </div>
          {images.length > 1 && (
            <div className="thumbnail-grid">
              {images.slice(1).map((img, idx) => (
                <div key={idx} className="thumbnail-container">
                  <img src={img} alt={`${product.name} thumbnail ${idx + 1}`} className="thumbnail-image" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info & Form */}
        <div className="product-info-panel">
          <p className="product-category">{product.categoryId}</p>
          <h1 className="product-title">{product.name}</h1>
          <p className="product-price-large">₹{Number(product.price).toFixed(2)}</p>
          
          {(product.stock !== undefined && product.stock > 0) && (
            <>
              <div style={{ fontSize: '0.875rem', color: 'var(--accent)', marginTop: '1rem', display: 'flex', alignItems: 'flex-start', gap: '6px', lineHeight: '1.4' }}>
                <span>⚠</span>
                <span>Important: Orders are dispatched within 5 days after order confirmation.</span>
              </div>
              <p className="product-stock" style={{ color: '#059669', fontWeight: 600, marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ display: 'inline-block', width: '8px', height: '8px', backgroundColor: '#10b981', borderRadius: '50%' }}></span>
                {product.stock} {product.stock === 1 ? 'unit' : 'units'} available in stock
              </p>
            </>
          )}
          
          <div className="product-description">
            <p>{product.description || 'No description available for this product.'}</p>
          </div>

          {(product.isAvailable === false || (product.stock !== undefined && product.stock <= 0)) ? (
            <div className="out-of-stock-alert" style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '8px', textAlign: 'center', fontWeight: 'bold' }}>
              Currently Out of Stock
            </div>
          ) : (
            <AddToCartForm 
              product={{
                id: product.id,
                name: product.name,
                price: product.price,
                image: images[0],
                categoryName: product.categoryId
              }}
              presetSizes={presetSizes}
              customSizeEnabled={product.customSizeEnabled !== false}
            />
          )}
        </div>
      </div>
    </div>
  );
}
