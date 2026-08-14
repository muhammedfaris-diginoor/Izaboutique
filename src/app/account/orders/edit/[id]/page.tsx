'use client';

import { useEffect, useState, use } from 'react';
import { db, auth } from '@/firebase/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function EditOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.push(`/login?redirect=/account/orders/edit/${orderId}`);
      } else {
        setUser(currentUser);
      }
    });
    return () => unsubscribe();
  }, [router, orderId]);

  useEffect(() => {
    async function fetchOrder() {
      if (!user) return;
      try {
        const docRef = doc(db, 'orders', orderId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          // Security checks
          if (data.userId !== user.uid) {
            alert('Unauthorized');
            router.push('/account/orders');
            return;
          }
          if (data.orderStatus !== 'Confirmation Pending' && data.orderStatus !== 'new' && data.orderStatus !== 'pending') {
            alert('This order can no longer be edited as it is already being processed.');
            router.push('/account/orders');
            return;
          }
          
          setOrder({ id: docSnap.id, ...data });
        } else {
          router.push('/account/orders');
        }
      } catch (error) {
        console.error("Error fetching order:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [user, orderId, router]);

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setOrder((prev: any) => ({
      ...prev,
      address: {
        ...prev.address,
        [name]: value
      }
    }));
  };

  const handleItemChange = (itemIndex: number, field: string, value: string) => {
    setOrder((prev: any) => {
      const updatedItems = [...prev.items];
      
      if (field === 'size') {
        updatedItems[itemIndex].size = value;
      } else {
        // Parse existing custom measurements or create new object
        let currentCustom = updatedItems[itemIndex].customMeasurements 
          ? (typeof updatedItems[itemIndex].customMeasurements === 'string' ? JSON.parse(updatedItems[itemIndex].customMeasurements) : updatedItems[itemIndex].customMeasurements)
          : {};
        
        currentCustom[field] = value;
        // Stringify back to fit the DB schema which stores it as a string
        updatedItems[itemIndex].customMeasurements = JSON.stringify(currentCustom);
      }
      
      return { ...prev, items: updatedItems };
    });
  };

  const parseCustom = (customStr: any, field: string) => {
    if (!customStr) return '';
    try {
      const obj = typeof customStr === 'string' ? JSON.parse(customStr) : customStr;
      return obj[field] || '';
    } catch {
      return '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        address: order.address,
        items: order.items
      });
      alert('Order updated successfully!');
      router.push('/account/orders');
    } catch (error) {
      console.error("Error updating order:", error);
      alert('Failed to update order. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-secondary" style={{ padding: '2rem' }}>Loading order details...</div>;
  }

  if (!order) return null;

  return (
    <div className="card" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 className="text-2xl text-accent">Edit Order {order.orderNumber}</h1>
        <Link href="/account/orders" className="btn-outline">Cancel</Link>
      </div>
      
      <p className="text-secondary mb-6">
        You can update your shipping details and item sizes/measurements before your order is confirmed.
      </p>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Shipping Address Section */}
        <div>
          <h2 className="text-xl mb-4 text-accent" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Shipping Details</h2>
          {order.address ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name">Full Name</label>
                  <input type="text" id="name" name="name" value={order.address.name} onChange={handleAddressChange} required />
                </div>
                <div>
                  <label htmlFor="phone">Phone Number</label>
                  <input type="tel" id="phone" name="phone" value={order.address.phone} onChange={handleAddressChange} required />
                </div>
              </div>
              <div>
                <label htmlFor="address">Street Address</label>
                <textarea id="address" name="address" value={order.address.address} onChange={handleAddressChange} required rows={2}></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="city">City/Town</label>
                  <input type="text" id="city" name="city" value={order.address.city} onChange={handleAddressChange} required />
                </div>
                <div>
                  <label htmlFor="district">District</label>
                  <input type="text" id="district" name="district" value={order.address.district} onChange={handleAddressChange} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="state">State</label>
                  <input type="text" id="state" name="state" value={order.address.state} onChange={handleAddressChange} required />
                </div>
                <div>
                  <label htmlFor="pincode">Pincode / ZIP</label>
                  <input type="text" id="pincode" name="pincode" value={order.address.pincode} onChange={handleAddressChange} required />
                </div>
              </div>
            </div>
          ) : (
            <p>Store Pickup - No Shipping Address Provided.</p>
          )}
        </div>

        {/* Order Items Section */}
        <div>
          <h2 className="text-xl mb-4 text-accent" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Item Specifications</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {order.items.map((item: any, idx: number) => (
              <div key={idx} style={{ padding: '1rem', backgroundColor: 'var(--background-secondary)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 className="font-bold">{item.productName}</h3>
                  <span className="text-secondary">Qty: {item.quantity}</span>
                </div>
                
                <div style={{ marginBottom: '1rem' }}>
                  <label>Size / Baby Size</label>
                  <input 
                    type="text" 
                    placeholder="e.g. S, M, L, 2 month - 3 month" 
                    value={item.size || ''} 
                    onChange={(e) => handleItemChange(idx, 'size', e.target.value)}
                  />
                </div>
                
                <div style={{ marginBottom: '1rem' }}>
                  <label>Baby Weight (kg)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 4.5" 
                    value={item.babyWeight || ''} 
                    onChange={(e) => handleItemChange(idx, 'babyWeight', e.target.value)}
                  />
                </div>
                
                <div>
                  <label>Custom Measurements (Optional)</label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <input 
                      type="number" step="0.1" placeholder="Chest" 
                      value={parseCustom(item.customMeasurements, 'chest')}
                      onChange={(e) => handleItemChange(idx, 'chest', e.target.value)}
                    />
                    <input 
                      type="number" step="0.1" placeholder="Waist" 
                      value={parseCustom(item.customMeasurements, 'waist')}
                      onChange={(e) => handleItemChange(idx, 'waist', e.target.value)}
                    />
                    <input 
                      type="number" step="0.1" placeholder="Length" 
                      value={parseCustom(item.customMeasurements, 'length')}
                      onChange={(e) => handleItemChange(idx, 'length', e.target.value)}
                    />
                    <input 
                      type="number" step="0.1" placeholder="Shoulder" 
                      value={parseCustom(item.customMeasurements, 'shoulder')}
                      onChange={(e) => handleItemChange(idx, 'shoulder', e.target.value)}
                    />
                  </div>
                  <textarea 
                    placeholder="Additional Notes..." 
                    rows={2} 
                    className="mt-2"
                    value={parseCustom(item.customMeasurements, 'notes')}
                    onChange={(e) => handleItemChange(idx, 'notes', e.target.value)}
                  ></textarea>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <button type="submit" className="btn-primary" disabled={saving} style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}>
            {saving ? 'Saving Changes...' : 'Save Order Changes'}
          </button>
        </div>

      </form>
    </div>
  );
}
