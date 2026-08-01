import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface CartLine {
  id: number;
  variant_id: number;
  quantity: number;
  total: number;
  subtotal: number;
  currency: string;
  product_title: string;
}

export interface CartState {
  lines: CartLine[];
  total: number;
  subtotal: number;
  tax: number;
}

interface AppState {
  token: string | null;
  user: User | null;
  cart: CartState | null;
  
  setToken: (token: string | null) => void;
  setUser: (user: User | null) => void;
  setCart: (cart: CartState | null) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      cart: null,
      
      setToken: (token) => set({ token }),
      setUser: (user) => set({ user }),
      setCart: (cart) => set({ cart }),
      logout: () => set({ token: null, user: null, cart: null }),
    }),
    {
      name: 'zon-bumijaya-storage',
    }
  )
);
