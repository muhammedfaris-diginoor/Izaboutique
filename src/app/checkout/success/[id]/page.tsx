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
    return <div style={{ padding: '4rem', textAlign: 'center' }}>Loading confirmation...</div>;
  }

  if (!order) {
    return <div style={{ padding: '4rem', textAlign: 'center' }}>Order not found.</div>;
  }

  const generateWhatsAppLink = () => {
    let msg = `*IZA BOUTIQUE ORDER*\n\n`;
    msg += `*Order ID:* ${order.orderNumber}\n\n`;
    
    if (order.address) {
      msg += `*CUSTOMER DETAILS*\n\n`;
      msg += `*Name:* ${order.address.name}\n`;
      msg += `*Phone:* ${order.address.phone}\n\n`;
      
      msg += `*DELIVERY ADDRESS*\n\n`;
      msg += `*Address:* ${order.address.address}\n`;
      msg += `*City / Town:* ${order.address.city}\n`;
      msg += `*District:* ${order.address.district}\n`;
      msg += `*State:* ${order.address.state}\n`;
      msg += `*Pincode:* ${order.address.pincode}\n\n`;
    }

    msg += `*ORDER DETAILS*\n\n`;
    
    if (order.items) {
      order.items.forEach((item: any) => {
        msg += `*Product:* ${item.productName}\n`;
        if (item.size) msg += `*Size:* ${item.size}\n`;
        if (item.babyWeight) msg += `*Baby Weight:* ${item.babyWeight}kg\n`;
        
        // Custom measurements parsing if they exist
        if (item.customMeasurements) {
          try {
            const custom = typeof item.customMeasurements === 'string' 
              ? JSON.parse(item.customMeasurements) 
              : item.customMeasurements;
            let customStr = '';
            if(custom.chest) customStr += `C:${custom.chest} `;
            if(custom.waist) customStr += `W:${custom.waist} `;
            if(custom.length) customStr += `L:${custom.length} `;
            if(custom.shoulder) customStr += `S:${custom.shoulder} `;
            if(custom.topLength) customStr += `Top:${custom.topLength} `;
            if(custom.dhotiLength) customStr += `Dhoti:${custom.dhotiLength} `;
            if(custom.weight) customStr += `Wt:${custom.weight}kg `;
            if(custom.notes) customStr += `Notes:${custom.notes}`;
            if (customStr) msg += `*Custom:* ${customStr}\n`;
          } catch(e) {}
        }
        
        msg += `*Quantity:* ${item.quantity}\n`;
        msg += `*Unit Price:* ₹${Number(item.price).toFixed(2)}\n\n`;
      });
    }

    msg += `*Delivery Method:* ${order.deliveryMethod || 'N/A'}\n`;
    msg += `*Delivery Zone:* ${order.deliveryZoneName || 'N/A'}\n`;
    msg += `*Delivery Charge:* ₹${Number(order.deliveryCharge || 0).toFixed(2)}\n\n`;
    
    msg += `*Payment Method:* ${order.paymentMethodName || 'N/A'}\n\n`;
    
    msg += `*Subtotal:* ₹${Number(order.subtotal).toFixed(2)}\n`;
    msg += `*Total:* ₹${Number(order.total).toFixed(2)}\n`;

    return `https://wa.me/919605737160?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="card" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div className="text-center mb-8">
        <CheckCircle size={64} className="text-accent mx-auto mb-4" />
        <h2 className="mb-2 text-3xl">Order Confirmed</h2>
        <p className="text-secondary text-xl mb-2">Order ID: {order.orderNumber}</p>
        <p className="text-secondary">Thank you for your order.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-accent mb-4">Summary</h3>
          <p className="mb-2"><span className="text-secondary">Subtotal:</span> ₹{Number(order.subtotal).toFixed(2)}</p>
          <p className="mb-2"><span className="text-secondary">Delivery Method:</span> {order.deliveryMethod}</p>
          <p className="mb-2"><span className="text-secondary">Delivery Zone:</span> {order.deliveryZoneName || 'N/A'}</p>
          <p className="mb-2"><span className="text-secondary">Delivery Charge:</span> ₹{Number(order.deliveryCharge || 0).toFixed(2)}</p>
          <p className="mb-2"><span className="text-secondary">Payment Method:</span> {order.paymentMethodName}</p>
          <p className="mb-2 font-bold text-lg"><span className="text-secondary">Total:</span> ₹{Number(order.total).toFixed(2)}</p>
        </div>
        
        {order.address && (
          <div>
            <h3 className="text-accent mb-4">Shipping Address</h3>
            <p className="mb-1 font-bold">{order.address.name}</p>
            <p className="mb-1">{order.address.phone}</p>
            <p className="mb-1">{order.address.address}</p>
            <p className="mb-1">{order.address.city}</p>
            <p className="mb-1">{order.address.district}</p>
            <p className="mb-1">{order.address.state}</p>
            <p className="mb-1">{order.address.pincode}</p>
          </div>
        )}
      </div>

      <div className="mb-8">
        <h3 className="text-accent mb-4">Products</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {order.items && order.items.map((item: any, i: number) => (
            <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
              <OrderItemImage item={item} size="large" />
              <div>
                <p style={{ fontWeight: 'bold' }}>{item.productName}</p>
                <p className="text-secondary text-sm">
                  {item.size ? `Size: ${item.size} ` : ''}
                  {item.babyWeight ? `Weight: ${item.babyWeight}kg` : ''}
                </p>
                <p className="text-sm">Qty: {item.quantity} × ₹{Number(item.price).toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center">
        <a 
          href={generateWhatsAppLink()} 
          target="_blank" 
          rel="noopener noreferrer"
          className="btn-primary"
          style={{ backgroundColor: '#25D366', color: '#fff', display: 'inline-block', padding: '1rem 2rem', fontSize: '1.1rem' }}
        >
          Send Order Details to WhatsApp
        </a>
        <p className="text-secondary text-sm mt-4">
          Please share your order details on WhatsApp to coordinate payment and dispatch.
        </p>
      </div>
    </div>
  );
}
