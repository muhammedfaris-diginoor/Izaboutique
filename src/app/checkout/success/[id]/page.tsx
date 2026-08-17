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
    <div className="w-full min-h-[70vh] flex items-center justify-center p-4">
      <div 
        className="success-card border border-[#333] rounded-[12px] bg-[#1f1f1f] p-[28px_20px] md:p-[40px_32px] w-[calc(100%-32px)] md:w-full max-w-[520px] shadow-xl flex flex-col items-center text-center mx-auto box-border" 
      >
        <div className="mb-4 md:mb-[20px] flex justify-center">
          <CheckCircle size={64} className="text-[#d4af5a]" strokeWidth={1.5} />
        </div>
        
        <h2 className="text-white text-[24px] md:text-[32px] mb-4 font-semibold" style={{ fontFamily: 'var(--font-serif)', letterSpacing: '0.02em' }}>
          Order Generated!
        </h2>
        
        <p className="text-[#cfcfcf] text-[14px] md:text-[16px] leading-[1.6] max-w-[430px] mx-auto">
          Your order has been recorded. To complete the purchase, please confirm it via WhatsApp. We will provide payment details there.
        </p>
        
        <a 
          href={whatsappLink} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center justify-center w-full max-w-[360px] transition-transform active:scale-95 mx-auto mt-[24px]"
          style={{ 
            backgroundColor: '#22c55e', 
            color: '#fff', 
            fontWeight: '600', 
            borderRadius: '8px',
            textDecoration: 'none',
            height: '54px',
            fontSize: '15px',
            gap: '8px'
          }}
        >
          CONFIRM ON WHATSAPP
        </a>
        
        <p className="text-[#999] text-[12px] md:text-[13px] mt-[16px] max-w-[360px] mx-auto">
          After sending the order details, please wait for our reply.
        </p>
      </div>
    </div>
  );
}
