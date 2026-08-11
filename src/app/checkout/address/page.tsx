'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';

export default function AddressPage() {
  const router = useRouter();
  const { checkoutData, updateCheckoutData, cart } = useCart();

  if (cart.length === 0) {
    router.push('/cart');
    return null;
  }

  if (checkoutData.deliveryMethod === 'Store Pickup') {
    router.push('/checkout/preview');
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
        
        <div className="form-actions">
          <button type="button" onClick={() => router.push('/checkout/delivery')} className="btn-outline">Back</button>
          <button type="submit" className="btn-primary">Next Step</button>
        </div>
      </form>
    </div>
  );
}
