"use client";

import { useState } from 'react';
import { useAppStore } from '@/store/cartStore';
import { useRouter } from 'next/navigation';

interface Props {
  variantId: number;
  ctaText: string;
}

export default function AddToCartButton({ variantId, ctaText }: Props) {
  const [quantity, setQuantity] = useState(10);
  const [loading, setLoading] = useState(false);
  const token = useAppStore((state) => state.token);
  const router = useRouter();

  const handleAddToCart = async () => {
    if (!token) {
      alert("Please login to add items to your cart.");
      router.push('/en/login');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ variant_id: variantId, quantity })
      });

      if (res.ok) {
        // Refresh cart
        const cartRes = await fetch('http://localhost:8000/api/cart', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });
        if (cartRes.ok) {
          useAppStore.getState().setCart(await cartRes.json());
          alert("Added to cart!");
        }
      } else {
        const errorData = await res.json();
        alert(errorData.message || "Failed to add to cart");
      }
    } catch (e) {
      alert("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-auto flex gap-4">
      <div className="flex bg-surface-variant border border-white/20 rounded">
        <button 
          onClick={() => setQuantity(Math.max(1, quantity - 1))}
          className="px-4 py-3 text-white hover:text-primary transition-colors"
        >-</button>
        <input 
          type="number" 
          value={quantity} 
          onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
          className="w-16 bg-transparent text-center font-display text-xl text-white outline-none" 
        />
        <button 
          onClick={() => setQuantity(quantity + 1)}
          className="px-4 py-3 text-white hover:text-primary transition-colors"
        >+</button>
      </div>
      <button 
        onClick={handleAddToCart}
        disabled={loading}
        className="flex-1 bg-primary text-on-primary font-body uppercase tracking-widest px-8 py-4 rounded hover:bg-primary/90 transition-colors disabled:opacity-50"
      >
        {loading ? 'Adding...' : ctaText}
      </button>
    </div>
  );
}
