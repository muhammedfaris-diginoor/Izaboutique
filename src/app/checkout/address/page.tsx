'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { db, auth } from '@/firebase/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

export default function AddressPage() {
  const router = useRouter();
  const { checkoutData, updateCheckoutData, cart } = useCart();

  useEffect(() => {
    if (cart.length === 0) {
      router.push('/cart');
      return;
    }
    if (!checkoutData.deliveryMethodId) {
      router.replace('/checkout/delivery');
      return;
    }
  }, [cart, checkoutData.deliveryMethodId, router]);

  if (cart.length === 0 || !checkoutData.deliveryMethodId) {
    return null;
  }

  const [formData, setFormData] = useState({
    name: checkoutData.address?.name || '',
    phone: checkoutData.address?.phone || '',
    address: checkoutData.address?.address || '',
    city: checkoutData.address?.city || '',
    district: checkoutData.address?.district || '',
    state: checkoutData.address?.state || '',
    pincode: checkoutData.address?.pincode || '',
  });

  useEffect(() => {
    // Only fetch profile if the form is mostly empty (i.e. not already filled by cart context)
    if (!checkoutData.address?.name) {
      const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        if (currentUser) {
          try {
            const docRef = doc(db, 'users', currentUser.uid);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
              const profileData = docSnap.data();
              setFormData(prev => ({
                name: prev.name || profileData.name || '',
                phone: prev.phone || profileData.phone || '',
                address: prev.address || profileData.address || '',
                city: prev.city || profileData.city || '',
                district: prev.district || profileData.district || '',
                state: prev.state || profileData.state || '',
                pincode: prev.pincode || profileData.pincode || ''
              }));
            }
          } catch (error) {
            console.error("Error fetching profile:", error);
          }
        }
      });
      return () => unsubscribe();
    }
  }, [checkoutData.address]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCheckoutData({ address: formData });
    router.push('/checkout/preview');
  };

  return (
    <div>
      <h2 className="mb-4">Shipping Address</h2>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input type="text" name="phone" value={formData.phone} onChange={handleChange} required />
          </div>
        </div>
        
        <div className="form-group mb-4">
          <label>Address (House No, Building, Street)</label>
          <textarea name="address" value={formData.address} onChange={handleChange} required rows={3}></textarea>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="form-group">
            <label>City / Town</label>
            <input type="text" name="city" value={formData.city} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>District</label>
            <input type="text" name="district" value={formData.district} onChange={handleChange} required />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="form-group">
            <label>State</label>
            <input type="text" name="state" value={formData.state} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Pincode</label>
            <input type="text" name="pincode" value={formData.pincode} onChange={handleChange} required />
          </div>
        </div>
        
        <div className="mt-8 flex justify-between gap-4">
          <button type="button" onClick={() => router.push('/checkout/delivery')} className="btn-outline w-full md:w-auto">BACK</button>
          <button type="submit" className="btn-primary w-full md:w-auto">NEXT STEP</button>
        </div>
      </form>
    </div>
  );
}
