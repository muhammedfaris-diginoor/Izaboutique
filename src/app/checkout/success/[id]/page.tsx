'use client';

import { useEffect, useState, use } from 'react';
import { db } from '@/firebase/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { CheckCircle } from 'lucide-react';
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
    <div className="container mx-auto px-4 py-8" style={{ maxWidth: '1100px', overflowX: 'hidden' }}>
      {/* HEADER */}
      <div className="text-center mb-10 md:mb-12">
        <CheckCircle size={64} className="text-accent mx-auto mb-4" />
        <h2 className="mb-2 text-3xl md:text-4xl font-bold tracking-tight">Order Received</h2>
        <p className="text-secondary text-lg md:text-xl mb-1">Order ID: {order.orderNumber}</p>
        <p className="text-accent text-sm md:text-base font-medium uppercase tracking-wider">Status: {order.orderStatus || 'Pending Confirmation'}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mb-10">
        
        {/* LEFT COLUMN: DETAILS */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {order.address && (
            <div className="card p-5 md:p-8 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h3 className="text-accent text-lg md:text-xl mb-4 border-b border-border pb-3 font-semibold uppercase tracking-wider">Customer Details</h3>
                <p className="mb-1.5 font-bold text-white text-lg">{order.address.name}</p>
                <p className="text-secondary text-base">{order.address.phone}</p>
              </div>
              <div>
                <h3 className="text-accent text-lg md:text-xl mb-4 border-b border-border pb-3 font-semibold uppercase tracking-wider">Delivery Address</h3>
                <div className="text-secondary text-base leading-relaxed">
                  <p className="mb-1 text-white">{order.address.address}</p>
                  <p className="mb-1">{order.address.city}</p>
                  <p className="mb-1 font-semibold text-accent">{order.address.district}</p>
                  <p className="mb-1">{order.address.state}</p>
                  <p>{order.address.pincode}</p>
                </div>
              </div>
            </div>
          )}

          <div className="card p-5 md:p-8 grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <h3 className="text-accent text-lg md:text-xl mb-4 border-b border-border pb-3 font-semibold uppercase tracking-wider">Delivery Details</h3>
              <div className="flex flex-col gap-3">
                <div>
                  <span className="text-secondary text-xs md:text-sm uppercase tracking-wider block mb-0.5">Method</span>
                  <span className="text-base font-medium text-white">{order.deliveryMethod}</span>
                </div>
                <div>
                  <span className="text-secondary text-xs md:text-sm uppercase tracking-wider block mb-0.5">Zone</span>
                  <span className="text-base text-white">{order.deliveryZoneName || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-secondary text-xs md:text-sm uppercase tracking-wider block mb-0.5">Charge</span>
                  <span className="text-base text-white font-semibold">₹{Number(order.deliveryCharge || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-accent text-lg md:text-xl mb-4 border-b border-border pb-3 font-semibold uppercase tracking-wider">Payment Details</h3>
              <div className="flex flex-col gap-3">
                <div>
                  <span className="text-secondary text-xs md:text-sm uppercase tracking-wider block mb-0.5">Payment Method</span>
                  <span className="text-base font-medium text-white">{order.paymentMethodName}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: PRODUCTS & SUMMARY */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="card p-5 md:p-8">
            <h3 className="text-accent text-xl md:text-2xl mb-6 border-b border-border pb-3 font-bold">Order Summary</h3>
            
            <div className="flex flex-col gap-6 md:gap-8 mb-8">
              {order.items && order.items.map((item: any, i: number) => {
                let unitPrice = Number(item.price);
                let extraCharge = 0;
                if (item.size === '8 month - 1 year') {
                  extraCharge = 100;
                  unitPrice -= 100;
                }
                const finalProductPrice = (Number(item.price) * item.quantity).toFixed(2);
                
                return (
                  <div key={i} className="flex flex-col items-center sm:items-start sm:flex-row gap-5 border-b border-border/50 pb-6 last:border-0 last:pb-0">
                    <div className="w-full sm:w-[120px] shrink-0 flex justify-center" style={{ maxWidth: '320px' }}>
                      <div className="w-full aspect-square relative rounded-md overflow-hidden bg-[#262626]" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <OrderItemImage item={item} size="large" />
                      </div>
                    </div>
                    <div className="flex-1 w-full text-center sm:text-left flex flex-col justify-center">
                      <p className="font-bold text-lg md:text-xl mb-2 text-white leading-tight">{item.productName}</p>
                      
                      <div className="flex flex-col gap-1.5 mb-4 text-secondary text-sm md:text-base">
                        {item.size && <p>Size: <span className="text-white">{item.size}</span></p>}
                        {item.babyWeight && <p>Weight: <span className="text-white">{item.babyWeight}kg</span></p>}
                        <p>Quantity: <span className="text-white font-medium">{item.quantity}</span></p>
                      </div>

                      <div className="bg-[#1a1a1a] rounded p-3 text-left">
                        <div className="flex justify-between items-center text-sm md:text-base mb-1">
                          <span className="text-secondary">Unit Price:</span>
                          <span className="text-white">₹{unitPrice.toFixed(2)}</span>
                        </div>
                        {extraCharge > 0 && (
                          <div className="flex justify-between items-center text-sm md:text-base mb-1">
                            <span className="text-secondary">Size Extra Charge:</span>
                            <span className="text-accent">+₹{extraCharge.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between items-center text-sm md:text-base mt-2 pt-2 border-t border-border">
                          <span className="text-secondary font-medium">Final Price:</span>
                          <span className="text-white font-bold">₹{finalProductPrice}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-background/80 rounded-xl p-5 border border-border">
              <div className="flex justify-between items-center mb-3 text-secondary text-base md:text-lg">
                <span>Subtotal</span>
                <span>₹{Number(order.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center mb-5 text-secondary text-base md:text-lg">
                <span>Delivery Charge</span>
                <span>₹{Number(order.deliveryCharge || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center border-t border-border pt-4">
                <span className="text-xl md:text-2xl font-bold text-white">Total</span>
                <span className="text-2xl md:text-3xl font-bold text-accent">₹{Number(order.total).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* WHATSAPP CTA - FULL WIDTH RESPONSIVE BLOCK */}
      <div className="bg-[#111] border border-[#25D366]/40 p-6 md:p-10 rounded-2xl text-center shadow-lg shadow-[#25D366]/5 relative overflow-hidden mb-12">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#25D366] to-transparent opacity-50"></div>
        
        <p className="mb-6 md:mb-8 font-semibold text-[#fbbf24] text-base md:text-xl leading-relaxed max-w-3xl mx-auto">
          Important: Please send your order details to us on WhatsApp. Your order will be confirmed only after we reply to you on WhatsApp and provide/confirm the payment details. Please wait for our WhatsApp confirmation before making any payment.
        </p>
        
        <div className="flex justify-center">
          <a 
            href={whatsappLink} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center w-full sm:w-auto"
            style={{ 
              backgroundColor: '#25D366', 
              color: '#fff', 
              padding: '1.25rem 2rem', 
              fontSize: '1rem', 
              fontWeight: '700', 
              textTransform: 'uppercase', 
              letterSpacing: '0.05em', 
              borderRadius: '50px',
              textDecoration: 'none',
              boxShadow: '0 4px 14px 0 rgba(37, 211, 102, 0.39)',
              minHeight: '60px' // Comfortable touch target on mobile
            }}
          >
            <span className="truncate">Send Order Details to WhatsApp</span>
          </a>
        </div>
        
        <p className="text-secondary text-sm md:text-base mt-6 md:mt-8 max-w-2xl mx-auto leading-relaxed">
          After sending the order details, please wait for our reply. We will confirm your order and share the required payment details through WhatsApp.
        </p>
      </div>
    </div>
  );
}
