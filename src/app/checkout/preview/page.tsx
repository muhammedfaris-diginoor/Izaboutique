'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { createOrder } from '@/actions/order';

export default function PreviewPage() {
  const router = useRouter();
  const { cart, cartTotal, checkoutData, clearCart } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isSubmitting) return; // Prevent redirecting when cart is cleared during order placement
    
    if (cart.length === 0) {
      router.replace('/cart');
    } else if (!checkoutData.address || !checkoutData.address.name) {
      router.replace('/checkout/address');
    } else if (!checkoutData.deliveryMethodId) {
      router.replace('/checkout/delivery');
    } else if (!checkoutData.paymentMethodId) {
      router.replace('/checkout/payment');
    }
  }, [cart, checkoutData.address, checkoutData.deliveryMethodId, checkoutData.paymentMethodId, router, isSubmitting]);

  if ((cart.length === 0 || !checkoutData.address || !checkoutData.address.name || !checkoutData.deliveryMethodId || !checkoutData.paymentMethodId) && !isSubmitting) return null;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    const res = await createOrder(cart, checkoutData);
    
    if (res.success && res.orderId) {
      clearCart();
      router.push(`/checkout/success/${res.orderId}`);
    } else {
      alert('Something went wrong. Please try again.');
      setIsSubmitting(false);
    }
  };

  const total = cartTotal + (checkoutData.deliveryCharge || 0);

  return (
    <div>
      <h2 className="mb-4">Order Summary</h2>
      
      <div className="mb-6">
        <h3 className="mb-2 text-accent">Items</h3>
        <div style={{ overflowX: 'auto', paddingBottom: '0.5rem' }}>
          <div style={{ minWidth: '320px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {cart.map(item => (
              <div key={item.cartId} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                <div>
                  <span style={{ fontWeight: 600 }}>{item.product.name}</span> x {item.quantity}
                  {item.size && <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginLeft: '0.5rem' }}>(Size: {item.size})</span>}
                  {item.babyWeight && <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginLeft: '0.5rem' }}>(Weight: {item.babyWeight}kg)</span>}
                </div>
                <span>₹{(item.product.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="mb-2 text-accent">Delivery</h3>
        <p>
          {checkoutData.deliveryMethod} 
          {checkoutData.deliveryZoneName && <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginLeft: '0.5rem' }}>({checkoutData.deliveryZoneName})</span>}
          {' '} - ₹{checkoutData.deliveryCharge.toFixed(2)}
        </p>
        
        {checkoutData.address && (
          <div className="mt-2 text-secondary text-sm">
            <p>{checkoutData.address.name}, {checkoutData.address.phone}</p>
            <p>{checkoutData.address.address}</p>
            <p>{checkoutData.address.city}, {checkoutData.address.district}</p>
            <p>{checkoutData.address.state} - {checkoutData.address.pincode}</p>
          </div>
        )}
      </div>

      <div className="mb-6">
        <h3 className="mb-2 text-accent">Payment</h3>
        <p>{checkoutData.paymentMethodName}</p>
        {checkoutData.paymentMethodName?.toLowerCase().includes('upi') || checkoutData.paymentMethodName?.toLowerCase().includes('bank transfer') ? (
           <p className="mt-1 text-sm text-secondary">
             Important: For {checkoutData.paymentMethodName} details, please contact us on WhatsApp before making the payment.
           </p>
        ) : null}
      </div>

      <div className="border-t border-border pt-4 mb-8">
        <div className="flex justify-between font-bold text-xl">
          <span>Total</span>
          <span className="text-accent">₹{total.toFixed(2)}</span>
        </div>
      </div>

      <div className="form-actions">
        <button onClick={() => router.push('/checkout/payment')} className="btn-outline">Back</button>
        <button onClick={handleConfirm} disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? 'Processing...' : 'PLACE ORDER'}
        </button>
      </div>
    </div>
  );
}
