'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { createOrder } from '@/actions/order';
import { CheckCircle } from 'lucide-react';

export default function PreviewPage() {
  const router = useRouter();
  const { cart, cartTotal, checkoutData, clearCart } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<{whatsappLink: string} | null>(null);

  useEffect(() => {
    if (cart.length === 0 && !successData) {
      router.replace('/cart');
    } else if (!checkoutData.address || !checkoutData.address.name) {
      router.replace('/checkout/address');
    } else if (!checkoutData.deliveryMethodId) {
      router.replace('/checkout/delivery');
    } else if (!checkoutData.paymentMethodId && !successData) {
      router.replace('/checkout/payment');
    }
  }, [cart, checkoutData.address, checkoutData.deliveryMethodId, checkoutData.paymentMethodId, successData, router]);

  if ((cart.length === 0 || !checkoutData.address || !checkoutData.address.name || !checkoutData.deliveryMethodId || !checkoutData.paymentMethodId) && !successData) return null;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    const res = await createOrder(cart, checkoutData);
    
    if (res.success && res.whatsappLink) {
      setSuccessData({ whatsappLink: res.whatsappLink });
      clearCart();
    } else {
      alert('Something went wrong. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div className="text-center py-8">
        <CheckCircle size={64} className="text-accent mx-auto mb-4" />
        <h2 className="mb-4 text-3xl">Order Generated!</h2>
        <p className="text-secondary mb-8 max-w-md mx-auto">
          Your order has been recorded. To complete the purchase, please confirm it via WhatsApp. We will provide payment details there.
        </p>
        <a 
          href={successData.whatsappLink} 
          target="_blank" 
          rel="noopener noreferrer"
          className="btn-primary"
          style={{ backgroundColor: '#25D366', color: '#fff' }}
        >
          Confirm on WhatsApp
        </a>
      </div>
    );
  }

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
