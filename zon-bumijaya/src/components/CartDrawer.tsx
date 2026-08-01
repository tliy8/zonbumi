"use client";

import React from 'react';
import { useCart } from '@/context/CartContext';
import Link from 'next/link';
import Image from 'next/image';
import { X, ShoppingBag, Plus, Minus, Trash2, ShieldAlert, Truck, ChevronRight } from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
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
    totalItemsCount,
  } = useCart();

  if (!isCartOpen) return null;

  const freeDeliveryProgress = Math.min(100, (subtotal / freeDeliveryThreshold) * 100);

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0f131c] border-l border-gray-800 text-white flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
          
          {/* Header */}
          <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-[#131722]">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
                <ShoppingBag size={20} />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg">Cold-Chain Cart</h2>
                <p className="text-xs text-gray-400">{totalItemsCount} items selected</p>
              </div>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Free Delivery MOV Progress Bar */}
          <div className="px-6 py-4 bg-[#161c2b] border-b border-gray-800">
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="flex items-center gap-1.5 text-gray-300">
                <Truck size={14} className="text-cyan-400" />
                {remainingForFreeDelivery === 0 ? (
                  <strong className="text-emerald-400 font-semibold">Free Cold-Chain Delivery Unlocked!</strong>
                ) : (
                  <span>
                    Add <strong className="text-cyan-400">RM {remainingForFreeDelivery.toFixed(2)}</strong> more for Free Delivery
                  </span>
                )}
              </span>
              <span className="text-gray-400 font-mono">{Math.round(freeDeliveryProgress)}%</span>
            </div>
            <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  remainingForFreeDelivery === 0 ? 'bg-emerald-400' : 'bg-gradient-to-r from-cyan-500 to-amber-400'
                }`}
                style={{ width: `${freeDeliveryProgress}%` }}
              />
            </div>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 divide-y divide-gray-800/60">
            {cart.length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center justify-center">
                <div className="p-4 bg-gray-800/40 rounded-full text-gray-500 mb-4">
                  <ShoppingBag size={40} />
                </div>
                <h3 className="font-display font-semibold text-lg text-gray-300">Your cart is empty</h3>
                <p className="text-xs text-gray-500 max-w-xs mt-1">Explore our frozen meats, seafood, and dim sum collection.</p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="mt-6 px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs uppercase tracking-wider rounded-lg transition-colors"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              cart.map((item, idx) => (
                <div key={`${item.product.id}-${item.variantId || idx}`} className="pt-4 first:pt-0 flex gap-4">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-900 shrink-0 border border-gray-800">
                    <Image
                      src={item.product.img}
                      alt={item.product.title}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    <span className="absolute top-1 left-1 bg-black/80 backdrop-blur-xs text-[9px] text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-500/30">
                      {item.product.tempCode}
                    </span>
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="font-display font-semibold text-sm text-gray-200 line-clamp-1">
                          {item.product.title}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.product.id, item.variantId)}
                          className="text-gray-500 hover:text-rose-400 transition-colors p-1"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      {item.variantName && (
                        <p className="text-xs text-gray-400 font-sans mt-0.5">{item.variantName}</p>
                      )}
                    </div>

                    <div className="flex justify-between items-center mt-3">
                      <div className="flex items-center gap-2 border border-gray-700 bg-gray-900 rounded-lg p-1">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.variantId, item.quantity - 1)}
                          className="p-1 text-gray-400 hover:text-white transition-colors"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-xs font-mono font-semibold px-2">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.variantId, item.quantity + 1)}
                          className="p-1 text-gray-400 hover:text-white transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <span className="font-mono font-bold text-sm text-amber-400">
                        RM {(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout Breakdown */}
          {cart.length > 0 && (
            <div className="p-6 bg-[#131722] border-t border-gray-800 space-y-4">
              
              {/* Insulated Packaging Surcharge Toggle */}
              <label className="flex items-start gap-3 p-3 bg-cyan-950/30 border border-cyan-500/20 rounded-xl cursor-pointer hover:border-cyan-500/40 transition-colors">
                <input
                  type="checkbox"
                  checked={packagingSurcharge}
                  onChange={(e) => setPackagingSurcharge(e.target.checked)}
                  className="mt-0.5 rounded border-gray-700 text-cyan-500 focus:ring-cyan-400 accent-cyan-500"
                />
                <div className="text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-cyan-200">Insulated Box + Dry Ice (+RM 8.00)</span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Recommended for long-distance transit. Guarantees -18°C up to 36 hours.
                  </p>
                </div>
              </label>

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-gray-400 pt-2 border-t border-gray-800 font-sans">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-gray-200">RM {subtotal.toFixed(2)}</span>
                </div>
                {packagingSurcharge && (
                  <div className="flex justify-between">
                    <span>Insulated Packaging</span>
                    <span className="font-mono text-gray-200">RM {surchargeAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Est. SST (6%)</span>
                  <span className="font-mono text-gray-200">RM {sstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-gray-800">
                  <span>Grand Total</span>
                  <span className="font-mono text-amber-400 text-base">RM {totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 text-sm uppercase tracking-wider transition-all"
              >
                <span>Proceed to Checkout</span>
                <ChevronRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
