'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import './checkout.css';

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  const steps = [
    { name: 'ADDRESS', path: '/checkout/address' },
    { name: 'DELIVERY', path: '/checkout/delivery' },
    { name: 'PAYMENT', path: '/checkout/payment' },
    { name: 'REVIEW', path: '/checkout/preview' }
  ];

  const isSuccess = pathname.includes('/success');
  const activeIndex = steps.findIndex(s => s.path === pathname);

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-[1000px]">
      {!isSuccess && (
        <>
          <h1 className="checkout-title" style={{ fontFamily: 'var(--font-serif)' }}>Checkout</h1>
          
          <div className="stepper-wrapper">
            <div className="stepper">
              {steps.map((step, index) => {
                const isActive = index === activeIndex;
                const isCompleted = activeIndex > index;
                const isUpcoming = activeIndex !== -1 && index > activeIndex;

                let circleContent: React.ReactNode = index + 1;
                if (isCompleted) {
                  circleContent = (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  );
                }

                let stepClass = 'step';
                if (isActive) stepClass += ' active';
                if (isCompleted) stepClass += ' completed';
                if (isUpcoming) stepClass += ' upcoming';

                return (
                  <div key={step.name} className={stepClass}>
                    {/* The connecting line goes from center of this circle to center of next circle */}
                    {index < steps.length - 1 && (
                      <div className={`step-connector ${isCompleted ? 'completed-line' : ''}`}></div>
                    )}
                    
                    <div className="step-circle">
                      {circleContent}
                    </div>
                    <div className="step-label">
                      {step.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      <div className="checkout-content">
        {children}
      </div>
    </div>
  );
}


