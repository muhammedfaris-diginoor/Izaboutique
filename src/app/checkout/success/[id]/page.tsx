'use client';

import { useEffect, useState, use } from 'react';
import { db } from '@/firebase/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { CheckCircle, User, MapPin, Truck, CreditCard, ShoppingBag, AlertCircle, MessageCircle } from 'lucide-react';
import OrderItemImage from '@/components/OrderItemImage';

export default function OrderSuccessPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrder() {
      try {
        const docRef = doc(db, 'orders', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setOrder({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (error) {
        console.error("Error fetching order:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [id]);

  if (loading) {
    return <div className="container p-8 text-center text-secondary">Loading confirmation...</div>;
  }

  if (!order) {
    return <div className="container p-8 text-center text-secondary">Order not found.</div>;
  }

  const whatsappLink = order.whatsappLink || `https://wa.me/919605737160?text=${encodeURIComponent(`*IZA BOUTIQUE ORDER*\n\n*Order ID:* ${order.orderNumber}\n\nPlease confirm my order.`)}`;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12" style={{ maxWidth: '1100px', overflowX: 'hidden', boxSizing: 'border-box' }}>
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 md:mb-10 gap-6">
        <div className="flex items-center gap-4">
          <div className="text-[#fbbf24] flex-shrink-0">
             <CheckCircle size={52} strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-1">Order Received</h2>
            <p className="text-secondary text-sm md:text-base">Thank you! We've received your order.</p>
          </div>
        </div>
        
        <div className="flex flex-col items-start md:items-end gap-2 text-sm md:text-base w-full md:w-auto">
          <p className="text-secondary">Order ID: <span className="text-white font-medium">{order.orderNumber}</span></p>
          <div className="flex items-center gap-2">
            <span className="text-secondary">Status:</span>
            <span className="px-3 py-1 rounded-full border border-[#fbbf24]/30 text-[#fbbf24] bg-[#fbbf24]/5 text-xs font-medium tracking-wide">
              {order.orderStatus || 'Pending Confirmation'}
            </span>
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
            <div className="text-white font-medium">{order.address?.name}</div>
            
            <div className="text-secondary">Phone</div>
            <div className="text-white font-medium">{order.address?.phone}</div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="card lg:row-span-2 p-5 md:p-6 border border-border/50 rounded-xl bg-[#141414] flex flex-col w-full box-border">
          <h3 className="text-[#fbbf24] text-sm md:text-base mb-5 flex items-center gap-2 font-medium tracking-wide border-b border-border/30 pb-3">
            <MapPin size={16} />
            Delivery Address
          </h3>
          <div className="text-white text-sm leading-relaxed" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
             {order.address?.address}<br/>
             {order.address?.city}<br/>
             <span className="uppercase">{order.address?.district}</span><br/>
             {order.address?.state}<br/>
             {order.address?.pincode}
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
            <div className="text-white font-medium">{order.deliveryMethod}</div>
            
            <div className="text-secondary">Zone</div>
            <div className="text-white font-medium">{order.deliveryZoneName || 'N/A'}</div>
            
            <div className="text-secondary">Charge</div>
            <div className="text-white font-medium">₹{Number(order.deliveryCharge || 0).toFixed(2)}</div>
          </div>
        </div>

        {/* Payment Details */}
        <div className="card p-5 md:p-6 border border-border/50 rounded-xl bg-[#141414] w-full box-border">
          <h3 className="text-[#fbbf24] text-sm md:text-base mb-4 flex items-center gap-2 font-medium tracking-wide border-b border-border/30 pb-3">
            <CreditCard size={16} />
            Payment Details
          </h3>
          <div className="grid grid-cols-[70px_1fr] gap-x-4 gap-y-3 text-sm items-center">
            <div className="text-secondary leading-tight">Payment<br/>Method</div>
            <div className="text-white font-medium">{order.paymentMethodName}</div>
          </div>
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
            {order.items && order.items.map((item: any, i: number) => {
              let unitPrice = Number(item.price);
              let extraCharge = 0;
              if (item.size === '8 month - 1 year') {
                extraCharge = 100;
                unitPrice -= 100;
              }
              const finalProductPrice = (Number(item.price) * item.quantity).toFixed(2);
              
              return (
                <div key={i} className="flex flex-col sm:flex-row gap-5 pb-6 border-b border-border/30 last:border-0 last:pb-0">
                  {/* Product Image */}
                  <div className="w-full sm:w-[240px] shrink-0 mx-auto sm:mx-0">
                    <div className="w-full aspect-[4/3] sm:aspect-auto sm:h-[180px] relative rounded-lg overflow-hidden bg-[#262626] flex items-center justify-center">
                      <OrderItemImage item={item} size="large" />
                    </div>
                  </div>
                  
                  {/* Product Details */}
                  <div className="flex-1 text-sm md:text-base flex flex-col justify-center">
                    <h4 className="font-bold text-white mb-4 text-base md:text-lg text-center sm:text-left">{item.productName}</h4>
                    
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
              <span className="text-white">₹{Number(order.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm md:text-base text-secondary mb-6">
              <span>Delivery Charge</span>
              <span className="text-white">₹{Number(order.deliveryCharge || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center border-t border-border/30 pt-6">
              <span className="text-xl font-bold text-white">Total</span>
              <span className="text-2xl font-bold text-[#fbbf24]">₹{Number(order.total).toFixed(2)}</span>
            </div>
          </div>

        </div>
      </div>

      {/* WHATSAPP CTA */}
      <div className="border border-[#fbbf24]/40 rounded-xl bg-[#141414] overflow-hidden p-6 md:p-10 w-full box-border">
        <div className="flex items-start gap-4 md:gap-6 max-w-3xl mx-auto mb-8">
          <AlertCircle size={40} className="text-[#fbbf24] flex-shrink-0 mt-1" strokeWidth={1.5} />
          <div>
            <h4 className="text-[#fbbf24] font-semibold text-base md:text-lg mb-2">
              Important: Please send your order details to us on WhatsApp.
            </h4>
            <p className="text-secondary text-sm md:text-base leading-relaxed">
              Your order will be confirmed only after we reply to you on WhatsApp and provide/confirm the payment details. Please wait for our WhatsApp confirmation before making any payment.
            </p>
          </div>
        </div>
        
        <div className="text-center w-full">
          <a 
            href={whatsappLink} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center w-full sm:w-auto gap-3 mx-auto inline-flex box-border"
            style={{ 
              backgroundColor: '#1E8E3E',
              color: '#fff', 
              padding: '1rem 2.5rem', 
              fontSize: '1rem', 
              fontWeight: '600', 
              borderRadius: '8px',
              textDecoration: 'none',
              minHeight: '50px'
            }}
          >
            <MessageCircle size={20} className="flex-shrink-0" />
            <span className="truncate">SEND ORDER DETAILS TO WHATSAPP</span>
          </a>
          
          <p className="text-secondary text-xs md:text-sm mt-5 leading-relaxed text-center max-w-2xl mx-auto">
            After sending the order details, please wait for our reply.<br className="hidden sm:block"/> We will confirm your order and share the required payment details through WhatsApp.
          </p>
        </div>
      </div>
      
    </div>
  );
}
