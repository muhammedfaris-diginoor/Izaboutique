'use client';

import { useEffect, useState, use } from 'react';
import { db } from '@/firebase/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { CheckCircle } from 'lucide-react';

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
    <div className="w-full flex items-center justify-center pt-2 md:pt-6 pb-16">
      <div 
        className="border border-[#333333] rounded-[6px] md:rounded-[10px] bg-[#1f1f1f] p-[24px] md:p-[32px] w-[calc(100%-32px)] md:w-full mx-auto shadow-xl box-border flex flex-col items-start" 
        style={{ maxWidth: '1100px', margin: '16px auto' }}
      >
        <div className="mb-5 md:mb-6">
          <CheckCircle size={60} className="text-[#d4af5a]" strokeWidth={1.5} />
        </div>
        
        <h2 className="text-[#f5f5f5] text-[26px] md:text-[32px] mb-4 md:mb-5" style={{ fontFamily: 'var(--font-serif)', letterSpacing: '0.02em' }}>
          Order Generated!
        </h2>
        
        <p className="text-[#b8b8b8] text-[15px] md:text-[16px] leading-[1.6] mb-8 md:mb-10 max-w-[800px]">
          Your order has been recorded. To complete the purchase, please confirm it via WhatsApp. We will provide payment details there.
        </p>
        
        <a 
          href={whatsappLink} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center justify-center w-full md:w-auto transition-transform active:scale-95 box-border"
          style={{ 
            backgroundColor: '#22c55e', 
            color: '#fff', 
            padding: '0 32px', 
            fontWeight: '600', 
            borderRadius: '6px',
            textDecoration: 'none',
            minHeight: '50px',
            fontSize: '15px',
            letterSpacing: '0.02em'
          }}
        >
          CONFIRM ON WHATSAPP
        </a>
      </div>
    </div>
  );
}
