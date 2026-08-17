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
    <>
      <style>{`
        .order-success-section {
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 40px 16px;
          box-sizing: border-box;
          min-height: 70vh;
        }

        .order-success-card {
          width: 100%;
          max-width: 520px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 40px 32px;
          background: #1f1f1f;
          border: 1px solid #333;
          border-radius: 12px;
          box-sizing: border-box;
        }

        .order-success-icon {
          width: 68px;
          height: 68px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 18px;
          color: #d4af5a;
        }

        .order-success-card h1 {
          width: 100%;
          margin: 0;
          text-align: center;
          font-size: 30px;
          line-height: 1.2;
          color: #f5f5f5;
          font-family: var(--font-serif);
        }

        .order-success-message {
          width: 100%;
          max-width: 430px;
          margin: 18px auto 0;
          text-align: center;
          font-size: 16px;
          line-height: 1.6;
          color: #c8c8c8;
        }

        .order-success-whatsapp {
          width: 100%;
          max-width: 360px;
          min-height: 52px;
          margin: 24px auto 0;
          display: flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          background: #22c55e;
          color: #ffffff;
          border-radius: 8px;
          text-decoration: none;
          font-size: 15px;
          font-weight: 700;
          text-align: center;
          transition: transform 0.1s ease;
        }
        
        .order-success-whatsapp:active {
          transform: scale(0.98);
        }

        .order-success-note {
          width: 100%;
          max-width: 400px;
          margin: 16px auto 0;
          text-align: center;
          font-size: 13px;
          line-height: 1.5;
          color: #999;
        }

        @media (max-width: 430px) {
          .order-success-section {
            padding: 24px 16px;
          }
          .order-success-card {
            padding: 28px 20px;
          }
          .order-success-whatsapp {
            max-width: none;
          }
        }
      `}</style>
      
      <div className="order-success-section">
        <div className="order-success-card">
          <div className="order-success-icon">
            <CheckCircle size={64} strokeWidth={1.5} />
          </div>

          <h1>Order Generated!</h1>

          <p className="order-success-message">
            Your order has been recorded. To complete the purchase,
            please confirm it via WhatsApp. We will provide payment
            details there.
          </p>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="order-success-whatsapp"
          >
            CONFIRM ON WHATSAPP
          </a>

          <p className="order-success-note">
            After sending the order details, please wait for our reply.
          </p>
        </div>
      </div>
    </>
  );
}
