'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { createOrder } from '@/actions/order';
import { User, MapPin, Truck, CreditCard, ShoppingBag, Eye } from 'lucide-react';
import OrderItemImage from '@/components/OrderItemImage';

export default function PreviewPage() {
  const router = useRouter();
  const { cart, cartTotal, checkoutData, clearCart } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isSubmitting) return; // Prevent redirecting when cart is cleared during order placement
    
    if (cart.length === 0) {
      router.replace('/cart');
    } else if (!checkoutData.address || !checkoutData.address.name || !checkoutData.address.phone || !checkoutData.address.address || !checkoutData.address.city || !checkoutData.address.district || !checkoutData.address.state || !checkoutData.address.pincode) {
      router.replace('/checkout/address');
    } else if (!checkoutData.deliveryMethodId) {
      router.replace('/checkout/delivery');
    } else if (!checkoutData.paymentMethodId) {
      router.replace('/checkout/payment');
    }
  }, [cart, checkoutData, router, isSubmitting]);

  if ((cart.length === 0 || !checkoutData.address || !checkoutData.address.name || !checkoutData.deliveryMethodId || !checkoutData.paymentMethodId) && !isSubmitting) return null;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    const res = await createOrder(cart, checkoutData);
    
    if (res.success && res.orderId) {
      clearCart();
      router.push(`/checkout/success/${res.orderId}`);
    } else {
      alert('Something went wrong. Please try again.');
      setIsSubmitting(false);
    }
  };

  const total = cartTotal + (checkoutData.deliveryCharge || 0);

  return (
    <main className="w-full box-border" style={{ backgroundColor: '#000', minHeight: '100vh', paddingBottom: '60px' }}>
      <style dangerouslySetInnerHTML={{ __html: `
        .review-container {
          max-width: 1180px;
          margin: 0 auto;
          padding: 20px;
          color: #fff;
          font-family: inherit;
        }

        .review-header {
          text-align: center;
          margin-bottom: 40px;
        }

        .review-title {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 8px;
          color: #fff;
        }

        .review-subtitle {
          font-size: 16px;
          color: #a3a3a3;
        }

        .review-card {
          background-color: #1a1a1a;
          border: 1px solid #333;
          border-radius: 8px;
          padding: 24px;
        }

        .review-card-title {
          color: #d4af37;
          font-size: 18px;
          font-weight: 600;
          text-transform: uppercase;
          margin-bottom: 20px;
          padding-bottom: 12px;
          border-bottom: 1px solid #333;
        }

        .customer-delivery-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
          margin-bottom: 24px;
        }

        .delivery-payment-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
          margin-bottom: 32px;
        }

        .info-row {
          display: flex;
          flex-direction: column;
          margin-bottom: 16px;
        }

        .info-row:last-child {
          margin-bottom: 0;
        }

        .info-label {
          color: #a3a3a3;
          font-size: 14px;
          margin-bottom: 4px;
        }

        .info-value {
          color: #fff;
          font-size: 16px;
          font-weight: 500;
        }

        .order-summary-card {
          margin-bottom: 32px;
        }

        .order-product {
          display: grid;
          grid-template-columns: 180px minmax(0, 1fr) 170px;
          gap: 24px;
          align-items: start;
          border-bottom: 1px solid #333;
          padding-bottom: 24px;
          margin-bottom: 24px;
        }

        .order-product:last-child {
          border-bottom: none;
          padding-bottom: 0;
          margin-bottom: 0;
        }

        .product-image-box {
          width: 180px;
          height: 220px;
          border-radius: 8px;
          overflow: hidden;
          background-color: #262626;
        }

        .product-image-box img, .product-image-box > div {
          width: 100% !important;
          height: 100% !important;
          object-fit: cover !important;
        }

        .product-info-col {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .product-name {
          font-size: 20px;
          font-weight: 700;
          color: #fff;
        }

        .product-detail-row {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .product-price-col {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .price-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .summary-total {
          margin-top: 32px;
          border-top: 1px solid #333;
          padding-top: 24px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 12px;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          width: 100%;
          max-width: 300px;
        }

        .summary-label {
          color: #a3a3a3;
          font-size: 16px;
        }

        .summary-value {
          color: #fff;
          font-size: 16px;
        }

        .summary-row.total-row {
          margin-top: 8px;
          padding-top: 16px;
          border-top: 1px solid #333;
        }

        .summary-row.total-row .summary-label {
          font-size: 20px;
          font-weight: 700;
          color: #fff;
        }

        .summary-row.total-row .summary-value {
          font-size: 24px;
          font-weight: 700;
          color: #d4af37;
        }

        .action-buttons {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 40px;
        }

        .back-button {
          padding: 16px 32px;
          border: 1px solid #555;
          border-radius: 6px;
          background: transparent;
          color: #fff;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .back-button:hover {
          background-color: #262626;
        }

        .place-order-button {
          padding: 16px 40px;
          border-radius: 6px;
          background-color: #d4af37;
          color: #000;
          font-size: 16px;
          font-weight: 700;
          border: none;
          cursor: pointer;
          transition: transform 0.1s, opacity 0.2s;
        }

        .place-order-button:active {
          transform: scale(0.98);
        }

        .place-order-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        /* RESPONSIVE TABLET */
        @media (max-width: 1023px) {
          .review-title { font-size: 28px; }
          .order-product {
            grid-template-columns: 150px minmax(0, 1fr) 140px;
            gap: 20px;
          }
          .product-image-box {
            width: 150px;
            height: 190px;
          }
        }

        /* RESPONSIVE MOBILE */
        @media (max-width: 767px) {
          .review-title { font-size: 24px; }
          .customer-delivery-grid {
            grid-template-columns: 1fr;
            gap: 16px;
            margin-bottom: 16px;
          }
          .delivery-payment-grid {
            grid-template-columns: 1fr;
            gap: 16px;
            margin-bottom: 24px;
          }
          .order-product {
            display: flex;
            flex-direction: column;
            gap: 20px;
          }
          .product-image-box {
            width: 100%;
            max-width: 220px;
            height: auto;
            aspect-ratio: 4 / 5;
            margin: 0 auto;
          }
          .product-info-col {
            align-items: center;
            text-align: center;
          }
          .product-price-col {
            align-items: center;
            text-align: center;
            border-top: 1px solid #333;
            padding-top: 16px;
            gap: 12px;
          }
          .summary-total {
            align-items: stretch;
          }
          .summary-row {
            max-width: 100%;
          }
          .action-buttons {
            flex-direction: row;
            gap: 16px;
          }
          .back-button, .place-order-button {
            flex: 1;
            padding: 16px 0;
            text-align: center;
          }
        }
      `}} />

      <div className="review-container">
        
        {/* HEADER */}
        <div className="review-header">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', color: '#d4af37' }}>
            <Eye size={48} strokeWidth={1.5} />
          </div>
          <h2 className="review-title">Review Your Order</h2>
          <p className="review-subtitle">Please verify your details before placing the order.</p>
        </div>

        {/* CUSTOMER & DELIVERY ADDRESS */}
        <div className="customer-delivery-grid">
          
          <div className="review-card">
            <div className="review-card-title">Customer Details</div>
            
            <div className="info-row">
              <div className="info-label">Name</div>
              <div className="info-value">{checkoutData.address?.name}</div>
            </div>
            
            <div className="info-row">
              <div className="info-label">Phone</div>
              <div className="info-value">{checkoutData.address?.phone}</div>
            </div>
          </div>

          <div className="review-card">
            <div className="review-card-title">Delivery Address</div>
            
            <div className="info-row">
              <div className="info-label">Address</div>
              <div className="info-value" style={{ lineHeight: 1.5 }}>{checkoutData.address?.address}</div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="info-row">
                <div className="info-label">City / Town</div>
                <div className="info-value">{checkoutData.address?.city}</div>
              </div>
              <div className="info-row">
                <div className="info-label">District</div>
                <div className="info-value">{checkoutData.address?.district}</div>
              </div>
              <div className="info-row">
                <div className="info-label">State</div>
                <div className="info-value">{checkoutData.address?.state}</div>
              </div>
              <div className="info-row">
                <div className="info-label">Pincode</div>
                <div className="info-value">{checkoutData.address?.pincode}</div>
              </div>
            </div>
          </div>
        </div>

        {/* DELIVERY & PAYMENT DETAILS */}
        <div className="delivery-payment-grid">
          
          <div className="review-card">
            <div className="review-card-title">Delivery Details</div>
            
            <div className="info-row">
              <div className="info-label">Method</div>
              <div className="info-value">{checkoutData.deliveryMethod}</div>
            </div>
            
            <div className="info-row">
              <div className="info-label">Zone</div>
              <div className="info-value">{checkoutData.deliveryZoneName || 'N/A'}</div>
            </div>
            
            <div className="info-row">
              <div className="info-label">Charge</div>
              <div className="info-value">₹{Number(checkoutData.deliveryCharge || 0).toFixed(2)}</div>
            </div>
          </div>

          <div className="review-card">
            <div className="review-card-title">Payment Details</div>
            
            <div className="info-row">
              <div className="info-label">Method</div>
              <div className="info-value">{checkoutData.paymentMethodName || 'Not Selected'}</div>
            </div>
          </div>
        </div>

        {/* ORDER SUMMARY */}
        <div className="review-card order-summary-card">
          <div className="review-card-title" style={{ fontSize: '20px', color: '#fff', borderBottom: 'none' }}>
            🛍 Order Summary
          </div>
          
          <div>
            {cart.map((item: any, i: number) => {
              let unitPrice = Number(item.product.price);
              if (item.size === '8 month - 1 year') {
                unitPrice -= 100;
              }
              const finalProductPrice = (Number(item.product.price) * item.quantity).toFixed(2);
              
              const imageItem = {
                productImage: item.product.image || null,
                productName: item.product.name,
                productId: item.product.id
              };
              
              return (
                <div key={item.cartId || i} className="order-product">
                  
                  {/* PRODUCT IMAGE */}
                  <div className="product-image-box">
                    <OrderItemImage item={imageItem} size="large" />
                  </div>
                  
                  {/* PRODUCT INFORMATION */}
                  <div className="product-info-col">
                    <div className="product-name">{item.product.name}</div>
                    
                    {item.size && (
                      <div className="product-detail-row">
                        <div className="info-label" style={{ marginBottom: 2 }}>Selected Baby Size</div>
                        <div className="info-value">{item.size}</div>
                      </div>
                    )}
                    {item.babyWeight && (
                      <div className="product-detail-row">
                        <div className="info-label" style={{ marginBottom: 2 }}>Baby Weight</div>
                        <div className="info-value">{item.babyWeight}kg</div>
                      </div>
                    )}
                    <div className="product-detail-row">
                      <div className="info-label" style={{ marginBottom: 2 }}>Quantity</div>
                      <div className="info-value">{item.quantity}</div>
                    </div>
                  </div>

                  {/* PRICE INFORMATION */}
                  <div className="product-price-col">
                    <div className="price-item">
                      <div className="info-label">Unit Price</div>
                      <div className="info-value">₹{unitPrice.toFixed(2)}</div>
                    </div>
                    <div className="price-item">
                      <div className="info-label">Final Price</div>
                      <div className="info-value" style={{ color: '#d4af37', fontWeight: 700, fontSize: '18px' }}>₹{finalProductPrice}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* TOTAL SUMMARY */}
          <div className="summary-total">
            <div className="summary-row">
              <div className="summary-label">Subtotal</div>
              <div className="summary-value">₹{Number(cartTotal).toFixed(2)}</div>
            </div>
            <div className="summary-row">
              <div className="summary-label">Delivery Charge</div>
              <div className="summary-value">₹{Number(checkoutData.deliveryCharge || 0).toFixed(2)}</div>
            </div>
            <div className="summary-row total-row">
              <div className="summary-label">TOTAL</div>
              <div className="summary-value">₹{total.toFixed(2)}</div>
            </div>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="action-buttons">
          <button 
            onClick={() => router.push('/checkout/payment')} 
            disabled={isSubmitting}
            className="back-button"
            style={{ opacity: isSubmitting ? 0.5 : 1 }}
          >
            ← BACK
          </button>
          <button 
            onClick={handleConfirm} 
            disabled={isSubmitting} 
            className="place-order-button"
          >
            {isSubmitting ? 'PROCESSING...' : 'PLACE ORDER'}
          </button>
        </div>

      </div>
    </main>
  );
}
