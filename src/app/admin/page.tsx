'use client';

import { TrendingUp, Users, ShoppingCart, DollarSign, MessageCircle, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { db } from '@/firebase/firebase';
import { collection, getDocs, orderBy, query, limit } from 'firebase/firestore';
import { useEffect, useState } from 'react';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrdersCount: 0,
    confirmedOrdersCount: 0,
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
        let whatsappSent = 0;
        let whatsappConfirmed = 0;
        const categoryMap = new Map<string, { quantity: number; price: number }>();
        const recent: any[] = [];

        ordersSnap.docs.forEach((doc, index) => {
          const order = { id: doc.id, ...doc.data() } as any;
          
          if (index < 5) recent.push(order);
          
          totalSales += Number(order.total) || 0;
          if (order.orderStatus === 'Confirmed') confirmedOrdersCount++;
          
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
          <div className="kpi-grid mb-8">
            <div className="kpi-card">
              <div className="kpi-header">
                <span>Total Sales</span>
                <div className="kpi-icon"><DollarSign size={20} /></div>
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
                <span>Confirmed Orders</span>
                <div className="kpi-icon"><ShoppingCart size={20} /></div>
              </div>
              <div className="kpi-value">{stats.confirmedOrdersCount}</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <span>WhatsApp Conv. Rate</span>
                <div className="kpi-icon"><MessageCircle size={20} /></div>
              </div>
              <div className="kpi-value">{whatsappConversionRate}%</div>
              <div className="kpi-trend trend-neutral" style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
                <span>{stats.whatsappConfirmed} confirmed / {stats.whatsappSent} sent</span>
              </div>
            </div>
          </div>

          {/* Category Analytics */}
          <h2 className="admin-page-title mb-4" style={{ fontSize: '1.5rem' }}>Category Analytics</h2>
          <div className="kpi-grid mb-8">
            {categoryStats.map(stat => (
              <div key={stat.category} className="kpi-card">
                <div className="kpi-header">
                  <span>{stat.category}</span>
                  <div className="kpi-icon"><BarChart3 size={20} /></div>
                </div>
                <div className="kpi-value" style={{ fontSize: '1.5rem' }}>{stat.quantity} Items Sold</div>
                <div className="kpi-trend text-accent" style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
                  <span>Revenue: ₹{stat.price.toFixed(2)}</span>
                </div>
              </div>
            ))}
            {categoryStats.length === 0 && (
              <div className="kpi-card"><div className="text-secondary">No category data yet.</div></div>
            )}
          </div>
          
          {/* Recent Orders */}
          <div className="admin-table-container">
            <div className="panel-title" style={{ padding: '1.5rem 1.5rem 0', borderBottom: 'none' }}>
              Recent Orders
            </div>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id}>
                    <td>{order.orderNumber}</td>
                    <td>{order.address?.name || order.user?.name || 'Guest'}</td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>₹{Number(order.total).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${order.orderStatus === 'Confirmed' ? 'badge-active' : 'badge-draft'}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td>
                      <Link href={`/admin/orders/${order.id}`} className="text-accent hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center' }}>No orders found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
