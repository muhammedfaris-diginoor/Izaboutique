'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { db } from '@/firebase/firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';

interface DeliveryMethod {
  id: string;
  name: string;
  description: string;
  charge: number;
  sortOrder: number;
}

export default function DeliveryPage() {
  const router = useRouter();
  const { checkoutData, updateCheckoutData, cart } = useCart();
  const [selected, setSelected] = useState(checkoutData.deliveryMethodId || '');
  const [methods, setMethods] = useState<DeliveryMethod[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (cart.length === 0) {
      router.replace('/cart');
      return;
    }

    if (!checkoutData.address || !checkoutData.address.name || !checkoutData.address.phone || !checkoutData.address.address || !checkoutData.address.city || !checkoutData.address.district || !checkoutData.address.state || !checkoutData.address.pincode) {
      router.replace('/checkout/address');
      return;
    }
    
    const fetchMethods = async () => {
      try {
        const q = query(
          collection(db, 'metadata/settings/deliveryMethods'), 
          orderBy('sortOrder', 'asc')
        );
        const snapshot = await getDocs(q);
        const fetchedMethods = snapshot.docs
          .map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as DeliveryMethod[];
        
        // Filter enabled methods on the client to avoid Firestore composite index requirement
        const activeMethods = fetchedMethods.filter(m => m.enabled === true);
        
        setMethods(activeMethods);
        
        // Auto-select first option if none is selected
        if (!selected && activeMethods.length > 0) {
          setSelected(activeMethods[0].id);
        }
      } catch (error) {
        console.error('Error fetching delivery methods:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMethods();
  }, [cart, router, selected]);

  if (cart.length === 0 || !checkoutData.address || !checkoutData.address.name) return null;

  const handleNext = () => {
    const option = methods.find(o => o.id === selected);
    if (option) {
      updateCheckoutData({
        deliveryMethodId: option.id,
        deliveryMethod: option.name,
        deliveryCharge: option.charge
      });
      router.push('/checkout/payment');
    }
  };

  return (
    <div>
      <h2 className="mb-4">Select Delivery Method</h2>
      
      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>Loading delivery options...</div>
      ) : methods.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#ff4757' }}>No delivery methods available. Please contact support.</div>
      ) : (
        <div className="delivery-options">
          {methods.map(option => (
            <label key={option.id} className="delivery-option">
              <input 
                type="radio" 
                name="delivery" 
                value={option.id}
                checked={selected === option.id}
                onChange={(e) => setSelected(e.target.value)}
              />
              <div className="delivery-details">
                <span className="delivery-name">
                  {option.name}
                  {option.description && <span style={{display: 'block', fontSize: '0.8rem', color: '#888', marginTop: '2px'}}>{option.description}</span>}
                </span>
                <span className="delivery-price">{option.charge === 0 ? 'Free' : `₹${option.charge.toFixed(2)}`}</span>
              </div>
            </label>
          ))}
        </div>
      )}

      <div className="mt-8 flex justify-between">
        <button type="button" onClick={() => router.push('/checkout/address')} className="btn-outline">Back</button>
        <button type="button" onClick={handleNext} disabled={!selected || methods.length === 0} className="btn-primary">NEXT: PAYMENT</button>
      </div>
    </div>
  );
}
