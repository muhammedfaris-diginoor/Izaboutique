'use client';

import { TrendingUp, Users, ShoppingCart, DollarSign, MessageCircle, BarChart3, Clock, CheckCircle, Truck, XCircle } from 'lucide-react';
import Link from 'next/link';
import { db } from '@/firebase/firebase';
import { collection, getDocs, orderBy, query, limit } from 'firebase/firestore';
import { useEffect, useState } from 'react';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrdersCount: 0,
    confirmedOrdersCount: 0,
    rejectedOrdersCount: 0,
    paymentPendingCount: 0,
    paymentCompletedCount: 0,
    dispatchedOrdersCount: 0,
    totalSales: 0,
    whatsappSent: 0,
    whatsappConfirmed: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [categoryStats, setCategoryStats] = useState<any[]>([]);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const ordersSnap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')));
        
        let totalSales = 0;
        let confirmedOrdersCount = 0;
        let rejectedOrdersCount = 0;
        let paymentPendingCount = 0;
        let paymentCompletedCount = 0;
        let dispatchedOrdersCount = 0;
        let whatsappSent = 0;
        let whatsappConfirmed = 0;
        const categoryMap = new Map<string, { quantity: number; price: number }>();
        const recent: any[] = [];

        ordersSnap.docs.forEach((doc, index) => {
          const order = { id: doc.id, ...doc.data() } as any;
          
          if (index < 5) recent.push(order);
          
          if (order.paymentStatus === 'paid') {
            totalSales += Number(order.total) || 0;
            paymentCompletedCount++;
          }
          if (order.paymentStatus === 'pending') paymentPendingCount++;
          
          if (order.orderStatus === 'confirmed') confirmedOrdersCount++;
          if (order.orderStatus === 'rejected') rejectedOrdersCount++;
          if (order.orderStatus === 'dispatched') dispatchedOrdersCount++;
          
          if (order.whatsappStatus === 'WhatsApp Sent' || order.whatsappStatus === 'WhatsApp Replied') {
            whatsappSent++;
          } else if (order.whatsappStatus === 'WhatsApp Confirmed') {
            whatsappSent++;
            whatsappConfirmed++;
          }

          if (order.items) {
            order.items.forEach((item: any) => {
              const cat = item.category || 'Unknown';
              const current = categoryMap.get(cat) || { quantity: 0, price: 0 };
              current.quantity += item.quantity || 1;
              current.price += Number(item.price) * (item.quantity || 1) || 0;
              categoryMap.set(cat, current);
            });
          }
        });

        const categoryArr = Array.from(categoryMap.entries()).map(([category, stats]) => ({
          category,
          quantity: stats.quantity,
          price: stats.price
        }));

        setStats({
          totalOrdersCount: ordersSnap.size,
          confirmedOrdersCount,
          rejectedOrdersCount,
          paymentPendingCount,
          paymentCompletedCount,
          dispatchedOrdersCount,
          totalSales,
          whatsappSent,
          whatsappConfirmed
        });
        setRecentOrders(recent);
        setCategoryStats(categoryArr);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  const whatsappConversionRate = stats.whatsappSent > 0 ? Math.round((stats.whatsappConfirmed / stats.whatsappSent) * 100) : 0;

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
        <h1 className="admin-page-title">Dashboard Overview</h1>
        <Link href="/admin/orders" className="btn-primary">Manage Orders</Link>
      </div>

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center' }}>Loading dashboard data...</div>
      ) : (
        <>
          {/* Main KPIs */}
          <div className="kpi-grid mb-8" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
            <div className="kpi-card" style={{ gridColumn: 'span 2', background: 'var(--card-hover)' }}>
              <div className="kpi-header">
                <span>Revenue (Paid Only)</span>
                <div className="kpi-icon"><DollarSign size={20} color="#10b981" /></div>
              </div>
              <div className="kpi-value">₹{stats.totalSales.toFixed(2)}</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <span>Total Orders</span>
                <div className="kpi-icon"><ShoppingCart size={20} /></div>
              </div>
              <div className="kpi-value">{stats.totalOrdersCount}</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <span>Confirmed</span>
                <div className="kpi-icon"><CheckCircle size={20} color="#3b82f6" /></div>
              </div>
              <div className="kpi-value">{stats.confirmedOrdersCount}</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <span>Payment Pending</span>
                <div className="kpi-icon"><Clock size={20} color="#f59e0b" /></div>
              </div>
              <div className="kpi-value">{stats.paymentPendingCount}</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <span>Payment Done</span>
                <div className="kpi-icon"><DollarSign size={20} color="#10b981" /></div>
              </div>
              <div className="kpi-value">{stats.paymentCompletedCount}</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <span>Dispatched</span>
                <div className="kpi-icon"><Truck size={20} color="#8b5cf6" /></div>
              </div>
              <div className="kpi-value">{stats.dispatchedOrdersCount}</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <span>Rejected</span>
                <div className="kpi-icon"><XCircle size={20} color="#ef4444" /></div>
              </div>
              <div className="kpi-value">{stats.rejectedOrdersCount}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div className="card">
              <div className="p-6 border-b border-[var(--border)]" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <BarChart3 className="text-accent" />
                  Category Performance
                </h2>
              </div>
              <div className="p-6">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Items Sold</th>
                      <th>Total Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categoryStats.sort((a, b) => b.quantity - a.quantity).map(stat => (
                      <tr key={stat.category}>
                        <td>{stat.category}</td>
                        <td>{stat.quantity}</td>
                        <td>₹{stat.price.toFixed(2)}</td>
                      </tr>
                    ))}
                    {categoryStats.length === 0 && (
                      <tr>
                        <td colSpan={3} className="text-center text-secondary py-4">No category data available</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <div className="p-6 border-b border-[var(--border)]">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <ShoppingCart className="text-accent" />
                  Recent Orders
                </h2>
              </div>
              <div className="p-6">
                {recentOrders.length > 0 ? (
                  <div className="flex flex-col gap-4">
                    {recentOrders.map(order => (
                      <div key={order.id} className="flex flex-col sm:flex-row justify-between sm:items-center p-4 border border-[var(--border)] rounded-lg hover:border-[var(--accent)] transition-colors gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-base truncate mb-1">Order {order.orderNumber}</div>
                          <div className="text-sm text-secondary mb-2">{formatDate(order.createdAt)}</div>
                          <div className="text-sm">
                            <span className="text-secondary">Status:</span> <span className="font-medium" style={{ textTransform: 'capitalize', color: 'var(--accent)' }}>{order.orderStatus || 'Pending'}</span>
                          </div>
                        </div>
                        <div className="flex sm:flex-col justify-between items-center sm:items-end sm:text-right mt-2 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-0 border-[var(--border)]">
                          <div className="font-bold text-lg">₹{Number(order.total).toFixed(2)}</div>
                          <Link href={`/admin/orders/${order.id}`} className="text-sm text-accent hover:underline mt-0 sm:mt-1 font-medium inline-block">
                            View Details
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-secondary text-center py-4">No recent orders</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
