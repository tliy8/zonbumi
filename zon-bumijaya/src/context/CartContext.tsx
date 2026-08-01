"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { LunarProduct } from '@/lib/api/lunar';

export interface CartItem {
  product: LunarProduct;
  variantId?: string;
  variantName?: string;
  quantity: number;
  price: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: LunarProduct, variant?: { id: string; name: string; price: number }, qty?: number) => void;
  removeFromCart: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, variantId: string | undefined, qty: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  packagingSurcharge: boolean;
  setPackagingSurcharge: (enabled: boolean) => void;
  postcode: string;
  setPostcode: (code: string) => void;
  isServiceable: boolean | null;
  setIsServiceable: (status: boolean | null) => void;
  subtotal: number;
  surchargeAmount: number;
  sstAmount: number;
  totalAmount: number;
  freeDeliveryThreshold: number;
  remainingForFreeDelivery: number;
  totalItemsCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [packagingSurcharge, setPackagingSurcharge] = useState(true); // Default to checked for cold-chain safety
  const [postcode, setPostcode] = useState('50000');
  const [isServiceable, setIsServiceable] = useState<boolean | null>(true);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('zb_cart');
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
      const savedPostcode = localStorage.getItem('zb_postcode');
      if (savedPostcode) {
        setPostcode(savedPostcode);
      }
    } catch (e) {
      console.error("Failed to load cart state from localStorage", e);
    }
  }, []);

  // Sync cart to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem('zb_cart', JSON.stringify(cart));
      localStorage.setItem('zb_postcode', postcode);
    } catch (e) {
      console.error("Failed to save cart state to localStorage", e);
    }
  }, [cart, postcode]);

  const addToCart = (product: LunarProduct, variant?: { id: string; name: string; price: number }, qty: number = 1) => {
    setCart((prevCart) => {
      const vId = variant?.id || 'default';
      const itemPrice = variant?.price || product.price;
      const vName = variant?.name || product.packSize;

      const existingIndex = prevCart.findIndex(
        (item) => item.product.id === product.id && (item.variantId || 'default') === vId
      );

      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex].quantity += qty;
        return updated;
      } else {
        return [
          ...prevCart,
          {
            product,
            variantId: variant?.id,
            variantName: vName,
            quantity: qty,
            price: itemPrice
          }
        ];
      }
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string, variantId?: string) => {
    setCart((prevCart) =>
      prevCart.filter(
        (item) => !(item.product.id === productId && (item.variantId || undefined) === (variantId || undefined))
      )
    );
  };

  const updateQuantity = (productId: string, variantId: string | undefined, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.product.id === productId && (item.variantId || undefined) === (variantId || undefined)) {
          return { ...item, quantity: qty };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const surchargeAmount = cart.length > 0 && packagingSurcharge ? 8.00 : 0.00;
  const sstAmount = subtotal * 0.06; // 6% SST
  const totalAmount = subtotal + surchargeAmount + sstAmount;
  const freeDeliveryThreshold = 150.00;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  const totalItemsCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        packagingSurcharge,
        setPackagingSurcharge,
        postcode,
        setPostcode,
        isServiceable,
        setIsServiceable,
        subtotal,
        surchargeAmount,
        sstAmount,
        totalAmount,
        freeDeliveryThreshold,
        remainingForFreeDelivery,
        totalItemsCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
