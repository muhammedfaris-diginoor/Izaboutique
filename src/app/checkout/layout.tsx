'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './checkout.css';

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  const steps = [
    { name: 'Address', path: '/checkout/address' },
    { name: 'Delivery', path: '/checkout/delivery' },
    { name: 'Payment', path: '/checkout/payment' },
    { name: 'Preview', path: '/checkout/preview' }
  ];

  return (
    <div className="container checkout-container">
      <h1 className="checkout-title">Checkout</h1>
      
      <div className="checkout-stepper">
        {steps.map((step, index) => {
          const isActive = pathname === step.path;
          const isPast = steps.findIndex(s => s.path === pathname) > index;
          return (
            <div key={step.name} className={`step ${isActive ? 'active' : ''} ${isPast ? 'past' : ''}`}>
              <div className="step-circle">{index + 1}</div>
              <span className="step-name">{step.name}</span>
            </div>
          );
        })}
      </div>

      <div className="checkout-content">
        {children}
      </div>
    </div>
  );
}
