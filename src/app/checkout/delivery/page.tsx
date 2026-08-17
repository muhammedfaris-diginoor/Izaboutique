'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { db } from '@/firebase/firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';

interface DeliveryZone {
  id: string;
  name: string;
  charge: number;
  enabled: boolean;
}

interface DeliveryMethod {
  id: string;
  name: string;
  description: string;
  charge: number;
  zoneId: string;
  zoneName: string;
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

    // Delivery step requires Address step to be completed first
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
        const activeMethodsRaw = fetchedMethods.filter((m: any) => m.enabled === true);
        
        const userState = checkoutData.address?.state?.trim() || '';
        
        const availableMethods = activeMethodsRaw.map((m: any) => {
          if (!m.zones || m.zones.length === 0) return null;
          
          let applicableZone = m.zones.find((z: DeliveryZone) => z.enabled && z.name.toLowerCase() === userState.toLowerCase());
          
          if (!applicableZone) {
            applicableZone = m.zones.find((z: DeliveryZone) => z.enabled && z.name.toLowerCase() === 'out of kerala');
          }
          
          if (!applicableZone) return null;
          
          return {
            id: m.id,
            name: m.name,
            description: m.description,
            charge: applicableZone.charge,
            zoneId: applicableZone.id,
            zoneName: applicableZone.name,
            sortOrder: m.sortOrder
          } as DeliveryMethod;
        }).filter(Boolean) as DeliveryMethod[];
        
        setMethods(availableMethods);
        
        // Auto-select first option if none is selected or if previously selected is no longer available
        if (availableMethods.length > 0) {
          if (!selected || !availableMethods.find(m => m.id === selected)) {
            setSelected(availableMethods[0].id);
          }
        } else {
          setSelected('');
        }
      } catch (error) {
        console.error('Error fetching delivery methods:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMethods();
  }, [cart, router, selected, checkoutData.address]);

  if (cart.length === 0) return null;

  const handleNext = () => {
    const option = methods.find(o => o.id === selected);
    if (option) {
      updateCheckoutData({
        deliveryMethodId: option.id,
        deliveryMethod: option.name,
        deliveryZoneId: option.zoneId,
        deliveryZoneName: option.zoneName,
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

      <div className="mt-8 flex justify-between gap-4">
        <button type="button" onClick={() => router.push('/checkout/address')} className="btn-outline w-full md:w-auto">BACK</button>
        <button type="button" onClick={handleNext} disabled={!selected || methods.length === 0} className="btn-primary w-full md:w-auto">NEXT STEP</button>
      </div>
    </div>
  );
}
