"use client";

import React, { useState } from 'react';
import { checkPostcode, PostcodeCheckResult } from '@/lib/api/lunar';
import { useCart } from '@/context/CartContext';
import { MapPin, CheckCircle, AlertTriangle, X, ShieldCheck } from 'lucide-react';

interface PostcodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PostcodeModal: React.FC<PostcodeModalProps> = ({ isOpen, onClose }) => {
  const { postcode, setPostcode, setIsServiceable } = useCart();
  const [inputCode, setInputCode] = useState(postcode);
  const [result, setResult] = useState<PostcodeCheckResult | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode || inputCode.length !== 5) return;
    setLoading(true);
    setResult(null);

    const res = await checkPostcode(inputCode);
    setResult(res);
    setLoading(false);

    if (res.serviceable) {
      setPostcode(inputCode);
      setIsServiceable(true);
    } else {
      setIsServiceable(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-md bg-[#131722] border border-cyan-500/30 rounded-2xl p-6 shadow-[0_0_50px_rgba(6,182,212,0.15)] text-white">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
            <MapPin size={24} />
          </div>
          <div>
            <h3 className="font-display font-bold text-xl text-white">Check Delivery Coverage</h3>
            <p className="font-body text-xs text-gray-400">Enter your 5-digit Malaysian postcode</p>
          </div>
        </div>

        <form onSubmit={handleCheck} className="space-y-4">
          <div className="relative">
            <input
              type="text"
              maxLength={5}
              placeholder="e.g. 50000 or 81800"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.replace(/\D/g, ''))}
              className="w-full bg-[#0b0e14] border border-gray-700 focus:border-cyan-400 text-white font-mono text-lg tracking-widest px-4 py-3 rounded-xl outline-none transition-all placeholder:text-gray-600 placeholder:font-sans placeholder:tracking-normal"
            />
            <button
              type="submit"
              disabled={loading || inputCode.length !== 5}
              className="absolute right-2 top-2 bottom-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-semibold px-5 rounded-lg text-sm transition-all shadow-md shadow-cyan-500/20"
            >
              {loading ? 'Checking...' : 'Check'}
            </button>
          </div>

          <div className="text-[11px] text-gray-400 flex items-center gap-2">
            <ShieldCheck size={14} className="text-cyan-400" />
            <span>Dedicated -18°C refrigerated fleet delivery across MY postcodes</span>
          </div>
        </form>

        {result && (
          <div
            className={`mt-6 p-4 rounded-xl border ${
              result.serviceable
                ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
            } animate-in slide-in-from-bottom-2 duration-300`}
          >
            <div className="flex items-start gap-3">
              {result.serviceable ? (
                <CheckCircle size={20} className="shrink-0 text-emerald-400 mt-0.5" />
              ) : (
                <AlertTriangle size={20} className="shrink-0 text-rose-400 mt-0.5" />
              )}
              <div>
                <h4 className="font-semibold text-sm mb-1">
                  {result.serviceable ? 'Serviceable Area!' : 'Out of Coverage Zone'}
                </h4>
                <p className="text-xs leading-relaxed text-gray-300">{result.message}</p>
                {result.serviceable && (
                  <div className="mt-2 text-[11px] font-mono text-emerald-400 bg-emerald-900/30 px-2 py-1 rounded inline-block">
                    Est. Delivery: {result.estimatedDelivery} | Free delivery over RM150
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
