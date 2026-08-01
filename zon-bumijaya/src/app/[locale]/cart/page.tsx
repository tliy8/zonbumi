"use client";

import { useAppStore } from '@/store/cartStore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const cart = useAppStore((state) => state.cart);
  const user = useAppStore((state) => state.user);
  const router = useRouter();

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center">
        <h1 className="font-display text-4xl text-white mb-4">Please log in</h1>
        <p className="font-body text-on-surface-variant mb-8">You must be logged in to view your cart.</p>
        <Link href="/en/login" className="bg-primary text-on-primary font-bold px-8 py-3 rounded hover:bg-gold-muted transition-colors">
          Sign In
        </Link>
      </div>
    );
  }

  const lines = cart?.lines || [];

  return (
    <div className="min-h-screen bg-background pt-24 px-gutter pb-24">
      <div className="max-w-container-max mx-auto">
        <h1 className="font-display text-5xl text-white mb-12">Your Cart</h1>
        
        {lines.length === 0 ? (
          <div className="border border-white/10 p-12 text-center bg-surface-dim">
            <p className="font-body text-xl text-on-surface-variant mb-6">Your cart is currently empty.</p>
            <Link href="/en/shop" className="text-primary hover:underline">Continue Shopping</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-6">
              {lines.map((line) => (
                <div key={line.id} className="flex gap-6 border border-white/10 p-6 bg-surface-variant items-center">
                  <div className="flex-1">
                    <h3 className="font-display text-2xl text-white mb-2">{line.product_title}</h3>
                    <p className="font-body text-on-surface-variant">Qty: {line.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-2xl text-white">${line.subtotal}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="bg-surface-dim border border-white/10 p-8 h-fit sticky top-24">
              <h2 className="font-display text-2xl text-white mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-8 font-body text-sm text-on-surface-variant border-b border-white/10 pb-8">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-white">${cart?.subtotal || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span className="text-white">${cart?.tax || 0}</span>
                </div>
                <div className="flex justify-between text-lg text-white font-bold mt-4 pt-4 border-t border-white/10">
                  <span>Total</span>
                  <span className="text-primary">${cart?.total || 0}</span>
                </div>
              </div>

              <Link href="/en/checkout" className="block text-center w-full bg-primary text-on-primary font-bold uppercase tracking-widest py-4 hover:bg-gold-muted transition-colors">
                Proceed to Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
