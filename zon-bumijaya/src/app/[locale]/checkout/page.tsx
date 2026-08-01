"use client";

import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { submitOrder } from '@/lib/api/lunar';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  MapPin,
  Calendar,
  Clock,
  CreditCard,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Truck,
  Snowflake,
  ShieldCheck
} from 'lucide-react';

import { useAuth } from '@/context/AuthContext';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, token, isAuthenticated, isLoading } = useAuth();
  const {
    cart,
    clearCart,
    subtotal,
    surchargeAmount,
    sstAmount,
    totalAmount,
    packagingSurcharge,
    postcode: defaultPostcode
  } = useCart();

  // Form State
  const [recipientName, setRecipientName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postcode, setPostcode] = useState(defaultPostcode || '50000');
  
  // Delivery Schedule
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDateStr = tomorrow.toISOString().slice(0, 10);

  const [deliveryDate, setDeliveryDate] = useState(defaultDateStr);
  const [timeSlot, setTimeSlot] = useState('10:00 AM - 1:00 PM');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Update recipientName when user finishes loading
  React.useEffect(() => {
    if (user?.name && !recipientName) {
      setRecipientName(user.name);
    }
  }, [user]);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!recipientName || !phone || !address || !postcode) {
      setErrorMsg('Please complete all recipient and delivery address fields.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    const payload = {
      recipientName,
      phone,
      address,
      postcode,
      deliveryDate,
      timeSlot,
      items: cart.map(item => ({
        id: item.product.id,
        title: item.product.title,
        sku: item.product.sku,
        variantName: item.variantName,
        quantity: item.quantity,
        qty: item.quantity,
        price: item.price
      })),
      packagingSurcharge,
      subtotal,
      total: totalAmount
    };

    const res = await submitOrder(payload, token || undefined);
    setSubmitting(false);

    if (res && res.success && res.orderId) {
      clearCart();
      router.push(`/orders/${res.orderId}/success`);
    } else {
      setErrorMsg(res?.message || 'Failed to submit order. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0b0e14] text-white flex flex-col items-center justify-center p-8">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm text-gray-400">Verifying customer account authentication...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0b0e14] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-md w-full bg-[#131722] border border-gray-800 p-8 rounded-3xl text-center space-y-6 relative z-10 backdrop-blur-xl shadow-2xl">
          <div className="w-16 h-16 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-2xl flex items-center justify-center mx-auto text-2xl">
            🔒
          </div>
          <div>
            <h2 className="font-display font-extrabold text-2xl text-white">Account Required to Order</h2>
            <p className="text-xs text-gray-400 mt-2 leading-relaxed">
              To place a cold-chain delivery order and receive real-time order tracking, please create an account or sign in with your email address.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <Link
              href="/auth?redirect=/checkout"
              className="block w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-cyan-500/25"
            >
              Sign In or Register Account →
            </Link>
            <Link
              href="/cart"
              className="block w-full py-3 bg-neutral-900 border border-neutral-800 text-gray-400 hover:text-white font-semibold text-xs rounded-xl transition-colors"
            >
              ← Return to Cart
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#0b0e14] text-white flex flex-col items-center justify-center p-8">
        <h2 className="font-display font-bold text-2xl mb-2">No Items in Cart</h2>
        <p className="text-xs text-gray-400 mb-6">Please add items to your cart before proceeding to checkout.</p>
        <Link href="/shop" className="px-6 py-3 bg-cyan-500 text-black font-bold text-xs uppercase rounded-xl">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0e14] text-gray-100 pb-24">
      
      {/* Header Banner */}
      <div className="bg-[#0f131c] border-b border-gray-800 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <Link href="/cart" className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 hover:underline mb-2">
              <ArrowLeft size={14} />
              <span>Back to Cart</span>
            </Link>
            <h1 className="font-display font-extrabold text-3xl text-white">Cold-Chain Checkout</h1>
            <p className="text-xs text-gray-400 mt-1">Reserve delivery date & time slot for your frozen order</p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Delivery Details & Date/Time Selector */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* 1. Recipient Details Form */}
            <div className="bg-[#131722] border border-gray-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-800">
                <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl">
                  <MapPin size={20} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-white">1. Recipient & Shipping Address</h3>
                  <p className="text-xs text-gray-400">Ensure recipient is available during reserved time slot</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <label className="block text-gray-300 font-semibold">Recipient Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ahmad Razali"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full bg-[#0b0e14] border border-gray-800 focus:border-cyan-400 text-white p-3 rounded-xl outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-gray-300 font-semibold">Mobile Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 012-3456789"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#0b0e14] border border-gray-800 focus:border-cyan-400 text-white p-3 rounded-xl outline-none font-mono"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-gray-300 font-semibold">Full Delivery Address *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="House / Unit No., Street Name, Taman / Condominium"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-[#0b0e14] border border-gray-800 focus:border-cyan-400 text-white p-3 rounded-xl outline-none resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-gray-300 font-semibold">5-Digit Postcode *</label>
                  <input
                    type="text"
                    maxLength={5}
                    required
                    placeholder="e.g. 50000"
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-[#0b0e14] border border-gray-800 focus:border-cyan-400 text-white p-3 rounded-xl outline-none font-mono text-sm tracking-wider"
                  />
                </div>
              </div>
            </div>

            {/* 2. Delivery Date & Time Slot Picker */}
            <div className="bg-[#131722] border border-gray-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-800">
                <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
                  <Calendar size={20} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-white">2. Delivery Date & Time Window</h3>
                  <p className="text-xs text-gray-400">Refrigerated truck fleet appointment slot</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <label className="block text-gray-300 font-semibold">Select Delivery Date *</label>
                  <input
                    type="date"
                    required
                    min={defaultDateStr}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full bg-[#0b0e14] border border-gray-800 focus:border-cyan-400 text-white p-3 rounded-xl outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-gray-300 font-semibold">Select Time Window *</label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full bg-[#0b0e14] border border-gray-800 focus:border-cyan-400 text-white p-3 rounded-xl outline-none"
                  >
                    <option value="10:00 AM - 1:00 PM">Morning Window (10:00 AM - 1:00 PM)</option>
                    <option value="2:00 PM - 5:00 PM">Afternoon Window (2:00 PM - 5:00 PM)</option>
                    <option value="6:00 PM - 8:00 PM">Evening Window (6:00 PM - 8:00 PM)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 3. Mock Payment Selection */}
            <div className="bg-[#131722] border border-gray-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-800">
                <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
                  <CreditCard size={20} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-white">3. Payment Option</h3>
                  <p className="text-xs text-gray-400">Offline Manual Bank Transfer / FPX Test Driver</p>
                </div>
              </div>

              <div className="p-4 bg-[#0b0e14] border border-emerald-500/30 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
                    <CheckCircle2 size={20} />
                  </div>
                  <div>
                    <strong className="text-white block">Manual Bank Transfer (Maybank)</strong>
                    <span className="text-gray-400 text-[11px]">Instructions & reference code will be generated upon submission.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Review & Submit */}
          <div className="lg:col-span-4 space-y-6">
            
            <div className="bg-[#131722] border border-gray-800 rounded-2xl p-6 space-y-6">
              <h3 className="font-display font-bold text-lg text-white pb-4 border-b border-gray-800">
                Order Review
              </h3>

              {/* Items summary */}
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <div className="line-clamp-1 pr-2">
                      <span className="text-white font-medium">{item.product.title}</span>
                      <span className="text-gray-400 block text-[11px]">Qty: {item.quantity} × RM {item.price.toFixed(2)}</span>
                    </div>
                    <span className="font-mono text-amber-400 font-bold shrink-0">
                      RM {(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Breakdown */}
              <div className="space-y-2 text-xs text-gray-300 pt-4 border-t border-gray-800 font-sans">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-white">RM {subtotal.toFixed(2)}</span>
                </div>
                {packagingSurcharge && (
                  <div className="flex justify-between">
                    <span>Insulated Box + Dry Ice</span>
                    <span className="font-mono text-white">RM {surchargeAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>SST (6%)</span>
                  <span className="font-mono text-white">RM {sstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-white pt-3 border-t border-gray-800">
                  <span>Grand Total</span>
                  <span className="font-mono text-amber-400 text-lg">RM {totalAmount.toFixed(2)}</span>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-950/80 border border-rose-500/40 text-rose-300 rounded-xl text-xs">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 text-sm uppercase tracking-wider transition-all disabled:opacity-50"
              >
                <Lock size={16} />
                <span>{submitting ? 'Creating Order...' : 'Place Cold-Chain Order'}</span>
              </button>
            </div>

            <div className="p-4 bg-[#131722]/50 border border-gray-800 rounded-2xl text-[11px] text-gray-400 space-y-1">
              <span className="font-bold text-cyan-400 block">Important Notice:</span>
              <p>Please ensure someone is available at the delivery location during your reserved time slot to transfer items into the freezer immediately.</p>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
