'use client';

import { useEffect, useState, use } from 'react';
import { db } from '@/firebase/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { AlertCircle, MessageCircle } from 'lucide-react';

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
    return <div className="container p-8 text-center text-secondary min-h-[50vh] flex items-center justify-center">Loading confirmation...</div>;
  }

  if (!order) {
    return <div className="container p-8 text-center text-secondary min-h-[50vh] flex items-center justify-center">Order not found.</div>;
  }

  const whatsappLink = order.whatsappLink || `https://wa.me/919605737160?text=${encodeURIComponent(`*IZA BOUTIQUE ORDER*\n\n*Order ID:* ${order.orderNumber}\n\nPlease confirm my order.`)}`;

  return (
    <div className="container mx-auto flex items-center justify-center min-h-[60vh] py-8 w-full">
      
      {/* WHATSAPP CTA - STRICT VERTICAL FLOW */}
      <div 
        className="border border-[#fbbf24]/30 rounded-[12px] md:rounded-[14px] bg-[#141414] overflow-hidden shadow-lg shadow-[#fbbf24]/5 box-border" 
        style={{ 
          maxWidth: '850px', 
          width: 'calc(100% - 32px)', 
          margin: '16px auto',
          padding: '20px'
        }}
      >
        <div className="md:p-[8px] lg:p-[12px]">
          {/* TOP: ICON + HEADING */}
          <div className="flex items-start gap-3 md:gap-4 mb-4 md:mb-5 w-full">
            <AlertCircle size={28} className="text-[#fbbf24] flex-shrink-0 mt-[2px] md:mt-[4px]" strokeWidth={2} />
            <h2 className="text-[#fbbf24] font-semibold text-[20px] md:text-[24px] leading-[1.4] m-0">
              Important: Please send your order details to us on WhatsApp.
            </h2>
          </div>
          
          {/* MIDDLE: DESCRIPTION */}
          <div className="mb-8 md:mb-10 w-full">
            <p className="text-white text-[14px] md:text-[17px] leading-[1.5] md:leading-[1.6] m-0">
              Your order will be confirmed only after we reply to you on WhatsApp and provide/confirm the payment details. Please wait for our WhatsApp confirmation before making any payment.
            </p>
          </div>
          
          {/* BELOW: FULL-WIDTH WHATSAPP BUTTON */}
          <div className="flex flex-col w-full">
            <a 
              href={whatsappLink} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center w-full gap-3 transition-transform active:scale-95 box-border"
              style={{ 
                backgroundColor: '#1E8E3E',
                color: '#fff', 
                padding: '0 20px', 
                fontWeight: '600', 
                borderRadius: '10px',
                textDecoration: 'none',
                minHeight: '52px',
                height: 'auto'
              }}
            >
              <MessageCircle size={22} className="flex-shrink-0" />
              <span className="text-center py-3 text-[14px] md:text-[16px] whitespace-normal break-words leading-tight">
                SEND ORDER DETAILS TO WHATSAPP
              </span>
            </a>
            
            {/* BOTTOM: SECONDARY NOTE */}
            <div className="w-full text-center mt-5 md:mt-6">
              <p className="text-[#a1a1aa] text-[13px] md:text-[14px] leading-[1.5] m-0 max-w-[600px] mx-auto">
                After sending the order details, please wait for our reply. We will confirm your order and share the required payment details through WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}
