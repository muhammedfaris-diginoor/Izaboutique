'use client';

import { db } from '@/firebase/firebase';
import { doc, getDoc, updateDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, use } from 'react';
import OrderItemImage from '@/components/OrderItemImage';
import { deleteOrderAtomic } from '@/actions/order';

export default function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const router = useRouter();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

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

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      const res = await deleteOrderAtomic(id, order?.orderNumber);
      if (res.success) {
        alert("Order deleted successfully.");
        router.push('/admin/orders');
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

  const handleConfirmOrder = async () => {
    if (!window.confirm("Confirm this order?")) return;
    setUpdating(true);
    try {
      await updateDoc(doc(db, 'orders', id), { 
        orderStatus: 'confirmed',
        confirmedAt: serverTimestamp() 
      });
      setOrder((prev: any) => ({ ...prev, orderStatus: 'confirmed', confirmedAt: new Date() }));
      
      const isPaymentDone = window.confirm("Is payment done?");
      if (isPaymentDone) {
        const expectedDate = new Date();
        expectedDate.setDate(expectedDate.getDate() + 5);
        await updateDoc(doc(db, 'orders', id), { 
          paymentStatus: 'paid',
          paymentConfirmedAt: serverTimestamp(),
          expectedDispatchDate: expectedDate.toISOString()
        });
        setOrder((prev: any) => ({ ...prev, paymentStatus: 'paid', paymentConfirmedAt: new Date(), expectedDispatchDate: expectedDate.toISOString() }));
      } else {
        await updateDoc(doc(db, 'orders', id), { paymentStatus: 'pending' });
        setOrder((prev: any) => ({ ...prev, paymentStatus: 'pending' }));
      }
    } catch (error) {
      console.error(error);
      alert('Failed to update.');
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkPaymentDone = async () => {
    if (!window.confirm("Mark payment as done?")) return;
    setUpdating(true);
    try {
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() + 5);
      await updateDoc(doc(db, 'orders', id), { 
        paymentStatus: 'paid',
        paymentConfirmedAt: serverTimestamp(),
        expectedDispatchDate: expectedDate.toISOString()
      });
      setOrder((prev: any) => ({ ...prev, paymentStatus: 'paid', paymentConfirmedAt: new Date(), expectedDispatchDate: expectedDate.toISOString() }));
    } catch (error) {
      console.error(error);
      alert('Failed to update.');
    } finally {
      setUpdating(false);
    }
  };

  const handleRejectOrder = async () => {
    if (!window.confirm("Are you sure you want to reject this order?")) return;
    setUpdating(true);
    try {
      await updateDoc(doc(db, 'orders', id), { 
        orderStatus: 'rejected',
        rejectedAt: serverTimestamp() 
      });
      setOrder((prev: any) => ({ ...prev, orderStatus: 'rejected', rejectedAt: new Date() }));
    } catch (error) {
      console.error(error);
      alert('Failed to reject order.');
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkDispatched = async () => {
    if (!window.confirm("Has this order been dispatched?")) return;
    setUpdating(true);
    try {
      await updateDoc(doc(db, 'orders', id), { 
        orderStatus: 'dispatched',
        dispatchDate: serverTimestamp() 
      });
      setOrder((prev: any) => ({ ...prev, orderStatus: 'dispatched', dispatchDate: new Date() }));
    } catch (error) {
      console.error(error);
      alert('Failed to mark dispatched.');
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    if (typeof timestamp === 'string') return new Date(timestamp).toLocaleDateString('en-IN');
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(date);
  };

  const getExpectedDateStr = () => {
    if (!order.expectedDispatchDate) return 'N/A';
    return new Date(order.expectedDispatchDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading order details...</div>;
  }

  if (!order) return null;

  const orderStatus = order.orderStatus || 'new';
  const paymentStatus = order.paymentStatus || 'pending';

  let showDispatchReminder = false;
  if (paymentStatus === 'paid' && orderStatus !== 'dispatched' && order.expectedDispatchDate) {
    const expected = new Date(order.expectedDispatchDate);
    if (new Date() >= expected) {
      showDispatchReminder = true;
    }
  }

  return (
    <div>
      <div className="header-actions">
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <h1 className="admin-page-title">Order {order.orderNumber}</h1>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link href="/admin/orders" className="btn-outline">Back to Orders</Link>
          <button 
            onClick={() => setShowDeleteConfirm(true)}
            className="btn-outline"
            style={{ color: '#ef4444', borderColor: '#ef4444' }}
          >
            Delete Order
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mt-8">
        <div className="card" style={{ padding: '2rem' }}>
          <h2 className="mb-4 text-accent">Order Details</h2>
          <p className="mb-2"><span className="text-secondary">Date:</span> {formatDate(order.createdAt)}</p>
          <p className="mb-2">
            <span className="text-secondary">Delivery Method:</span>{' '}
            {order.deliveryMethod || 'Delivery method not recorded'}
            {order.deliveryZoneName && <span style={{ color: '#888', marginLeft: '0.5rem', fontSize: '0.9rem' }}>({order.deliveryZoneName})</span>}
          </p>
          <p className="mb-2"><span className="text-secondary">Payment Method:</span> {order.paymentMethodName || 'Payment method not recorded'}</p>
          <p className="mb-2"><span className="text-secondary">Order Status:</span> <span style={{textTransform:'capitalize'}}>{orderStatus}</span></p>
          <p className="mb-2"><span className="text-secondary">Payment Status:</span> <span style={{textTransform:'capitalize'}}>{paymentStatus}</span></p>
          <p className="mb-2"><span className="text-secondary">Subtotal:</span> ₹{Number(order.subtotal).toFixed(2)}</p>
          <p className="mb-2"><span className="text-secondary">Delivery Charge:</span> ₹{order.deliveryCharge !== undefined ? Number(order.deliveryCharge).toFixed(2) : '0.00'}</p>
          <p className="mb-4 text-xl"><span className="text-secondary">Total:</span> ₹{Number(order.total).toFixed(2)}</p>

          <h3 className="mb-2 mt-6 text-accent">Quick Actions</h3>
          
          <div className="flex flex-col gap-4 mt-4">
            {(orderStatus === 'pending' || orderStatus === 'new' || orderStatus === 'Confirmation Pending') && (
              <div className="flex gap-2">
                <button onClick={handleConfirmOrder} disabled={updating} style={{ padding: '0.75rem', background: '#10b981', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', flex: 1 }}>Confirm Order</button>
                <button onClick={handleRejectOrder} disabled={updating} style={{ padding: '0.75rem', background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', flex: 1 }}>Reject Order</button>
              </div>
            )}

            {orderStatus === 'confirmed' && paymentStatus === 'pending' && (
              <div className="flex gap-2">
                <button onClick={handleMarkPaymentDone} disabled={updating} style={{ padding: '0.75rem', background: '#3b82f6', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', flex: 1 }}>Mark Payment Done</button>
                <button onClick={handleRejectOrder} disabled={updating} style={{ padding: '0.75rem', background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', flex: 1 }}>Reject Order</button>
              </div>
            )}

            {paymentStatus === 'paid' && orderStatus !== 'dispatched' && orderStatus !== 'rejected' && (
              <div style={{ background: '#262626', padding: '1rem', borderRadius: '6px', marginTop: '0.5rem' }}>
                <p style={{ marginBottom: '0.5rem' }}>Expected Dispatch: <strong>{getExpectedDateStr()}</strong></p>
                
                {showDispatchReminder && (
                  <div style={{ color: '#fbbf24', marginBottom: '1rem', fontWeight: 'bold' }}>
                    ⚠ Dispatch reminder: 5 days have passed.
                  </div>
                )}
                
                <div className="flex gap-2 mt-2">
                  <button onClick={handleMarkDispatched} disabled={updating} style={{ padding: '0.75rem', background: '#f59e0b', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', flex: 1 }}>Mark as Dispatched</button>
                  {showDispatchReminder && (
                    <button onClick={() => {}} disabled={updating} style={{ padding: '0.75rem', background: '#4b5563', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px', flex: 1 }}>Not Yet</button>
                  )}
                </div>
              </div>
            )}

            {orderStatus === 'dispatched' && (
              <div style={{ background: '#064e3b', color: '#34d399', padding: '1rem', borderRadius: '6px', marginTop: '0.5rem' }}>
                <p>✓ Product Dispatched</p>
                <p>Dispatch Date: {formatDate(order.dispatchDate)}</p>
              </div>
            )}
            
            {orderStatus === 'rejected' && (
              <div style={{ background: '#7f1d1d', color: '#fca5a5', padding: '1rem', borderRadius: '6px', marginTop: '0.5rem' }}>
                <p>✕ Order Rejected</p>
                <p>Date: {formatDate(order.rejectedAt)}</p>
              </div>
            )}
          </div>

          <h3 className="mb-2 mt-8 text-accent">WhatsApp Status</h3>
          <div className="flex gap-4 items-center">
            <select 
              value={order.whatsappStatus} 
              onChange={(e) => handleStatusUpdate('whatsappStatus', e.target.value)}
              disabled={updating}
              className="flex-1"
              style={{ padding: '0.5rem', background: '#333', color: 'white', border: 'none', borderRadius: '4px' }}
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
                  <td>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      <OrderItemImage item={item} size="large" />
                      <span style={{ fontWeight: 600, color: 'var(--text)' }}>{item.productName}</span>
                    </div>
                  </td>
                  <td>{item.category}</td>
                  <td>
                    {item.size ? <div>Size: {item.size}</div> : null}
                    {item.babyWeight ? <div style={{ color: 'var(--accent)', fontWeight: 600 }}>Baby Weight: {item.babyWeight} kg</div> : null}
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

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#1a1a1a', padding: '2rem', borderRadius: '8px', maxWidth: '400px', border: '1px solid #333' }}>
            <h3 style={{ marginTop: 0, marginBottom: '1rem', color: '#fff', fontSize: '1.25rem' }}>Delete this order?</h3>
            <p style={{ color: '#ccc', marginBottom: '2rem', lineHeight: 1.5 }}>
              This action cannot be undone. The complete order record will be permanently removed.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setShowDeleteConfirm(false)}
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
