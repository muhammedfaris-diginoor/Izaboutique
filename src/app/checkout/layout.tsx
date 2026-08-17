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

  const isSuccess = pathname.includes('/success');
  const isWide = pathname === '/checkout/preview' || isSuccess;

  return (
    <div className={`container mx-auto px-4 py-8 ${isWide ? 'max-w-[1100px]' : 'max-w-[800px]'}`}>
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white mb-8 text-center" style={{ fontFamily: 'var(--font-serif)' }}>Checkout</h1>
      
      <div className="checkout-stepper">
        {steps.map((step, index) => {
          const isLastStep = index === steps.length - 1;
          const isActive = pathname === step.path || (isSuccess && isLastStep);
          const isPast = (isSuccess && !isLastStep) || steps.findIndex(s => s.path === pathname) > index;
          return (
            <div key={step.name} className={`step ${isActive ? 'active' : ''} ${isPast ? 'past' : ''}`}>
              <div className="step-circle">{index + 1}</div>
              <span className="step-name">{step.name}</span>
            </div>
          );
        })}
      </div>

      <div className={isWide ? '' : 'checkout-content'}>
        {children}
      </div>
    </div>
  );
}
