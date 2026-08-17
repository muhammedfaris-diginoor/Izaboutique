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
        className="border border-[#333333] rounded-[20px] bg-[#1a1a1a] p-8 md:p-10 w-full max-w-[450px] shadow-2xl flex flex-col items-center text-center relative overflow-hidden" 
      >
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[250px] h-[150px] bg-[#d4af5a]/10 blur-[60px] rounded-full pointer-events-none"></div>

        <div className="mb-6 relative z-10">
          <div className="w-[80px] h-[80px] rounded-full bg-[#d4af5a]/10 flex items-center justify-center border border-[#d4af5a]/20">
            <CheckCircle size={40} className="text-[#d4af5a]" strokeWidth={2} />
          </div>
        </div>
        
        <h2 className="text-[#f5f5f5] text-[28px] md:text-[32px] mb-4 font-semibold relative z-10" style={{ fontFamily: 'var(--font-serif)', letterSpacing: '0.02em' }}>
          Order Generated!
        </h2>
        
        <p className="text-[#b8b8b8] text-[15px] md:text-[16px] leading-[1.6] mb-10 relative z-10">
          Your order has been recorded. To complete the purchase, please confirm it via WhatsApp. We will provide payment details there.
        </p>
        
        <a 
          href={whatsappLink} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center justify-center w-full transition-all active:scale-95 shadow-[0_10px_25px_rgba(34,197,94,0.3)] hover:shadow-[0_12px_30px_rgba(34,197,94,0.4)] hover:-translate-y-1 relative z-10"
          style={{ 
            backgroundColor: '#22c55e', 
            color: '#fff', 
            fontWeight: '600', 
            borderRadius: '50px',
            textDecoration: 'none',
            minHeight: '56px',
            fontSize: '16px',
            letterSpacing: '0.02em'
          }}
        >
          CONFIRM ON WHATSAPP
        </a>
      </div>
    </div>
  );
}
