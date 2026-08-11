import { prisma } from '@/lib/prisma';
import { TrendingUp, Users, ShoppingCart, DollarSign, MessageCircle, BarChart3 } from 'lucide-react';
import Link from 'next/link';

export const revalidate = 0; // Disable caching for the dashboard

export default async function AdminDashboard() {
  const [
    totalOrdersCount,
    confirmedOrdersCount,
    totalSalesResult,
    whatsappStats,
    recentOrders,
    categoryStats
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { orderStatus: 'Confirmed' } }),
    prisma.order.aggregate({ _sum: { total: true } }),
    prisma.order.groupBy({
      by: ['whatsappStatus'],
      _count: { whatsappStatus: true }
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { address: true, user: true }
    }),
    prisma.orderItem.groupBy({
      by: ['category'],
      _sum: { quantity: true, price: true }
    })
  ]);

  const totalSales = totalSalesResult._sum.total || 0;
  
  // WhatsApp Stats
  let whatsappSent = 0;
  let whatsappConfirmed = 0;
  whatsappStats.forEach(stat => {
    if (stat.whatsappStatus === 'WhatsApp Sent') whatsappSent += stat._count.whatsappStatus;
    if (stat.whatsappStatus === 'WhatsApp Replied') whatsappSent += stat._count.whatsappStatus; // Also consider Replied as Sent for rate calculation
    if (stat.whatsappStatus === 'WhatsApp Confirmed') {
      whatsappSent += stat._count.whatsappStatus;
      whatsappConfirmed += stat._count.whatsappStatus;
    }
  });

  const whatsappConversionRate = whatsappSent > 0 ? Math.round((whatsappConfirmed / whatsappSent) * 100) : 0;

  // Format date
  const formatDate = (date: Date) => {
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

      {/* Main KPIs */}
      <div className="kpi-grid mb-8">
        <div className="kpi-card">
          <div className="kpi-header">
            <span>Total Sales</span>
            <div className="kpi-icon"><DollarSign size={20} /></div>
          </div>
          <div className="kpi-value">₹{totalSales.toFixed(2)}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span>Total Orders</span>
            <div className="kpi-icon"><ShoppingCart size={20} /></div>
          </div>
          <div className="kpi-value">{totalOrdersCount}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span>Confirmed Orders</span>
            <div className="kpi-icon"><ShoppingCart size={20} /></div>
          </div>
          <div className="kpi-value">{confirmedOrdersCount}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span>WhatsApp Conv. Rate</span>
            <div className="kpi-icon"><MessageCircle size={20} /></div>
          </div>
          <div className="kpi-value">{whatsappConversionRate}%</div>
          <div className="kpi-trend trend-neutral" style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
            <span>{whatsappConfirmed} confirmed / {whatsappSent} sent</span>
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
            <div className="kpi-value" style={{ fontSize: '1.5rem' }}>{stat._sum.quantity || 0} Items Sold</div>
            <div className="kpi-trend text-accent" style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
              <span>Revenue: ₹{(stat._sum.price || 0).toFixed(2)}</span>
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
                <td>₹{order.total.toFixed(2)}</td>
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
    </div>
  );
}
