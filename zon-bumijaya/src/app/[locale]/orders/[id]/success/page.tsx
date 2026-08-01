"use client";

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  CheckCircle2,
  Calendar,
  Clock,
  Building2,
  AlertTriangle,
  Snowflake,
  ShoppingBag,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

export default function OrderSuccessPage() {
  const params = useParams();
  const orderId = params ? (params.id as string) : 'ZB-20260731-1001';

  return (
    <div className="min-h-screen bg-[#0b0e14] text-gray-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-8">
        
        {/* Success Header Card */}
        <div className="bg-[#131722] border border-emerald-500/30 rounded-3xl p-8 text-center space-y-4 shadow-[0_0_50px_rgba(16,185,129,0.15)] relative overflow-hidden">
          <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
            <CheckCircle2 size={36} />
          </div>

          <div>
            <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-widest">
              Order Confirmed
            </span>
            <h1 className="font-display font-extrabold text-3xl text-white mt-1">
              Thank You For Your Order!
            </h1>
            <p className="text-xs text-gray-300 mt-2">
              Order Reference: <strong className="font-mono text-cyan-300 text-sm">{orderId}</strong>
            </p>
          </div>
        </div>

        {/* Storage Callout Notice */}
        <div className="p-6 bg-gradient-to-r from-cyan-950/50 to-blue-950/40 border border-cyan-500/40 rounded-2xl flex items-start gap-4">
          <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl shrink-0">
            <Snowflake size={28} />
          </div>
          <div className="text-xs">
            <h4 className="font-bold text-white text-sm mb-1">Cold-Chain Storage Notice:</h4>
            <p className="text-gray-300 leading-relaxed">
              Please ensure someone is present at your delivery address to receive the package and store items in the freezer (-18°C) immediately upon arrival.
            </p>
          </div>
        </div>

        {/* Bank Transfer Instructions Card */}
        <div className="bg-[#131722] border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-800">
            <Building2 size={20} className="text-amber-400" />
            <h3 className="font-display font-bold text-base text-white">Manual Bank Transfer Details</h3>
          </div>

          <p className="text-xs text-gray-400 leading-relaxed">
            Please transfer your total order amount to the bank account below and include your Order Reference ID in the transfer note.
          </p>

          <div className="p-4 bg-[#0b0e14] border border-gray-800 rounded-xl space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-gray-400">Bank Name:</span>
              <span className="text-white font-bold">Maybank Berhad</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Account Name:</span>
              <span className="text-white font-bold">Zon Bumijaya Enterprise</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Account Number:</span>
              <span className="text-amber-400 font-extrabold text-sm">5140-1234-8899</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-800">
              <span className="text-gray-400">Transfer Reference:</span>
              <span className="text-cyan-300 font-bold">{orderId}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <Link
            href="/shop"
            className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider transition-colors"
          >
            <ShoppingBag size={16} />
            <span>Continue Shopping</span>
          </Link>
          
          <Link
            href="/account/claims"
            className="flex-1 bg-[#131722] hover:bg-gray-800 border border-gray-800 text-gray-300 font-semibold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider transition-colors"
          >
            <ShieldAlert size={16} className="text-amber-400" />
            <span>Defrost Claims Portal</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
