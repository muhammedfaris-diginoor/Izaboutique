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
    <div className="container mx-auto px-4 py-12 md:py-20 flex items-center justify-center min-h-[60vh]">
      
      {/* WHATSAPP CTA - SIMPLIFIED SINGLE CARD */}
      <div className="border border-[#fbbf24]/40 rounded-xl bg-[#141414] overflow-hidden p-6 md:p-10 w-full shadow-lg shadow-[#fbbf24]/5" style={{ maxWidth: '700px' }}>
        
        <div className="flex flex-col items-center text-center mb-8">
          <AlertCircle size={56} className="text-[#fbbf24] mb-5" strokeWidth={1.5} />
          <h2 className="text-[#fbbf24] font-bold text-xl md:text-2xl mb-4">
            Important: Please send your order details to us on WhatsApp.
          </h2>
          <p className="text-white text-base md:text-lg leading-relaxed max-w-2xl">
            Your order will be confirmed only after we reply to you on WhatsApp and provide/confirm the payment details. Please wait for our WhatsApp confirmation before making any payment.
          </p>
        </div>
        
        <div className="flex flex-col items-center w-full">
          <a 
            href={whatsappLink} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center w-full gap-3 transition-transform active:scale-95"
            style={{ 
              backgroundColor: '#1E8E3E',
              color: '#fff', 
              padding: '1rem 2rem', 
              fontSize: '1.1rem', 
              fontWeight: '700', 
              borderRadius: '8px',
              textDecoration: 'none',
              minHeight: '60px'
            }}
          >
            <MessageCircle size={24} className="flex-shrink-0" />
            <span className="truncate">SEND ORDER DETAILS TO WHATSAPP</span>
          </a>
          
          <p className="text-secondary text-sm md:text-base mt-6 leading-relaxed text-center max-w-lg">
            After sending the order details, please wait for our reply. We will confirm your order and share the required payment details through WhatsApp.
          </p>
        </div>

      </div>
      
    </div>
  );
}
