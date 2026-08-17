'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { createOrder } from '@/actions/order';
import { User, MapPin, Truck, CreditCard, ShoppingBag, Eye } from 'lucide-react';
import OrderItemImage from '@/components/OrderItemImage';

export default function PreviewPage() {
  const router = useRouter();
  const { cart, cartTotal, checkoutData, clearCart } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isSubmitting) return; // Prevent redirecting when cart is cleared during order placement
    
    if (cart.length === 0) {
      router.replace('/cart');
    } else if (!checkoutData.address || !checkoutData.address.name || !checkoutData.address.phone || !checkoutData.address.address || !checkoutData.address.city || !checkoutData.address.district || !checkoutData.address.state || !checkoutData.address.pincode) {
      router.replace('/checkout/address');
    } else if (!checkoutData.deliveryMethodId) {
      router.replace('/checkout/delivery');
    } else if (!checkoutData.paymentMethodId) {
      router.replace('/checkout/payment');
    }
  }, [cart, checkoutData, router, isSubmitting]);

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
    <div className="w-full box-border">
      
      {/* HEADER */}
      <div className="mb-8 md:mb-10 text-center md:text-left">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">Review Your Order</h2>
        <p className="text-secondary text-sm md:text-base">Please verify your details before placing the order.</p>
      </div>

      {/* INFORMATION CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 w-full box-border">
        
        {/* Customer Details */}
        <div className="card p-6 border border-border/50 rounded-xl bg-[#141414] flex flex-col w-full box-border">
          <h3 className="text-[#fbbf24] text-base mb-4 font-medium tracking-wide border-b border-border/30 pb-3">
            Customer Details
          </h3>
          <div className="flex flex-col gap-4">
            <div>
              <div className="text-secondary text-xs uppercase tracking-wider mb-1">Name</div>
              <div className="text-white font-medium">{checkoutData.address?.name}</div>
            </div>
            <div>
              <div className="text-secondary text-xs uppercase tracking-wider mb-1">Phone</div>
              <div className="text-white font-medium">{checkoutData.address?.phone}</div>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="card p-6 border border-border/50 rounded-xl bg-[#141414] flex flex-col w-full box-border">
          <h3 className="text-[#fbbf24] text-base mb-4 font-medium tracking-wide border-b border-border/30 pb-3">
            Delivery Address
          </h3>
          <div className="flex flex-col gap-3 text-white text-sm leading-relaxed" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
            <div>
              <div className="text-secondary text-xs uppercase tracking-wider mb-1">Address</div>
              <div>{checkoutData.address?.address}</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-secondary text-xs uppercase tracking-wider mb-1">City / Town</div>
                <div>{checkoutData.address?.city}</div>
              </div>
              <div>
                <div className="text-secondary text-xs uppercase tracking-wider mb-1">District</div>
                <div className="uppercase">{checkoutData.address?.district}</div>
              </div>
              <div>
                <div className="text-secondary text-xs uppercase tracking-wider mb-1">State</div>
                <div>{checkoutData.address?.state}</div>
              </div>
              <div>
                <div className="text-secondary text-xs uppercase tracking-wider mb-1">Pincode</div>
                <div>{checkoutData.address?.pincode}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Delivery & Payment Details */}
        <div className="card p-6 border border-border/50 rounded-xl bg-[#141414] flex flex-col w-full box-border">
          <h3 className="text-[#fbbf24] text-base mb-4 font-medium tracking-wide border-b border-border/30 pb-3">
            Delivery Details
          </h3>
          <div className="flex flex-col gap-4 mb-6">
            <div>
              <div className="text-secondary text-xs uppercase tracking-wider mb-1">Method</div>
              <div className="text-white font-medium">{checkoutData.deliveryMethod}</div>
            </div>
            <div>
              <div className="text-secondary text-xs uppercase tracking-wider mb-1">Zone</div>
              <div className="text-white font-medium">{checkoutData.deliveryZoneName || 'N/A'}</div>
            </div>
            <div>
              <div className="text-secondary text-xs uppercase tracking-wider mb-1">Charge</div>
              <div className="text-white font-medium">₹{Number(checkoutData.deliveryCharge || 0).toFixed(2)}</div>
            </div>
          </div>
          
          <h3 className="text-[#fbbf24] text-base mb-4 font-medium tracking-wide border-b border-border/30 pb-3">
            Payment Details
          </h3>
          <div>
            <div className="text-secondary text-xs uppercase tracking-wider mb-1">Method</div>
            <div className="text-white font-medium">{checkoutData.paymentMethodName || 'Not Selected'}</div>
          </div>
        </div>
      </div>

      {/* ORDER SUMMARY */}
      <div className="card border border-border/50 rounded-xl bg-[#141414] overflow-hidden mb-8 w-full box-border">
        <div className="p-6 border-b border-border/30">
          <h3 className="text-[#fbbf24] text-lg font-medium tracking-wide">
            Order Summary
          </h3>
        </div>
        
        <div className="p-6 flex flex-col gap-6">
          
          {/* Products List */}
          <div className="flex flex-col gap-6 border-b border-border/30 pb-6">
            {cart.map((item: any, i: number) => {
              let unitPrice = Number(item.product.price);
              let extraCharge = 0;
              if (item.size === '8 month - 1 year') {
                extraCharge = 100;
                unitPrice -= 100;
              }
              const finalProductPrice = (Number(item.product.price) * item.quantity).toFixed(2);
              
              const imageItem = {
                productImage: item.product.image || null,
                productName: item.product.name,
                productId: item.product.id
              };
              
              return (
                <div key={item.cartId || i} className="grid grid-cols-1 md:grid-cols-[150px_1fr] lg:grid-cols-[180px_1fr_160px] gap-6 w-full pb-6 border-b border-border/30 last:border-0 last:pb-0">
                  {/* Product Image */}
                  <div className="w-[110px] h-[140px] md:w-[150px] md:h-[190px] lg:w-[180px] lg:h-[220px] shrink-0 mx-auto md:mx-0 relative rounded-lg overflow-hidden bg-[#262626]">
                    <OrderItemImage item={imageItem} size="large" />
                  </div>
                  
                  {/* Product Details */}
                  <div className="flex flex-col text-sm md:text-base justify-center text-center md:text-left">
                    <h4 className="font-bold text-white mb-4 text-base md:text-lg">{item.product.name}</h4>
                    
                    <div className="flex flex-col gap-2 mx-auto md:mx-0">
                      {item.size && (
                        <div className="flex items-center gap-2">
                          <span className="text-secondary w-24">Size:</span>
                          <span className="text-white">{item.size}</span>
                        </div>
                      )}
                      {item.babyWeight && (
                        <div className="flex items-center gap-2">
                          <span className="text-secondary w-24">Baby Weight:</span>
                          <span className="text-white">{item.babyWeight}kg</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-secondary w-24">Quantity:</span>
                        <span className="text-white font-medium">{item.quantity}</span>
                      </div>
                    </div>
                  </div>

                  {/* Product Price */}
                  <div className="flex flex-col gap-2 justify-center text-center lg:text-right text-sm md:text-base mt-4 lg:mt-0">
                    <div className="flex lg:flex-col items-center lg:items-end justify-center lg:justify-start gap-2">
                      <span className="text-secondary lg:mb-1">Unit Price:</span>
                      <span className="text-white">₹{unitPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex lg:flex-col items-center lg:items-end justify-center lg:justify-start gap-2 mt-2 lg:mt-4">
                      <span className="text-secondary lg:mb-1">Final Price:</span>
                      <span className="text-white font-bold">₹{finalProductPrice}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Price Summary */}
          <div className="flex justify-end w-full">
            <div className="w-full md:w-[350px] flex flex-col gap-3 text-sm md:text-base">
              <div className="flex justify-between items-center text-secondary">
                <span>Subtotal</span>
                <span className="text-white">₹{Number(cartTotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-secondary">
                <span>Delivery Charge</span>
                <span className="text-white">₹{Number(checkoutData.deliveryCharge || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center border-t border-border/30 pt-4 mt-2">
                <span className="text-xl font-bold text-white">Total</span>
                <span className="text-2xl font-bold text-[#fbbf24]">₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ACTIONS */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 w-full mb-8">
        <button 
          onClick={() => router.push('/checkout/payment')} 
          disabled={isSubmitting}
          className="flex items-center justify-center w-full sm:w-[200px] text-white border border-border/50 bg-[#141414] hover:bg-[#1a1a1a] transition-colors"
          style={{ 
            padding: '1rem', 
            fontSize: '1rem', 
            fontWeight: '600', 
            borderRadius: '8px',
            minHeight: '50px',
            opacity: isSubmitting ? 0.5 : 1
          }}
        >
          ← BACK
        </button>
        <button 
          onClick={handleConfirm} 
          disabled={isSubmitting} 
          className="flex items-center justify-center w-full sm:w-[250px] transition-transform active:scale-95"
          style={{ 
            backgroundColor: '#fbbf24',
            color: '#000', 
            padding: '1rem', 
            fontSize: '1.1rem', 
            fontWeight: '700', 
            borderRadius: '8px',
            minHeight: '50px',
            opacity: isSubmitting ? 0.7 : 1,
            cursor: isSubmitting ? 'not-allowed' : 'pointer'
          }}
        >
          {isSubmitting ? 'PROCESSING...' : 'PLACE ORDER'}
        </button>
      </div>

    </div>
  );
}
