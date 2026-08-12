'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';

const DELIVERY_OPTIONS = [
  { id: 'store_pickup', name: 'Store Pickup', price: 0 },
  { id: 'dtdc', name: 'DTDC', price: 70 },
  { id: 'india_post', name: 'India Post', price: 60 }
];

export default function DeliveryPage() {
  const router = useRouter();
  const { checkoutData, updateCheckoutData, cart } = useCart();
  const [selected, setSelected] = useState(checkoutData.deliveryMethod || 'dtdc');

  useEffect(() => {
    if (cart.length === 0) {
      router.replace('/cart');
    }
  }, [cart, router]);

  if (cart.length === 0) return null;

  const handleNext = () => {
    const option = DELIVERY_OPTIONS.find(o => o.id === selected);
    if (option) {
      updateCheckoutData({
        deliveryMethod: option.name,
        deliveryCharge: option.price
      });
      
      if (option.id === 'store_pickup') {
        router.push('/checkout/preview');
      } else {
        router.push('/checkout/address');
      }
    }
  };

  return (
    <div>
      <h2 className="mb-4">Select Delivery Method</h2>
      <div className="delivery-options">
        {DELIVERY_OPTIONS.map(option => (
          <label key={option.id} className="delivery-option">
            <input 
              type="radio" 
              name="delivery" 
              value={option.id}
              checked={selected === option.id}
              onChange={(e) => setSelected(e.target.value)}
            />
            <div className="delivery-details">
              <span className="delivery-name">{option.name}</span>
              <span className="delivery-price">{option.price === 0 ? 'Free' : `₹${option.price.toFixed(2)}`}</span>
            </div>
          </label>
        ))}
      </div>
      
      <div className="form-actions">
        <button onClick={() => router.push('/cart')} className="btn-outline">Back to Cart</button>
        <button onClick={handleNext} className="btn-primary">Next Step</button>
      </div>
    </div>
  );
}
