'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface CartItem {
  cartId: string;
  product: {
    id: string;
    name: string;
    price: number;
    image: string;
    categoryName: string;
  };
  size?: string;
  babyWeight?: string;
  customMeasurements?: {
    chest?: number;
    waist?: number;
    length?: number;
    shoulder?: number;
    topLength?: number;
    dhotiLength?: number;
    weight?: number;
    notes?: string;
  };
  quantity: number;
}

export interface Address {
  name: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
}

export interface CheckoutData {
  address?: Address;
  deliveryMethodId?: string;
  deliveryMethod?: string;
  deliveryZoneId?: string;
  deliveryZoneName?: string;
  deliveryCharge: number;
  paymentMethodId?: string;
  paymentMethodName?: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (cartId: string) => void;
  updateQuantity: (cartId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  checkoutData: CheckoutData;
  updateCheckoutData: (data: Partial<CheckoutData>) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [checkoutData, setCheckoutData] = useState<CheckoutData>({
    deliveryMethod: '',
    deliveryCharge: 0
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedCart = localStorage.getItem('iza_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {}
    }
    const savedCheckout = localStorage.getItem('iza_checkout');
    if (savedCheckout) {
      try {
        setCheckoutData(JSON.parse(savedCheckout));
      } catch (e) {}
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('iza_cart', JSON.stringify(cart));
      localStorage.setItem('iza_checkout', JSON.stringify(checkoutData));
    }
  }, [cart, checkoutData, isLoaded]);

  const addToCart = (item: CartItem) => {
    setCart((prev) => [...prev, item]);
  };

  const removeFromCart = (cartId: string) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const updateQuantity = (cartId: string, quantity: number) => {
    if (quantity <= 0) return removeFromCart(cartId);
    setCart((prev) => prev.map((item) => (item.cartId === cartId ? { ...item, quantity } : item)));
  };

  const clearCart = () => {
    setCart([]);
    setCheckoutData({ deliveryMethod: '', deliveryCharge: 0 });
    localStorage.removeItem('iza_cart');
    localStorage.removeItem('iza_checkout');
  };

  const updateCheckoutData = (data: Partial<CheckoutData>) => {
    setCheckoutData(prev => ({ ...prev, ...data }));
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ 
        cart, addToCart, removeFromCart, updateQuantity, clearCart, 
        cartCount, cartTotal, checkoutData, updateCheckoutData 
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
