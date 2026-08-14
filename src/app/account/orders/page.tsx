'use client';

import { useEffect, useState } from 'react';
import { db, auth } from '@/firebase/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.push('/login?redirect=/account/orders');
      } else {
        setUser(currentUser);
      }
    });
    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    async function fetchOrders() {
      if (!user) return;
      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', user.uid)
        );
        const snapshot = await getDocs(q);
        const fetchedOrders = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Sort by createdAt descending locally to avoid requiring composite index
        fetchedOrders.sort((a: any, b: any) => {
          const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return timeB - timeA;
        });

        setOrders(fetchedOrders);
      } catch (error) {
        console.error("Error fetching user orders:", error);
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      fetchOrders();
    }
  }, [user]);

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    }).format(date);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmation Pending': 
      case 'new':
      case 'pending': return '#f59e0b'; // yellow
      case 'Confirmed': 
      case 'confirmed': return '#3b82f6'; // blue
      case 'Processing': return '#8b5cf6'; // purple
      case 'Shipped': 
      case 'dispatched': return '#ec4899'; // pink
      case 'Delivered': return '#10b981'; // green
      case 'Cancelled': 
      case 'rejected': return '#ef4444'; // red
      default: return '#B8B2A7'; // gray
    }
  };

  if (loading) {
    return (
      <div className="section container" style={{ minHeight: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p className="text-secondary">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="section container" style={{ minHeight: '80vh' }}>
      <h1 className="section-title">My Orders</h1>
      
      {orders.length === 0 ? (
        <div className="text-center" style={{ marginTop: '3rem' }}>
          <p className="text-secondary mb-4">You have not placed any orders yet.</p>
          <Link href="/shop" className="btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {orders.map(order => {
            const orderStatus = order.orderStatus || 'pending';
            const paymentStatus = order.paymentStatus || 'pending';
            
            // Format messages for customer
            let customerMessage = "Your order is pending confirmation.";
            if (orderStatus === 'confirmed') customerMessage = "Your order has been confirmed.";
            if (orderStatus === 'dispatched') customerMessage = "🚚 Your order has been dispatched.";
            if (orderStatus === 'rejected') customerMessage = "Your order was rejected/cancelled.";
            
            let customerPaymentMsg = paymentStatus === 'paid' ? "Payment received." : "Payment is pending.";

            return (
              <div key={order.id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>Order {order.orderNumber}</h2>
                    <p className="text-secondary" style={{ fontSize: '0.875rem' }}>Placed on {formatDate(order.createdAt)}</p>
                    {(orderStatus === 'Confirmation Pending' || orderStatus === 'new' || orderStatus === 'pending') && (
                      <Link 
                        href={`/account/orders/edit/${order.id}`} 
                        style={{ display: 'inline-block', marginTop: '0.5rem', color: 'var(--background)', backgroundColor: 'var(--accent)', padding: '0.25rem 0.75rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 500 }}
                      >
                        Edit Order Details
                      </Link>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontWeight: 'bold', fontSize: '1.25rem', color: 'var(--accent)' }}>₹{Number(order.total).toFixed(2)}</p>
                    <p className="text-secondary" style={{ fontSize: '0.875rem' }}>{order.items?.length || 0} Items</p>
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>Live Status Tracking</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ 
                      padding: '0.5rem 1rem', 
                      borderRadius: '99px', 
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: `1px solid ${getStatusColor(orderStatus)}`,
                      display: 'flex', alignItems: 'center', gap: '0.5rem'
                    }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: getStatusColor(orderStatus) }}></span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{customerMessage}</span>
                    </div>
                    
                    <div style={{ 
                      padding: '0.5rem 1rem', 
                      borderRadius: '99px', 
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: `1px solid ${paymentStatus === 'paid' ? '#10b981' : '#f59e0b'}`,
                      display: 'flex', alignItems: 'center', gap: '0.5rem'
                    }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: paymentStatus === 'paid' ? '#10b981' : '#f59e0b' }}></span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{customerPaymentMsg}</span>
                    </div>
                  </div>
                </div>


              <div style={{ marginTop: '0.5rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>Items</h3>
                <div style={{ overflowX: 'auto' }}>
                  <div style={{ minWidth: '320px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {order.items && order.items.map((item: any, idx: number) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '4px' }}>
                        <div>
                          <span style={{ fontWeight: 500 }}>{item.productName}</span> x {item.quantity}
                          {item.size && <span className="text-secondary" style={{ fontSize: '0.75rem', marginLeft: '0.5rem' }}>(Size: {item.size})</span>}
                          {item.babyWeight && <span className="text-secondary" style={{ fontSize: '0.75rem', marginLeft: '0.5rem' }}>(Weight: {item.babyWeight}kg)</span>}
                          {item.customMeasurements && <span className="text-secondary" style={{ fontSize: '0.75rem', marginLeft: '0.5rem' }}>(Custom Fit)</span>}
                        </div>
                        <span>₹{Number(item.price).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          );
        })}
        </div>
      )}
    </div>
  );
}
