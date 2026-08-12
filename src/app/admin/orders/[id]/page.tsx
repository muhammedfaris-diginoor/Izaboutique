'use client';

import { db } from '@/firebase/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, use } from 'react';

export default function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const router = useRouter();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function fetchOrder() {
      try {
        const docRef = doc(db, 'orders', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setOrder({ id: docSnap.id, ...docSnap.data() });
        } else {
          router.push('/admin/orders');
        }
      } catch (error) {
        console.error("Error fetching order:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [id, router]);

  const handleStatusUpdate = async (field: string, value: string) => {
    setUpdating(true);
    try {
      await updateDoc(doc(db, 'orders', id), { [field]: value });
      setOrder((prev: any) => ({ ...prev, [field]: value }));
      alert(`Updated ${field} successfully!`);
    } catch (error) {
      console.error(`Error updating ${field}:`, error);
      alert('Failed to update status.');
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(date);
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading order details...</div>;
  }

  if (!order) return null;

  return (
    <div>
      <div className="header-actions">
        <h1 className="admin-page-title">Order {order.orderNumber}</h1>
        <Link href="/admin/orders" className="btn-outline">Back to Orders</Link>
      </div>

      <div className="grid grid-cols-2 gap-8 mt-8">
        <div className="card" style={{ padding: '2rem' }}>
          <h2 className="mb-4 text-accent">Order Details</h2>
          <p className="mb-2"><span className="text-secondary">Date:</span> {formatDate(order.createdAt)}</p>
          <p className="mb-2"><span className="text-secondary">Delivery Method:</span> {order.deliveryMethod}</p>
          <p className="mb-2"><span className="text-secondary">Subtotal:</span> ₹{Number(order.subtotal).toFixed(2)}</p>
          <p className="mb-2"><span className="text-secondary">Delivery Charge:</span> ₹{Number(order.deliveryCharge).toFixed(2)}</p>
          <p className="mb-4 text-xl"><span className="text-secondary">Total:</span> ₹{Number(order.total).toFixed(2)}</p>

          <h3 className="mb-2 mt-6 text-accent">Update Statuses</h3>
          <div className="flex gap-4 items-center mb-4">
            <select 
              value={order.orderStatus} 
              onChange={(e) => handleStatusUpdate('orderStatus', e.target.value)}
              disabled={updating}
              className="flex-1"
            >
              <option value="Confirmation Pending">Confirmation Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Processing">Processing</option>
              <option value="Ready for Pickup">Ready for Pickup</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="flex gap-4 items-center mb-4">
            <select 
              value={order.paymentStatus} 
              onChange={(e) => handleStatusUpdate('paymentStatus', e.target.value)}
              disabled={updating}
              className="flex-1"
            >
              <option value="Payment Pending">Payment Pending</option>
              <option value="Payment Submitted">Payment Submitted</option>
              <option value="Payment Verified">Payment Verified</option>
              <option value="Payment Rejected">Payment Rejected</option>
              <option value="Refunded">Refunded</option>
            </select>
          </div>

          <div className="flex gap-4 items-center">
            <select 
              value={order.whatsappStatus} 
              onChange={(e) => handleStatusUpdate('whatsappStatus', e.target.value)}
              disabled={updating}
              className="flex-1"
            >
              <option value="WhatsApp Not Sent">WhatsApp Not Sent</option>
              <option value="WhatsApp Sent">WhatsApp Sent</option>
              <option value="WhatsApp Replied">WhatsApp Replied</option>
              <option value="WhatsApp Confirmed">WhatsApp Confirmed</option>
            </select>
          </div>
        </div>

        <div className="card" style={{ padding: '2rem' }}>
          <h2 className="mb-4 text-accent">Customer & Shipping</h2>
          {order.address ? (
            <div>
              <p className="mb-2 font-bold">{order.address.name}</p>
              <p className="mb-2">{order.address.phone}</p>
              <p className="mb-2">{order.address.address}</p>
              <p className="mb-2">{order.address.city}, {order.address.district}</p>
              <p className="mb-2">{order.address.state} - {order.address.pincode}</p>
            </div>
          ) : (
            <div>
              <p>Store Pickup - No Shipping Address Provided.</p>
            </div>
          )}
        </div>
      </div>

      <div className="card mt-8" style={{ padding: '2rem' }}>
        <h2 className="mb-4 text-accent">Order Items</h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Size / Custom</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items && order.items.map((item: any, index: number) => (
                <tr key={item.id || index}>
                  <td>{item.productName}</td>
                  <td>{item.category}</td>
                  <td>
                    {item.size ? <div>Size: {item.size}</div> : null}
                    {item.customMeasurements && (
                      <pre style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {typeof item.customMeasurements === 'string' 
                          ? JSON.stringify(JSON.parse(item.customMeasurements), null, 2)
                          : JSON.stringify(item.customMeasurements, null, 2)}
                      </pre>
                    )}
                    {!item.size && !item.customMeasurements && '-'}
                  </td>
                  <td>₹{Number(item.price).toFixed(2)}</td>
                  <td>{item.quantity}</td>
                  <td>₹{(Number(item.price) * (item.quantity || 1)).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
