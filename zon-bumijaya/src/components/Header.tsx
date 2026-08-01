"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { PostcodeModal } from './PostcodeModal';
import { CartDrawer } from './CartDrawer';
import { ThemeToggle } from './ThemeToggle';
import { useAuth } from '@/context/AuthContext';
import { ShoppingBag, MapPin, Snowflake, ShieldAlert, User, LogOut } from 'lucide-react';

export const Header: React.FC = () => {
  const { totalItemsCount, setIsCartOpen, postcode, isServiceable } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const [isPostcodeModalOpen, setIsPostcodeModalOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#0b0e14]/90 backdrop-blur-xl border-b border-gray-800/80 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
              <Snowflake size={22} className="text-black" />
            </div>
            <div>
              <span className="font-display font-black text-xl tracking-tight text-white group-hover:text-cyan-400 transition-colors">
                ZonBumi <span className="text-cyan-400 font-normal">Frozen Food</span>
              </span>
              <div className="flex items-center gap-2 text-[10px] font-mono text-gray-400 uppercase tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                Malaysia Cold-Chain
              </div>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs uppercase tracking-widest font-semibold text-gray-300">
            <Link href="/" className="hover:text-cyan-400 transition-colors">
              Home
            </Link>
            <Link href="/shop" className="hover:text-cyan-400 transition-colors">
              Products Catalog
            </Link>
            <Link href="/account/claims" className="hover:text-cyan-400 transition-colors flex items-center gap-1.5 text-amber-400/90 hover:text-amber-300">
              <ShieldAlert size={14} />
              Defrost Claims
            </Link>
          </nav>

          {/* Action Bar */}
          <div className="flex items-center gap-3">
            
            {/* User Account / Auth Button */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-xl text-xs">
                  <User size={13} className="text-cyan-400" />
                  <span className="text-gray-200 font-medium truncate max-w-[120px]">{user.name}</span>
                </div>
                <button
                  onClick={() => logout()}
                  title="Log Out"
                  className="p-2 text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-cyan-500/10 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all"
              >
                <User size={14} />
                <span>Login</span>
              </Link>
            )}

            {/* Postcode Quick Check Pill */}
            <button
              onClick={() => setIsPostcodeModalOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-gray-900 border border-gray-700 hover:border-cyan-500/50 rounded-full text-xs font-mono text-gray-200 transition-all shadow-xs"
            >
              <MapPin size={14} className={isServiceable ? "text-emerald-400" : "text-amber-400"} />
              <span className="hidden sm:inline">Postcode:</span>
              <span className="font-bold text-cyan-300">{postcode || 'Check'}</span>
            </button>

            {/* Cart Drawer Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 hover:border-cyan-400 rounded-xl text-cyan-300 transition-all flex items-center justify-center group"
            >
              <ShoppingBag size={20} className="group-hover:scale-110 transition-transform" />
              {totalItemsCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-400 to-amber-500 text-black font-mono font-bold text-[11px] w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-bounce">
                  {totalItemsCount}
                </span>
              )}
            </button>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Modals & Drawers */}
      <PostcodeModal
        isOpen={isPostcodeModalOpen}
        onClose={() => setIsPostcodeModalOpen(false)}
      />
      <CartDrawer />
    </>
  );
};
