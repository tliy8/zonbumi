"use client";

import Link from 'next/link';
import { useAppStore } from '@/store/cartStore';
import { useRouter } from 'next/navigation';

export default function ShopHeader() {
  const user = useAppStore((state) => state.user);
  const token = useAppStore((state) => state.token);
  const setToken = useAppStore((state) => state.setToken);
  const setUser = useAppStore((state) => state.setUser);
  const cart = useAppStore((state) => state.cart);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      if (token) {
        await fetch('http://localhost:8000/api/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });
      }
    } catch (e) {
      // Ignore network errors on logout
    } finally {
      setToken(null);
      setUser(null);
      useAppStore.getState().setCart(null);
      router.refresh();
    }
  };

  const cartCount = cart?.lines?.reduce((acc, line) => acc + line.quantity, 0) || 0;

  return (
    <header className="bg-surface-variant py-8 px-gutter border-b border-white/5">
      <div className="max-w-container-max mx-auto flex justify-between items-center">
        <Link href="/" className="font-display text-primary text-headline-md tracking-tighter hover:text-white transition-colors">
          Zon Bumijaya
        </Link>
        
        <div className="flex items-center gap-6">
          {user ? (
            <div className="flex items-center gap-4">
              <span className="font-body text-xs text-on-surface-variant uppercase tracking-widest hidden md:inline">
                Welcome, {user.name}
              </span>
              <Link href="/en/cart" className="font-body text-xs uppercase tracking-widest text-primary hover:text-white transition-colors">
                Cart ({cartCount})
              </Link>
              <button 
                onClick={handleLogout}
                className="font-body text-xs uppercase tracking-widest text-red-400 hover:text-red-300 transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link href="/en/login" className="font-body text-xs uppercase tracking-widest text-on-surface-variant hover:text-white transition-colors">
                Login
              </Link>
              <Link href="/en/register" className="font-body text-xs uppercase tracking-widest text-primary border border-primary/30 hover:bg-primary/10 px-4 py-2 rounded-full transition-colors">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
