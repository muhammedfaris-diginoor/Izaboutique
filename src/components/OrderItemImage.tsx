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
            let parsedUrl = data.image || null;
            if (!parsedUrl && data.images) {
              if (typeof data.images === 'string') {
                if (data.images.trim().startsWith('[')) {
                  try {
                    const parsedArray = JSON.parse(data.images);
                    parsedUrl = parsedArray[0] || null;
                  } catch (e) {}
                } else {
                  parsedUrl = data.images.trim();
                }
              } else if (Array.isArray(data.images)) {
                parsedUrl = data.images[0] || null;
              }
            }
            setImageUrl(parsedUrl);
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
    const isValidUrlSmall = imageUrl && typeof imageUrl === 'string' && (imageUrl.startsWith('http') || imageUrl.startsWith('/'));
    
    if (loading) return <div style={{ ...smallStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ width: '16px', height: '16px', border: '2px solid #555', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /></div>;
    if (error || !isValidUrlSmall) return <div style={{ ...smallStyle, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}><ImageIcon size={20} /></div>;
    return <img src={imageUrl} alt={item.productName || 'Product'} style={smallStyle} />;
  }

  if (loading) {
    return (
      <div className="order-image-large">
        <div style={{ width: '24px', height: '24px', border: '3px solid #555', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  const isValidUrl = imageUrl && typeof imageUrl === 'string' && (imageUrl.startsWith('http') || imageUrl.startsWith('/'));

  if (error || !isValidUrl) {
    return (
      <div className="order-image-large" style={{ color: '#666' }}>
        <ImageIcon size={32} />
      </div>
    );
  }

  return (
    <div className="order-image-large">
      <img 
        src={imageUrl} 
        alt={item.productName || 'Product'} 
        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
      />
    </div>
  );
}
