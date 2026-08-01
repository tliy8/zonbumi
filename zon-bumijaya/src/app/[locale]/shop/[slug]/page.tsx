"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { fetchProductBySlugOrId, LunarProduct } from '@/lib/api/lunar';
import { useCart } from '@/context/CartContext';
import {
  Snowflake,
  ShieldCheck,
  Check,
  ShoppingBag,
  Plus,
  Minus,
  ArrowLeft,
  Flame,
  Clock,
  ThermometerSnowflake,
  Info
} from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params ? (params.slug as string) : '';

  const { addToCart } = useCart();
  const [product, setProduct] = useState<LunarProduct | null>(null);
  const [loading, setLoading] = useState(true);

  // Variant & Quantity
  const [selectedVariant, setSelectedVariant] = useState<{ id: string; name: string; price: number } | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'thaw' | 'storage'>('desc');
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      if (!slug) return;
      setLoading(true);
      const data = await fetchProductBySlugOrId(slug);
      setProduct(data);
      if (data && data.variants && data.variants.length > 0) {
        setSelectedVariant(data.variants[0]);
      }
      setLoading(false);
    }
    loadProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0e14] text-white flex items-center justify-center p-8">
        <div className="flex items-center gap-3 font-mono text-cyan-400">
          <Snowflake className="animate-spin" size={24} />
          <span>Loading product details...</span>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#0b0e14] text-white flex flex-col items-center justify-center p-8">
        <h2 className="font-display font-bold text-2xl mb-4">Product Not Found</h2>
        <Link href="/shop" className="px-6 py-2 bg-cyan-500 text-black font-semibold rounded-xl text-xs uppercase">
          Back to Shop
        </Link>
      </div>
    );
  }

  const currentPrice = selectedVariant ? selectedVariant.price : product.price;

  const handleAddToCart = () => {
    addToCart(product, selectedVariant, quantity);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#0b0e14] text-gray-100 pb-24">
      
      {/* Breadcrumb Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <Link href="/shop" className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors">
          <ArrowLeft size={16} />
          <span>Back to Catalog</span>
        </Link>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Product Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-gray-800 bg-[#131722] shadow-2xl">
              <Image
                src={product.img}
                alt={product.title}
                fill
                className="object-cover"
                priority
                unoptimized
              />
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                <span className="bg-black/80 backdrop-blur-md text-cyan-300 border border-cyan-500/30 font-mono text-xs px-3 py-1 rounded-full font-bold">
                  {product.storageTemp}
                </span>
              </div>
              {product.halal && (
                <span className="absolute top-4 right-4 bg-emerald-950/90 backdrop-blur-md text-emerald-300 border border-emerald-500/30 text-xs font-bold px-3 py-1 rounded-full">
                  JAKIM HALAL
                </span>
              )}
            </div>

            {/* Cold-Chain Quality Callout Box */}
            <div className="p-4 bg-[#131722] border border-cyan-500/20 rounded-2xl flex items-center gap-3 text-xs">
              <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl shrink-0">
                <ThermometerSnowflake size={20} />
              </div>
              <div>
                <strong className="text-white font-semibold block">Dispatched in Insulated Dry Ice Box</strong>
                <span className="text-gray-400 text-[11px]">Guaranteed -18°C deep frozen hold throughout transit.</span>
              </div>
            </div>
          </div>

          {/* Right Column: Product Details & Purchase Form */}
          <div className="lg:col-span-6 space-y-6">
            
            <div>
              <div className="flex items-center gap-3 text-xs font-mono text-gray-400 mb-2">
                <span>SKU: {product.sku}</span>
                <span>•</span>
                <span className="text-cyan-400">{product.categoryName || product.category}</span>
                <span>•</span>
                <span className="text-emerald-400 font-semibold">In Stock ({product.stock} pcs)</span>
              </div>

              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white leading-tight">
                {product.title}
              </h1>

              {/* Price */}
              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-mono font-extrabold text-3xl text-amber-400">
                  RM {currentPrice.toFixed(2)}
                </span>
                <span className="text-xs text-gray-400">Malaysian Ringgit (SST 6% Included)</span>
              </div>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed border-t border-gray-800 pt-4">
              {product.desc}
            </p>

            {/* Variant Selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2 border-t border-gray-800 pt-4">
                <label className="block text-xs font-mono text-gray-300 uppercase tracking-widest font-semibold">
                  Select Pack Size / Weight:
                </label>
                <div className="flex flex-wrap gap-3">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v)}
                      className={`px-4 py-2.5 rounded-xl border text-xs font-medium transition-all ${
                        selectedVariant?.id === v.id
                          ? 'bg-cyan-500/10 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-500/10 font-bold'
                          : 'bg-[#131722] border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white'
                      }`}
                    >
                      {v.name} - <span className="font-mono font-bold text-amber-400">RM {v.price.toFixed(2)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector & Add to Cart */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 border-t border-gray-800 pt-6">
              
              {/* Quantity Modifier */}
              <div className="flex items-center justify-between border border-gray-700 bg-[#131722] rounded-xl p-2 sm:w-36">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <Minus size={16} />
                </button>
                <span className="font-mono font-bold text-sm text-white">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* Add to Cart CTA */}
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-black font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 text-sm uppercase tracking-wider transition-all"
              >
                <ShoppingBag size={18} />
                <span>Add {quantity} to Cart • RM {(currentPrice * quantity).toFixed(2)}</span>
              </button>
            </div>

            {addedToast && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs flex items-center gap-2 animate-in fade-in duration-200">
                <Check size={16} />
                <span>Item added to cart! Open drawer to view.</span>
              </div>
            )}

            {/* Product Details Tabs */}
            <div className="border-t border-gray-800 pt-6 space-y-4">
              
              {/* Tab Navigation */}
              <div className="flex border-b border-gray-800 text-xs font-mono">
                <button
                  onClick={() => setActiveTab('desc')}
                  className={`pb-3 px-4 transition-colors font-semibold ${
                    activeTab === 'desc'
                      ? 'border-b-2 border-cyan-400 text-cyan-300'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Ingredients & Details
                </button>
                <button
                  onClick={() => setActiveTab('thaw')}
                  className={`pb-3 px-4 transition-colors font-semibold ${
                    activeTab === 'thaw'
                      ? 'border-b-2 border-cyan-400 text-cyan-300'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Thawing & Preparation
                </button>
                <button
                  onClick={() => setActiveTab('storage')}
                  className={`pb-3 px-4 transition-colors font-semibold ${
                    activeTab === 'storage'
                      ? 'border-b-2 border-cyan-400 text-cyan-300'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Storage Guidelines
                </button>
              </div>

              {/* Tab Contents */}
              <div className="p-4 bg-[#131722] border border-gray-800/60 rounded-xl text-xs space-y-2">
                {activeTab === 'desc' && (
                  <div>
                    <h4 className="font-semibold text-white mb-1">Ingredients:</h4>
                    <p className="text-gray-300 leading-relaxed">
                      {product.ingredients || 'Standard natural frozen food ingredients.'}
                    </p>
                  </div>
                )}

                {activeTab === 'thaw' && (
                  <div>
                    <h4 className="font-semibold text-white mb-1 flex items-center gap-1.5 text-cyan-300">
                      <Flame size={14} />
                      Thawing & Cooking Instructions:
                    </h4>
                    <p className="text-gray-300 leading-relaxed">
                      {product.thawingInstructions || 'Thaw thoroughly in refrigerator before cooking or steaming directly from freezer.'}
                    </p>
                  </div>
                )}

                {activeTab === 'storage' && (
                  <div>
                    <h4 className="font-semibold text-white mb-1 flex items-center gap-1.5 text-blue-300">
                      <Snowflake size={14} />
                      Storage Temperature & Expiry:
                    </h4>
                    <p className="text-gray-300 leading-relaxed">
                      {product.storageGuidelines || 'Keep deep frozen at -18°C or below.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
