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
    } else if (!checkoutData.address || !checkoutData.address.name) {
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
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 md:mb-10 gap-6">
        <div className="flex items-center gap-4">
          <div className="text-[#fbbf24] flex-shrink-0">
             <Eye size={52} strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-1">Review Your Order</h2>
            <p className="text-secondary text-sm md:text-base">Please verify your details before placing the order.</p>
          </div>
        </div>
      </div>

      {/* INFORMATION GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8 w-full box-border">
        
        {/* Customer Details */}
        <div className="card lg:row-span-2 p-5 md:p-6 border border-border/50 rounded-xl bg-[#141414] flex flex-col w-full box-border">
          <h3 className="text-[#fbbf24] text-sm md:text-base mb-5 flex items-center gap-2 font-medium tracking-wide border-b border-border/30 pb-3">
            <User size={16} />
            Customer Details
          </h3>
          <div className="grid grid-cols-[80px_1fr] md:grid-cols-[100px_1fr] gap-x-4 gap-y-4 text-sm">
            <div className="text-secondary">Name</div>
            <div className="text-white font-medium">{checkoutData.address?.name}</div>
            
            <div className="text-secondary">Phone</div>
            <div className="text-white font-medium">{checkoutData.address?.phone}</div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="card lg:row-span-2 p-5 md:p-6 border border-border/50 rounded-xl bg-[#141414] flex flex-col w-full box-border">
          <h3 className="text-[#fbbf24] text-sm md:text-base mb-5 flex items-center gap-2 font-medium tracking-wide border-b border-border/30 pb-3">
            <MapPin size={16} />
            Delivery Address
          </h3>
          <div className="text-white text-sm leading-relaxed" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
             {checkoutData.address?.address}<br/>
             {checkoutData.address?.city}<br/>
             <span className="uppercase">{checkoutData.address?.district}</span><br/>
             {checkoutData.address?.state}<br/>
             {checkoutData.address?.pincode}
          </div>
        </div>

        {/* Delivery Details */}
        <div className="card p-5 md:p-6 border border-border/50 rounded-xl bg-[#141414] w-full box-border">
          <h3 className="text-[#fbbf24] text-sm md:text-base mb-4 flex items-center gap-2 font-medium tracking-wide border-b border-border/30 pb-3">
            <Truck size={16} />
            Delivery Details
          </h3>
          <div className="grid grid-cols-[70px_1fr] gap-x-4 gap-y-3 text-sm">
            <div className="text-secondary">Method</div>
            <div className="text-white font-medium">{checkoutData.deliveryMethod}</div>
            
            <div className="text-secondary">Zone</div>
            <div className="text-white font-medium">{checkoutData.deliveryZoneName || 'N/A'}</div>
            
            <div className="text-secondary">Charge</div>
            <div className="text-white font-medium">₹{Number(checkoutData.deliveryCharge || 0).toFixed(2)}</div>
          </div>
        </div>

        {/* Payment Details */}
        <div className="card p-5 md:p-6 border border-border/50 rounded-xl bg-[#141414] w-full box-border flex flex-col justify-between">
          <div>
            <h3 className="text-[#fbbf24] text-sm md:text-base mb-4 flex items-center gap-2 font-medium tracking-wide border-b border-border/30 pb-3">
              <CreditCard size={16} />
              Payment Details
            </h3>
            <div className="grid grid-cols-[70px_1fr] gap-x-4 gap-y-3 text-sm items-center">
              <div className="text-secondary leading-tight">Payment<br/>Method</div>
              <div className="text-white font-medium">{checkoutData.paymentMethodName}</div>
            </div>
          </div>
          {(checkoutData.paymentMethodName?.toLowerCase().includes('upi') || checkoutData.paymentMethodName?.toLowerCase().includes('bank transfer')) && (
            <div className="mt-4 pt-4 border-t border-border/30 text-xs text-secondary leading-relaxed">
              * Note: Please contact us on WhatsApp before making the payment.
            </div>
          )}
        </div>
      </div>

      {/* ORDER SUMMARY */}
      <div className="card border border-border/50 rounded-xl bg-[#141414] overflow-hidden mb-8 w-full box-border">
        <div className="p-5 md:p-6 border-b border-border/30">
          <h3 className="text-[#fbbf24] text-sm md:text-base flex items-center gap-2 font-medium tracking-wide">
            <ShoppingBag size={18} />
            Order Summary
          </h3>
        </div>
        
        <div className="p-5 md:p-6 flex flex-col lg:flex-row gap-8 lg:gap-10">
          
          {/* Products List */}
          <div className="flex-1 flex flex-col gap-6">
            {cart.map((item: any, i: number) => {
              let unitPrice = Number(item.product.price);
              let extraCharge = 0;
              if (item.size === '8 month - 1 year') {
                extraCharge = 100;
                unitPrice -= 100;
              }
              const finalProductPrice = (Number(item.product.price) * item.quantity).toFixed(2);
              
              // Map cart item to OrderItemImage expected format
              const imageItem = {
                productImage: item.product.image || null,
                productName: item.product.name,
                productId: item.product.id
              };
              
              return (
                <div key={item.cartId || i} className="flex flex-col sm:flex-row gap-5 pb-6 border-b border-border/30 last:border-0 last:pb-0">
                  {/* Product Image */}
                  <div className="w-full sm:w-[240px] shrink-0 mx-auto sm:mx-0">
                    <div className="w-full aspect-[4/3] sm:aspect-auto sm:h-[180px] relative rounded-lg overflow-hidden bg-[#262626] flex items-center justify-center">
                      <OrderItemImage item={imageItem} size="large" />
                    </div>
                  </div>
                  
                  {/* Product Details */}
                  <div className="flex-1 text-sm md:text-base flex flex-col justify-center">
                    <h4 className="font-bold text-white mb-4 text-base md:text-lg text-center sm:text-left">{item.product.name}</h4>
                    
                    <div className="grid grid-cols-[100px_1fr] gap-x-4 gap-y-2 mb-4 text-sm mx-auto sm:mx-0 max-w-xs sm:max-w-none">
                      {item.size && (
                        <>
                          <div className="text-secondary">Size</div>
                          <div className="text-white">{item.size}</div>
                        </>
                      )}
                      {item.babyWeight && (
                        <>
                          <div className="text-secondary">Baby Weight</div>
                          <div className="text-white">{item.babyWeight}kg</div>
                        </>
                      )}
                      <div className="text-secondary">Quantity</div>
                      <div className="text-white">{item.quantity}</div>
                    </div>

                    <div className="w-full h-px bg-border/30 my-4 hidden sm:block"></div>
                    <div className="w-full h-px bg-border/30 my-3 block sm:hidden"></div>

                    <div className="grid grid-cols-[100px_1fr] gap-x-4 gap-y-2 text-sm mx-auto sm:mx-0 max-w-xs sm:max-w-none">
                      <div className="text-secondary">Unit Price</div>
                      <div className="text-white">₹{unitPrice.toFixed(2)}</div>
                      <div className="text-secondary">Final Price</div>
                      <div className="text-white font-medium">₹{finalProductPrice}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Price Summary */}
          <div className="lg:w-[340px] shrink-0 border-t lg:border-t-0 lg:border-l border-border/30 pt-6 lg:pt-0 lg:pl-10 flex flex-col justify-center">
            <div className="flex justify-between items-center text-sm md:text-base text-secondary mb-4">
              <span>Subtotal</span>
              <span className="text-white">₹{Number(cartTotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm md:text-base text-secondary mb-6">
              <span>Delivery Charge</span>
              <span className="text-white">₹{Number(checkoutData.deliveryCharge || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center border-t border-border/30 pt-6">
              <span className="text-xl font-bold text-white">Total</span>
              <span className="text-2xl font-bold text-[#fbbf24]">₹{total.toFixed(2)}</span>
            </div>
          </div>

        </div>
      </div>

      {/* ACTIONS */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 mt-10 w-full mb-8">
        <button 
          onClick={() => router.push('/checkout/payment')} 
          disabled={isSubmitting}
          className="order-2 sm:order-1 flex items-center justify-center w-full sm:w-auto text-white border border-border/50 bg-[#141414] hover:bg-[#1a1a1a] transition-colors"
          style={{ 
            padding: '1rem 2.5rem', 
            fontSize: '1rem', 
            fontWeight: '600', 
            borderRadius: '8px',
            minHeight: '50px',
            opacity: isSubmitting ? 0.5 : 1
          }}
        >
          BACK
        </button>
        <button 
          onClick={handleConfirm} 
          disabled={isSubmitting} 
          className="order-1 sm:order-2 flex items-center justify-center w-full sm:w-auto transition-transform active:scale-95"
          style={{ 
            backgroundColor: '#fbbf24',
            color: '#000', 
            padding: '1rem 3rem', 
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
