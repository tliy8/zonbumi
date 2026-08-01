"use client";

import { useState } from 'react';
import { useAppStore } from '@/store/cartStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CheckoutPage() {
  const cart = useAppStore((state) => state.cart);
  const token = useAppStore((state) => state.token);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleCheckout = async () => {
    if (!token) return;
    setLoading(true);

    try {
      const res = await fetch('http://localhost:8000/api/checkout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });

      if (res.ok) {
        setSuccess(true);
        useAppStore.getState().setCart(null); // Clear cart on frontend
      } else {
        alert("Checkout failed. Check inventory or server logs.");
      }
    } catch (e) {
      alert("Network error.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center px-gutter">
        <h1 className="font-display text-5xl text-primary mb-6">Order Confirmed</h1>
        <p className="font-body text-on-surface-variant text-lg mb-8 max-w-md mx-auto">
          Thank you for your purchase. Your inventory has been updated in Lunar and your order is processing.
        </p>
        <Link href="/en/shop" className="border border-primary text-primary px-8 py-3 font-bold hover:bg-primary hover:text-on-primary transition-colors">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-24 px-gutter pb-24">
      <div className="max-w-2xl mx-auto">
        <h1 className="font-display text-4xl text-white mb-12 text-center">Checkout (Mock Payment)</h1>

        <div className="bg-surface-dim border border-white/10 p-8 mb-8">
          <h2 className="font-display text-2xl text-white mb-6">Payment Details</h2>
          <p className="font-body text-on-surface-variant mb-6">
            This is a mock checkout flow. Clicking the button below will immediately create an order in the Lunar backend and deduct the actual inventory.
          </p>
          
          <div className="flex justify-between text-lg text-white font-bold py-4 border-t border-white/10 mb-8">
            <span>Total to Pay:</span>
            <span className="text-primary">${cart?.total || 0}</span>
          </div>

          <button 
            onClick={handleCheckout}
            disabled={loading || !cart?.lines?.length}
            className="w-full bg-primary text-on-primary font-bold uppercase tracking-widest py-5 hover:bg-gold-muted transition-colors disabled:opacity-50"
          >
            {loading ? 'Processing Order...' : 'Confirm Order & Pay'}
          </button>
        </div>
      </div>
    </div>
  );
}
