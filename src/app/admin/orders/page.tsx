'use client';

import Link from 'next/link';
import { db } from '@/firebase/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import OrderItemImage from '@/components/OrderItemImage';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const ordersSnap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')));
        const fetchedOrders = ordersSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setOrders(fetchedOrders);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(date);
  };

  return (
    <div>
      <div className="header-actions">
        <h1 className="admin-page-title">Manage Orders</h1>
      </div>

      <div className="admin-table-container mt-8">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Items</th>
              <th>Total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign: 'center' }}>Loading orders...</td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center' }}>No orders found.</td></tr>
            ) : (
              orders.map(order => (
                <tr key={order.id}>
                  <td>{order.orderNumber}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>{order.address?.name || order.user?.name || 'Guest'}</td>
                  <td>
                    <span className={`badge ${order.orderStatus === 'Confirmed' || order.orderStatus === 'Shipped' || order.orderStatus === 'Delivered' ? 'badge-active' : 'badge-draft'}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${order.paymentStatus === 'Payment Verified' ? 'badge-active' : 'badge-draft'}`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', maxWidth: '160px' }}>
                      {order.items && order.items.slice(0, 3).map((item: any, i: number) => (
                        <OrderItemImage key={item.id || i} item={item} size="small" />
                      ))}
                      {order.items && order.items.length > 3 && (
                        <div style={{ width: '44px', height: '44px', borderRadius: '6px', backgroundColor: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', color: '#999', fontWeight: 600 }}>
                          +{order.items.length - 3}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>₹{Number(order.total).toFixed(2)}</td>
                  <td>
                    <Link href={`/admin/orders/${order.id}`} className="btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>
                      View / Edit
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
