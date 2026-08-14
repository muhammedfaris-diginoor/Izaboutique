'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/firebase/firebase';
import { Image as ImageIcon } from 'lucide-react';

interface OrderItemImageProps {
  item: any;
  size?: 'small' | 'large';
}

export default function OrderItemImage({ item, size = 'large' }: OrderItemImageProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(item.productImage || null);
  const [loading, setLoading] = useState(!item.productImage);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (item.productImage) {
      setLoading(false);
      return;
    }

    if (!item.productId) {
      setLoading(false);
      setError(true);
      return;
    }

    let isMounted = true;

    async function fetchImage() {
      try {
        const productRef = doc(db, 'products', item.productId);
        const productSnap = await getDoc(productRef);
        if (productSnap.exists()) {
          const data = productSnap.data();
          if (isMounted) {
            setImageUrl(data.image || (data.images && data.images[0]) || null);
          }
        } else {
          if (isMounted) setError(true);
        }
      } catch (err) {
        console.error("Failed to fetch legacy product image:", err);
        if (isMounted) setError(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchImage();

    return () => {
      isMounted = false;
    };
  }, [item.productImage, item.productId]);

  if (size === 'small') {
    const smallStyle = { width: '44px', height: '44px', minWidth: '44px', borderRadius: '6px', objectFit: 'cover' as any, backgroundColor: '#262626' };
    if (loading) return <div style={{ ...smallStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ width: '16px', height: '16px', border: '2px solid #555', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /></div>;
    if (error || !imageUrl) return <div style={{ ...smallStyle, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}><ImageIcon size={20} /></div>;
    return <img src={imageUrl} alt={item.productName || 'Product'} style={smallStyle} />;
  }

  // Large size for details page (responsive 80px to 120px/160px)
  const wrapperStyle = {
    width: '100%',
    minWidth: '80px',
    maxWidth: '120px',
    aspectRatio: '1/1',
    flexShrink: 0,
    borderRadius: '8px',
    overflow: 'hidden',
    backgroundColor: '#262626',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  };

  if (loading) {
    return (
      <div style={wrapperStyle}>
        <div style={{ width: '24px', height: '24px', border: '3px solid #555', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (error || !imageUrl) {
    return (
      <div style={{ ...wrapperStyle, color: '#666' }}>
        <ImageIcon size={32} />
      </div>
    );
  }

  return (
    <div style={wrapperStyle}>
      <img 
        src={imageUrl} 
        alt={item.productName || 'Product'} 
        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
      />
    </div>
  );
}
