"use client";

import React, { useState } from 'react';
import { submitClaim } from '@/lib/api/lunar';
import Link from 'next/link';
import {
  ShieldAlert,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Snowflake,
  FileText
} from 'lucide-react';

export default function DefrostClaimsPage() {
  const [orderId, setOrderId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [itemSku, setItemSku] = useState('');
  const [conditionNotes, setConditionNotes] = useState('');
  const [fileSelected, setFileSelected] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [claimResult, setClaimResult] = useState<{ success: boolean; claimId: string; message: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileSelected(e.target.files[0].name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId || !customerName || !email || !itemSku || !conditionNotes) return;

    setSubmitting(true);
    setClaimResult(null);

    const payload = {
      orderId,
      customerName,
      email,
      itemSku,
      conditionNotes
    };

    const res = await submitClaim(payload);
    setSubmitting(false);

    if (res && res.success) {
      setClaimResult({
        success: true,
        claimId: res.claimId,
        message: res.message
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0e14] text-gray-100 pb-24">
      
      {/* Banner */}
      <div className="bg-[#0f131c] border-b border-gray-800 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 hover:underline mb-2">
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
              <ShieldAlert size={24} />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-3xl text-white">Defrost Damage Claims Portal</h1>
              <p className="text-xs text-gray-400 mt-1">Submit photo proof for items received defrosted or damaged during transit</p>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        
        {claimResult ? (
          <div className="bg-[#131722] border border-emerald-500/30 rounded-3xl p-8 text-center space-y-4 shadow-xl">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
              <CheckCircle2 size={36} />
            </div>

            <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-widest">
              Claim Registered
            </span>
            <h2 className="font-display font-bold text-2xl text-white">
              Claim Ref: {claimResult.claimId}
            </h2>
            <p className="text-xs text-gray-300 max-w-md mx-auto leading-relaxed">
              {claimResult.message}
            </p>

            <button
              onClick={() => {
                setClaimResult(null);
                setOrderId('');
                setConditionNotes('');
                setFileSelected(null);
              }}
              className="mt-6 px-6 py-2.5 bg-cyan-500 text-black font-bold text-xs uppercase rounded-xl hover:bg-cyan-400 transition-colors"
            >
              Submit Another Claim
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-[#131722] border border-gray-800 rounded-3xl p-8 space-y-6">
            
            <div className="p-4 bg-amber-950/30 border border-amber-500/20 rounded-2xl text-xs text-amber-200 flex items-start gap-3">
              <AlertTriangle size={20} className="shrink-0 text-amber-400 mt-0.5" />
              <div>
                <strong className="font-semibold block">Defrost Guarantee Policy:</strong>
                <span>Claims must be submitted within 24 hours of delivery with clear photo evidence showing item condition.</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="block text-gray-300 font-semibold">Order ID *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ZB-20260731-8942"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  className="w-full bg-[#0b0e14] border border-gray-800 focus:border-cyan-400 text-white p-3 rounded-xl outline-none font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-gray-300 font-semibold">Item SKU or Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ZBF-MEAT-001 Ribeye Steak"
                  value={itemSku}
                  onChange={(e) => setItemSku(e.target.value)}
                  className="w-full bg-[#0b0e14] border border-gray-800 focus:border-cyan-400 text-white p-3 rounded-xl outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-gray-300 font-semibold">Customer Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ahmad Razali"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-[#0b0e14] border border-gray-800 focus:border-cyan-400 text-white p-3 rounded-xl outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-gray-300 font-semibold">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. ahmad@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0b0e14] border border-gray-800 focus:border-cyan-400 text-white p-3 rounded-xl outline-none"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-gray-300 font-semibold">Delivery Condition & Defrost Notes *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Please describe the condition upon delivery (e.g. ice melted, packaging warm, broken dry ice box)..."
                  value={conditionNotes}
                  onChange={(e) => setConditionNotes(e.target.value)}
                  className="w-full bg-[#0b0e14] border border-gray-800 focus:border-cyan-400 text-white p-3 rounded-xl outline-none resize-none"
                />
              </div>

              {/* Photo Proof File Selector */}
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-gray-300 font-semibold">Attach Photo Proof *</label>
                <div className="relative border-2 border-dashed border-gray-800 hover:border-cyan-500/50 bg-[#0b0e14] p-6 rounded-2xl text-center cursor-pointer transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Upload size={24} className="text-cyan-400" />
                    {fileSelected ? (
                      <span className="font-mono text-emerald-400 font-bold">{fileSelected}</span>
                    ) : (
                      <>
                        <span className="text-gray-300 font-medium">Click to select photo proof file</span>
                        <span className="text-gray-500 text-[11px]">PNG, JPG or WEBP up to 10MB</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-black font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 text-sm uppercase tracking-wider transition-all disabled:opacity-50"
            >
              <ShieldAlert size={18} />
              <span>{submitting ? 'Submitting Claim...' : 'Submit Defrost Claim'}</span>
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
