import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export const revalidate = 0;

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: { address: true, user: true }
  });

  const formatDate = (date: Date) => {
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
              <th>Total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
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
                <td>₹{order.total.toFixed(2)}</td>
                <td>
                  <Link href={`/admin/orders/${order.id}`} className="btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>
                    View / Edit
                  </Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: 'center' }}>No orders found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
