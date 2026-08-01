"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ChevronRight,
  Truck,
  ShieldCheck,
  Snowflake,
  ArrowLeft
} from 'lucide-react';

export default function FullCartPage() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    packagingSurcharge,
    setPackagingSurcharge,
    subtotal,
    surchargeAmount,
    sstAmount,
    totalAmount,
    freeDeliveryThreshold,
    remainingForFreeDelivery,
    totalItemsCount
  } = useCart();

  const freeDeliveryProgress = Math.min(100, (subtotal / freeDeliveryThreshold) * 100);

  return (
    <div className="min-h-screen bg-[#0b0e14] text-gray-100 pb-24">
      
      {/* Header Banner */}
      <div className="bg-[#0f131c] border-b border-gray-800 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <Link href="/shop" className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 hover:underline mb-2">
              <ArrowLeft size={14} />
              <span>Continue Shopping</span>
            </Link>
            <h1 className="font-display font-extrabold text-3xl text-white">Your Shopping Cart</h1>
            <p className="text-xs text-gray-400 mt-1">{totalItemsCount} items selected for cold-chain shipping</p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        
        {cart.length === 0 ? (
          <div className="py-20 text-center bg-[#131722] border border-gray-800 rounded-3xl p-8 max-w-lg mx-auto">
            <ShoppingBag size={48} className="mx-auto text-gray-600 mb-4" />
            <h2 className="font-display font-bold text-xl text-white">Your Cart is Empty</h2>
            <p className="text-xs text-gray-400 mt-1">Explore our frozen meats, seafood, dim sum & ready-to-heat bentos.</p>
            <Link
              href="/shop"
              className="mt-6 inline-block px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-bold text-xs uppercase tracking-wider rounded-xl hover:from-cyan-400 hover:to-blue-500 transition-all shadow-md shadow-cyan-500/20"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Cart Items List */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* MOV Progress Bar */}
              <div className="p-6 bg-[#131722] border border-gray-800 rounded-2xl space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="flex items-center gap-2 text-gray-200">
                    <Truck size={16} className="text-cyan-400" />
                    {remainingForFreeDelivery === 0 ? (
                      <strong className="text-emerald-400 font-semibold">Free Cold-Chain Delivery Unlocked!</strong>
                    ) : (
                      <span>
                        Add <strong className="text-cyan-400">RM {remainingForFreeDelivery.toFixed(2)}</strong> more for Free Cold-Chain Delivery
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-gray-400">{Math.round(freeDeliveryProgress)}%</span>
                </div>
                <div className="w-full bg-gray-900 h-2.5 rounded-full overflow-hidden border border-gray-800">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      remainingForFreeDelivery === 0 ? 'bg-emerald-400' : 'bg-gradient-to-r from-cyan-500 to-amber-400'
                    }`}
                    style={{ width: `${freeDeliveryProgress}%` }}
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="bg-[#131722] border border-gray-800 rounded-2xl divide-y divide-gray-800/80 overflow-hidden">
                {cart.map((item, idx) => (
                  <div key={`${item.product.id}-${item.variantId || idx}`} className="p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                    
                    <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-gray-900 shrink-0 border border-gray-800">
                      <Image
                        src={item.product.img}
                        alt={item.product.title}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <span className="absolute top-1 left-1 bg-black/80 backdrop-blur-xs text-[9px] text-cyan-300 px-1.5 py-0.5 rounded font-bold">
                        {item.product.tempCode}
                      </span>
                    </div>

                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-start gap-4">
                        <Link href={`/shop/${item.product.slug}`} className="font-display font-bold text-base text-white hover:text-cyan-300 transition-colors">
                          {item.product.title}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.product.id, item.variantId)}
                          className="text-gray-500 hover:text-rose-400 transition-colors p-1"
                          title="Remove item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="text-xs text-gray-400 font-mono">
                        {item.variantName && <span>Size: {item.variantName} • </span>}
                        <span>SKU: {item.product.sku}</span>
                      </div>

                      <div className="pt-2 flex flex-wrap justify-between items-center gap-4">
                        <div className="flex items-center gap-2 border border-gray-700 bg-gray-900 rounded-xl p-1">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.variantId, item.quantity - 1)}
                            className="p-1 text-gray-400 hover:text-white transition-colors"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-xs font-mono font-bold px-3">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.variantId, item.quantity + 1)}
                            className="p-1 text-gray-400 hover:text-white transition-colors"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] text-gray-400 block">Line Total</span>
                          <span className="font-mono font-bold text-base text-amber-400">
                            RM {(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-4 space-y-6">
              
              <div className="bg-[#131722] border border-gray-800 rounded-2xl p-6 space-y-6">
                <h3 className="font-display font-bold text-lg text-white pb-4 border-b border-gray-800">
                  Order Summary
                </h3>

                {/* Surcharge Option Toggle */}
                <label className="flex items-start gap-3 p-3.5 bg-cyan-950/30 border border-cyan-500/20 rounded-xl cursor-pointer hover:border-cyan-500/40 transition-colors">
                  <input
                    type="checkbox"
                    checked={packagingSurcharge}
                    onChange={(e) => setPackagingSurcharge(e.target.checked)}
                    className="mt-0.5 rounded border-gray-700 text-cyan-500 focus:ring-cyan-400 accent-cyan-500"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-cyan-200 block">Insulated Box + Dry Ice (+RM 8.00)</span>
                    <span className="text-[11px] text-gray-400 block mt-0.5">
                      Guarantees -18°C deep frozen state during courier transit up to 36 hours.
                    </span>
                  </div>
                </label>

                {/* Price Breakdown */}
                <div className="space-y-2.5 text-xs text-gray-300">
                  <div className="flex justify-between">
                    <span>Subtotal ({totalItemsCount} items)</span>
                    <span className="font-mono text-white">RM {subtotal.toFixed(2)}</span>
                  </div>
                  {packagingSurcharge && (
                    <div className="flex justify-between">
                      <span>Insulated Packaging Surcharge</span>
                      <span className="font-mono text-white">RM {surchargeAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Est. SST (6%)</span>
                    <span className="font-mono text-white">RM {sstAmount.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-sm font-bold text-white pt-4 border-t border-gray-800">
                    <span>Grand Total</span>
                    <span className="font-mono text-amber-400 text-lg">RM {totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="w-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-black font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 text-sm uppercase tracking-wider transition-all"
                >
                  <span>Proceed to Checkout</span>
                  <ChevronRight size={18} />
                </Link>
              </div>

              {/* Guarantees */}
              <div className="p-4 bg-[#131722]/50 border border-gray-800 rounded-2xl text-xs space-y-2 text-gray-400">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                  <ShieldCheck size={16} />
                  <span>Defrost Damage Protection Included</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Full refund or replacement credit if any items arrive defrosted.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
