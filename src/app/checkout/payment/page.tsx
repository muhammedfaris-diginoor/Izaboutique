'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { db } from '@/firebase/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';

interface PaymentMethod {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  sortOrder: number;
}

export default function PaymentPage() {
  const router = useRouter();
  const { checkoutData, updateCheckoutData, cart } = useCart();
  const [selected, setSelected] = useState(checkoutData.paymentMethodId || '');
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (cart.length === 0) {
      router.replace('/cart');
      return;
    }
    
    // Delivery method validation
    if (!checkoutData.deliveryMethodId) {
      router.replace('/checkout/delivery');
      return;
    }

    if (!checkoutData.address || !checkoutData.address.name || !checkoutData.address.phone || !checkoutData.address.address || !checkoutData.address.city || !checkoutData.address.district || !checkoutData.address.state || !checkoutData.address.pincode) {
      router.replace('/checkout/address');
      return;
    }

    const fetchMethods = async () => {
      try {
        const q = query(
          collection(db, 'metadata/settings/paymentMethods'), 
          orderBy('sortOrder', 'asc')
        );
        const snapshot = await getDocs(q);
        const fetchedMethods = snapshot.docs
          .map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as PaymentMethod[];
        
        // Filter enabled methods on the client
        const activeMethods = fetchedMethods.filter(m => m.enabled === true);
        
        setMethods(activeMethods);
        
        // Auto-select first option if none is selected
        if (!selected && activeMethods.length > 0) {
          setSelected(activeMethods[0].id);
        }
      } catch (error) {
        console.error('Error fetching payment methods:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMethods();
  }, [cart, checkoutData.deliveryMethodId, router, selected]);

  if (cart.length === 0 || !checkoutData.deliveryMethodId || !checkoutData.address || !checkoutData.address.name) return null;

  const handleNext = () => {
    if (!selected) {
      alert("Please select a payment method to continue.");
      return;
    }

    const option = methods.find(o => o.id === selected);
    if (option) {
      updateCheckoutData({
        paymentMethodId: option.id,
        paymentMethodName: option.name
      });
      
      router.push('/checkout/preview');
    }
  };

  const getPaymentMessage = () => {
    const option = methods.find(o => o.id === selected);
    if (!option) return null;

    const nameLower = option.name.toLowerCase();

    if (nameLower.includes('upi')) {
      return "Important: For UPI payment details, please contact us on WhatsApp before making the payment.";
    }
    
    if (nameLower.includes('bank transfer')) {
      return "Important: For bank transfer details, please contact us on WhatsApp before making the payment.";
    }
    
    if (nameLower.includes('cash on delivery') || nameLower.includes('cod')) {
      return "Pay when your order is delivered.";
    }

    return null;
  };

  return (
    <div>
      <h2 className="mb-4">Select Payment Method</h2>
      
      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>Loading payment options...</div>
      ) : methods.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#ff4757' }}>No payment methods available. Please contact support.</div>
      ) : (
        <div className="delivery-options">
          {methods.map(option => (
            <label key={option.id} className="delivery-option">
              <input 
                type="radio" 
                name="payment" 
                value={option.id}
                checked={selected === option.id}
                onChange={(e) => setSelected(e.target.value)}
              />
              <div className="delivery-details">
                <span className="delivery-name">
                  {option.name}
                  {option.description && <span style={{display: 'block', fontSize: '0.8rem', color: '#888', marginTop: '2px'}}>{option.description}</span>}
                </span>
              </div>
            </label>
          ))}
        </div>
      )}

      {selected && (
        <div style={{
          marginTop: '1.5rem',
          padding: '1rem',
          backgroundColor: 'rgba(200, 169, 107, 0.1)',
          borderLeft: '4px solid #C8A96B',
          borderRadius: '4px',
          color: '#e0e0e0',
          fontSize: '0.9rem'
        }}>
          {getPaymentMessage() || "Please follow the instructions on the next step to complete your order."}
        </div>
      )}

      <div className="mt-8 flex justify-between gap-4">
        <button 
          type="button" 
          onClick={() => router.push('/checkout/delivery')} 
          className="btn-outline w-full md:w-auto"
        >
          BACK
        </button>
        <button type="button" onClick={handleNext} disabled={!selected || methods.length === 0} className="btn-primary w-full md:w-auto">NEXT STEP</button>
      </div>
    </div>
  );
}
