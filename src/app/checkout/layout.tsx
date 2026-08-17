'use client';

import React from 'react';
import Link from 'next/link';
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
          <h1 className="text-[30px] md:text-[42px] font-semibold tracking-tight text-[#f5f5f5] mb-10 text-center" style={{ fontFamily: 'var(--font-serif)' }}>Checkout</h1>
          
          <div className="w-full max-w-[600px] mx-auto mb-16 relative">
            <div className="grid grid-cols-[auto_1fr_auto_1fr_auto_1fr_auto] items-start w-full">
              
              {/* Step 1 */}
              <div className="flex flex-col items-center w-[50px] md:w-[70px]">
                <div className={`w-[28px] h-[28px] md:w-[32px] md:h-[32px] rounded-full flex items-center justify-center text-xs font-semibold mb-3 border-[2px] z-10
                  ${activeIndex > 0 
                    ? 'bg-[#d4af5a] border-[#d4af5a] text-[#0b0b0b]' 
                    : activeIndex === 0 
                      ? 'bg-[#d4af5a] border-[#d4af5a] text-[#0b0b0b]' 
                      : 'bg-[#1f1f1f] border-[#333333] text-[#b8b8b8]'
                  }`}
                >
                  {activeIndex > 0 ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  ) : 1}
                </div>
                <span className={`text-[9px] md:text-[11px] font-bold tracking-wider text-center
                  ${activeIndex >= 0 ? 'text-[#d4af5a]' : 'text-[#b8b8b8]'}`}>
                  ADDRESS
                </span>
              </div>

              {/* Line 1-2 */}
              <div className="h-[2px] mt-[13px] md:mt-[15px] w-full" style={{ backgroundColor: activeIndex >= 1 ? '#d4af5a' : '#333333' }}></div>

              {/* Step 2 */}
              <div className="flex flex-col items-center w-[50px] md:w-[70px]">
                <div className={`w-[28px] h-[28px] md:w-[32px] md:h-[32px] rounded-full flex items-center justify-center text-xs font-semibold mb-3 border-[2px] z-10
                  ${activeIndex > 1 
                    ? 'bg-[#d4af5a] border-[#d4af5a] text-[#0b0b0b]' 
                    : activeIndex === 1 
                      ? 'bg-[#d4af5a] border-[#d4af5a] text-[#0b0b0b]' 
                      : 'bg-[#1f1f1f] border-[#333333] text-[#b8b8b8]'
                  }`}
                >
                  {activeIndex > 1 ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  ) : 2}
                </div>
                <span className={`text-[9px] md:text-[11px] font-bold tracking-wider text-center
                  ${activeIndex >= 1 ? 'text-[#d4af5a]' : 'text-[#b8b8b8]'}`}>
                  DELIVERY
                </span>
              </div>

              {/* Line 2-3 */}
              <div className="h-[2px] mt-[13px] md:mt-[15px] w-full" style={{ backgroundColor: activeIndex >= 2 ? '#d4af5a' : '#333333' }}></div>

              {/* Step 3 */}
              <div className="flex flex-col items-center w-[50px] md:w-[70px]">
                <div className={`w-[28px] h-[28px] md:w-[32px] md:h-[32px] rounded-full flex items-center justify-center text-xs font-semibold mb-3 border-[2px] z-10
                  ${activeIndex > 2 
                    ? 'bg-[#d4af5a] border-[#d4af5a] text-[#0b0b0b]' 
                    : activeIndex === 2 
                      ? 'bg-[#d4af5a] border-[#d4af5a] text-[#0b0b0b]' 
                      : 'bg-[#1f1f1f] border-[#333333] text-[#b8b8b8]'
                  }`}
                >
                  {activeIndex > 2 ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  ) : 3}
                </div>
                <span className={`text-[9px] md:text-[11px] font-bold tracking-wider text-center
                  ${activeIndex >= 2 ? 'text-[#d4af5a]' : 'text-[#b8b8b8]'}`}>
                  PAYMENT
                </span>
              </div>

              {/* Line 3-4 */}
              <div className="h-[2px] mt-[13px] md:mt-[15px] w-full" style={{ backgroundColor: activeIndex >= 3 ? '#d4af5a' : '#333333' }}></div>

              {/* Step 4 */}
              <div className="flex flex-col items-center w-[50px] md:w-[70px]">
                <div className={`w-[28px] h-[28px] md:w-[32px] md:h-[32px] rounded-full flex items-center justify-center text-xs font-semibold mb-3 border-[2px] z-10
                  ${activeIndex > 3 
                    ? 'bg-[#d4af5a] border-[#d4af5a] text-[#0b0b0b]' 
                    : activeIndex === 3 
                      ? 'bg-[#d4af5a] border-[#d4af5a] text-[#0b0b0b]' 
                      : 'bg-[#1f1f1f] border-[#333333] text-[#b8b8b8]'
                  }`}
                >
                  4
                </div>
                <span className={`text-[9px] md:text-[11px] font-bold tracking-wider text-center
                  ${activeIndex >= 3 ? 'text-[#d4af5a]' : 'text-[#b8b8b8]'}`}>
                  REVIEW
                </span>
              </div>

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

