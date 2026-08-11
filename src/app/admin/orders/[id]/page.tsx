import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { updateOrderStatus, updatePaymentStatus, updateWhatsAppStatus } from '@/actions/admin-order';
import Link from 'next/link';

export const revalidate = 0;

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, address: true, user: true }
  });

  if (!order) notFound();

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(date);
  };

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
          <p className="mb-2"><span className="text-secondary">Subtotal:</span> ₹{order.subtotal.toFixed(2)}</p>
          <p className="mb-2"><span className="text-secondary">Delivery Charge:</span> ₹{order.deliveryCharge.toFixed(2)}</p>
          <p className="mb-4 text-xl"><span className="text-secondary">Total:</span> ₹{order.total.toFixed(2)}</p>

          <h3 className="mb-2 mt-6 text-accent">Update Statuses</h3>
          <form action={updateOrderStatus} className="flex gap-4 items-center mb-4">
            <input type="hidden" name="id" value={order.id} />
            <select name="status" defaultValue={order.orderStatus} className="flex-1">
              <option value="Confirmation Pending">Confirmation Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Processing">Processing</option>
              <option value="Ready for Pickup">Ready for Pickup</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <button type="submit" className="btn-primary" style={{ padding: '0.5rem 1rem' }}>Update</button>
          </form>

          <form action={updatePaymentStatus} className="flex gap-4 items-center mb-4">
            <input type="hidden" name="id" value={order.id} />
            <select name="status" defaultValue={order.paymentStatus} className="flex-1">
              <option value="Payment Pending">Payment Pending</option>
              <option value="Payment Submitted">Payment Submitted</option>
              <option value="Payment Verified">Payment Verified</option>
              <option value="Payment Rejected">Payment Rejected</option>
              <option value="Refunded">Refunded</option>
            </select>
            <button type="submit" className="btn-primary" style={{ padding: '0.5rem 1rem' }}>Update</button>
          </form>

          <form action={updateWhatsAppStatus} className="flex gap-4 items-center">
            <input type="hidden" name="id" value={order.id} />
            <select name="status" defaultValue={order.whatsappStatus} className="flex-1">
              <option value="WhatsApp Not Sent">WhatsApp Not Sent</option>
              <option value="WhatsApp Sent">WhatsApp Sent</option>
              <option value="WhatsApp Replied">WhatsApp Replied</option>
              <option value="WhatsApp Confirmed">WhatsApp Confirmed</option>
            </select>
            <button type="submit" className="btn-primary" style={{ padding: '0.5rem 1rem' }}>Update</button>
          </form>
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
            {order.items.map(item => (
              <tr key={item.id}>
                <td>{item.productName}</td>
                <td>{item.category}</td>
                <td>
                  {item.size ? <div>Size: {item.size}</div> : null}
                  {item.customMeasurements && (
                    <pre style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {JSON.stringify(JSON.parse(item.customMeasurements), null, 2)}
                    </pre>
                  )}
                  {!item.size && !item.customMeasurements && '-'}
                </td>
                <td>₹{item.price.toFixed(2)}</td>
                <td>{item.quantity}</td>
                <td>₹{(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
