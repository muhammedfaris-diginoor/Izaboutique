'use client';

import Link from 'next/link';
import { db } from '@/firebase/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import OrderItemImage from '@/components/OrderItemImage';

import { deleteDoc, doc } from 'firebase/firestore';
import { deleteOrderAtomic } from '@/actions/order';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderToDelete, setOrderToDelete] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const handleDeleteConfirm = async () => {
    if (!orderToDelete) return;
    setIsDeleting(true);
    try {
      const res = await deleteOrderAtomic(orderToDelete.id, orderToDelete.orderNumber);
      if (res.success) {
        setOrders(orders.filter(o => o.id !== orderToDelete.id));
        alert("Order deleted successfully.");
        setOrderToDelete(null);
      } else {
        alert("Unable to delete this order. Please try again.");
      }
    } catch (error) {
      console.error("Error deleting order:", error);
      alert("Unable to delete this order. Please try again.");
    } finally {
      setIsDeleting(false);
    }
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
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <Link href={`/admin/orders/${order.id}`} className="btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>
                        View Details
                      </Link>
                      <button 
                        onClick={() => setOrderToDelete(order)}
                        className="btn-outline" 
                        style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem', color: '#ef4444', borderColor: '#ef4444' }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      {orderToDelete && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#1a1a1a', padding: '2rem', borderRadius: '8px', maxWidth: '400px', border: '1px solid #333' }}>
            <h3 style={{ marginTop: 0, marginBottom: '1rem', color: '#fff', fontSize: '1.25rem' }}>Delete this order?</h3>
            <p style={{ color: '#ccc', marginBottom: '2rem', lineHeight: 1.5 }}>
              This action cannot be undone. The complete order record will be permanently removed.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setOrderToDelete(null)}
                disabled={isDeleting}
                className="btn-secondary"
                style={{ padding: '0.5rem 1rem', background: '#333', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                style={{ padding: '0.5rem 1rem', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                {isDeleting ? 'Deleting...' : 'Delete Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
