'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './checkout.css';

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  const steps = [
    { name: 'DELIVERY', path: '/checkout/delivery' },
    { name: 'ADDRESS', path: '/checkout/address' },
    { name: 'PREVIEW', path: '/checkout/preview' }
  ];

  const isSuccess = pathname.includes('/success');
  const activeIndex = steps.findIndex(s => s.path === pathname);

  return (
    <div className={`container mx-auto px-4 py-8 max-w-[1000px]`}>
      {!isSuccess && (
        <>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-white mb-10 text-center" style={{ fontFamily: 'var(--font-serif)' }}>Checkout</h1>
          
          <div className="flex justify-between items-start relative max-w-[500px] mx-auto mb-16 px-4">
            {/* Connecting lines */}
            <div className="absolute top-[16px] left-[15%] right-[15%] h-[2px] bg-[#333] z-0"></div>
            
            <div className="absolute top-[16px] left-[15%] h-[2px] bg-[#fbbf24] z-0 transition-all duration-300" style={{
              width: activeIndex === 1 ? '35%' : activeIndex >= 2 ? '70%' : '0%'
            }}></div>

            {steps.map((step, index) => {
              const isActive = activeIndex === index;
              const isPast = activeIndex > index;
              
              return (
                <div key={step.name} className="flex flex-col items-center relative z-10 w-24">
                  <div className={`w-[32px] h-[32px] rounded-full flex items-center justify-center text-sm font-semibold mb-3 border-[2px]
                    ${isPast 
                      ? 'bg-[#fbbf24] border-[#fbbf24] text-black' 
                      : isActive 
                        ? 'bg-[#fbbf24] border-[#fbbf24] text-black' 
                        : 'bg-[#141414] border-[#555] text-[#888]'
                    }`}
                  >
                    {isPast ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    ) : (
                      index + 1
                    )}
                  </div>
                  <span className={`text-[11px] font-bold tracking-wider ${isActive || isPast ? 'text-[#fbbf24]' : 'text-[#888]'}`}>
                    {step.name}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      <div className="checkout-content">
        {children}
      </div>
    </div>
  );
}
