"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAppStore } from '@/store/cartStore';

export default function RegisterPage() {
  const router = useRouter();
  const setToken = useAppStore((state) => state.setToken);
  const setUser = useAppStore((state) => state.setUser);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:8000/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ name, email, password })
      });

      const data = await res.json();

      if (res.ok) {
        setToken(data.access_token);
        setUser(data.user);
        
        // Fetch/create cart immediately after register
        const cartRes = await fetch('http://localhost:8000/api/cart', {
          headers: {
            'Authorization': `Bearer ${data.access_token}`,
            'Accept': 'application/json'
          }
        });
        if (cartRes.ok) {
          useAppStore.getState().setCart(await cartRes.json());
        }

        router.push('/en/shop');
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (err) {
      setError('Network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center pt-24 px-gutter relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none"></div>
      
      <div className="w-full max-w-md relative z-10">
        <h1 className="font-display text-4xl text-white mb-2 text-center">B2B Portal</h1>
        <p className="font-body text-on-surface-variant text-sm mb-8 text-center uppercase tracking-widest">Create an account</p>
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 mb-6 font-body text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2">Company / Full Name</label>
            <input 
              type="text" 
              required 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-surface-dim border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors" 
            />
          </div>
          <div>
            <label className="block font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2">Email Address</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-surface-dim border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors" 
            />
          </div>
          <div>
            <label className="block font-body text-xs uppercase tracking-widest text-on-surface-variant mb-2">Password</label>
            <input 
              type="password" 
              required 
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-surface-dim border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors" 
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary text-on-primary font-bold uppercase tracking-widest py-4 hover:bg-gold-muted transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>
        
        <p className="font-body text-center text-sm text-on-surface-variant mt-8">
          Already have an account? <Link href="/en/login" className="text-primary hover:underline">Sign in here</Link>
        </p>
      </div>
    </div>
  );
}
