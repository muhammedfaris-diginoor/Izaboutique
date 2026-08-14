'use client';

import Link from 'next/link';
import { Trash2, Plus, Minus } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import './cart.css';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();

  if (cart.length === 0) {
    return (
      <div className="container cart-empty">
        <h1 className="cart-title">Your Cart</h1>
        <p className="text-secondary">Your cart is currently empty.</p>
        <Link href="/shop" className="btn-primary mt-8">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container cart-page">
      <h1 className="cart-title">Your Cart</h1>
      
      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item) => (
            <div key={item.cartId} className="cart-item card">
              <div className="item-image-wrap">
                <img src={item.product.image} alt={item.product.name} className="item-image" />
              </div>
              <div className="item-details">
                <div className="item-header">
                  <div>
                    <h3 className="item-name">{item.product.name}</h3>
                    <p className="item-category">{item.product.categoryName}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.cartId)} className="remove-btn" aria-label="Remove item">
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <div className="item-options">
                  {item.size && <p>Size: {item.size}</p>}
                  {item.babyWeight && <p>Baby Weight: {item.babyWeight} kg</p>}
                  {item.customMeasurements && (
                    <div className="custom-measurements-summary">
                      <p className="text-accent" style={{ fontSize: '0.8rem', marginBottom: '0.25rem' }}>Custom Measurements:</p>
                      <ul style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', listStyle: 'none' }}>
                        {item.customMeasurements.chest && <li>Chest: {item.customMeasurements.chest}"</li>}
                        {item.customMeasurements.waist && <li>Waist: {item.customMeasurements.waist}"</li>}
                        {item.customMeasurements.length && <li>Length: {item.customMeasurements.length}"</li>}
                        {item.customMeasurements.shoulder && <li>Shoulder: {item.customMeasurements.shoulder}"</li>}
                        {item.customMeasurements.notes && <li>Notes: {item.customMeasurements.notes}</li>}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="item-footer">
                  <div className="quantity-controls">
                    <button onClick={() => updateQuantity(item.cartId, item.quantity - 1)} className="qty-btn"><Minus size={16} /></button>
                    <span className="qty-value">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.cartId, item.quantity + 1)} className="qty-btn"><Plus size={16} /></button>
                  </div>
                  <p className="item-price">₹{(item.product.price * item.quantity).toFixed(2)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="cart-summary card">
          <h2 className="summary-title">Order Summary</h2>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{cartTotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span className="text-secondary" style={{ fontSize: '0.85rem' }}>Calculated at next step</span>
          </div>
          <div className="summary-divider"></div>
          <div className="summary-row total-row">
            <span>Total</span>
            <span>₹{cartTotal.toFixed(2)}</span>
          </div>
          
          <Link href="/checkout/delivery" className="btn-primary checkout-btn">
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
