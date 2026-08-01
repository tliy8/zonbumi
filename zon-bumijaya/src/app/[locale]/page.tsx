"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { fetchLiveProducts, fetchCategories, LunarProduct, CategoryItem, checkPostcode } from '@/lib/api/lunar';
import { useCart } from '@/context/CartContext';
import {
  Snowflake,
  ShieldCheck,
  Truck,
  Flame,
  CheckCircle2,
  ChevronRight,
  ShoppingBag,
  Star,
  MapPin,
  Sparkles,
  ArrowRight,
  ThermometerSnowflake,
  Clock,
  Award
} from 'lucide-react';

export default function FrozenFoodHomePage() {
  const { addToCart, setPostcode, setIsServiceable } = useCart();
  const [products, setProducts] = useState<LunarProduct[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Postcode bar state
  const [heroPostcode, setHeroPostcode] = useState('');
  const [postcodeStatus, setPostcodeStatus] = useState<{ checked: boolean; serviceable: boolean; message: string } | null>(null);
  const [checkingPostcode, setCheckingPostcode] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const [prods, cats] = await Promise.all([
        fetchLiveProducts(),
        fetchCategories()
      ]);
      setProducts(prods);
      setCategories(cats);
      setLoading(false);
    }
    loadData();
  }, []);

  const handleHeroPostcodeCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroPostcode || heroPostcode.length !== 5) return;
    setCheckingPostcode(true);
    setPostcodeStatus(null);

    const res = await checkPostcode(heroPostcode);
    setCheckingPostcode(false);
    setPostcodeStatus({
      checked: true,
      serviceable: res.serviceable,
      message: res.message
    });

    if (res.serviceable) {
      setPostcode(heroPostcode);
      setIsServiceable(true);
    } else {
      setIsServiceable(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0e14] text-gray-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      
      {/* 1. Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-8 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/40 via-[#0b0e14] to-[#0b0e14]">
        
        {/* Decorative Background Elements */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Hero Text */}
          <div className="lg:col-span-7 space-y-6 text-left">
            
            {/* Cold-Chain Trust Badges Strip */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-mono tracking-wide shadow-inner">
              <Snowflake size={14} className="animate-spin text-cyan-400" />
              <span>Malaysia's Premier Cold-Chain Delivery</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-emerald-400 font-semibold">-18°C Guaranteed</span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.1] text-white">
              Deep Frozen Freshness, <br />
              <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300 bg-clip-text text-transparent">
                Delivered To Your Door.
              </span>
            </h1>

            <p className="text-gray-300 text-base sm:text-lg max-w-xl leading-relaxed">
              Order premium grain-fed meats, artisanal handmade dim sum, wild Norwegian seafood & ready-to-heat bentos. Packed in insulated dry-ice boxes for guaranteed frozen delivery across Malaysia.
            </p>

            {/* Postcode Quick-Check Bar */}
            <div className="pt-2">
              <form onSubmit={handleHeroPostcodeCheck} className="max-w-md bg-[#131722] p-2 rounded-2xl border border-gray-800 focus-within:border-cyan-500/50 transition-all shadow-xl">
                <div className="flex items-center gap-2">
                  <MapPin size={20} className="text-cyan-400 ml-3 shrink-0" />
                  <input
                    type="text"
                    maxLength={5}
                    placeholder="Enter 5-digit postcode (e.g. 50000)"
                    value={heroPostcode}
                    onChange={(e) => setHeroPostcode(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-transparent text-sm font-mono text-white placeholder:text-gray-500 outline-none px-2"
                  />
                  <button
                    type="submit"
                    disabled={checkingPostcode || heroPostcode.length !== 5}
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-50 shrink-0 flex items-center gap-1 shadow-md shadow-cyan-500/20"
                  >
                    {checkingPostcode ? 'Checking...' : 'Check Coverage'}
                  </button>
                </div>
              </form>

              {postcodeStatus && (
                <div className={`mt-3 p-3 rounded-xl text-xs max-w-md border ${
                  postcodeStatus.serviceable 
                    ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
                }`}>
                  <div className="flex items-center gap-2 font-medium">
                    {postcodeStatus.serviceable ? <CheckCircle2 size={16} /> : <ShieldCheck size={16} />}
                    <span>{postcodeStatus.message}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Feature Pills */}
            <div className="flex flex-wrap gap-4 pt-4 text-xs font-semibold text-gray-300">
              <div className="flex items-center gap-2 bg-[#131722] px-3.5 py-2 rounded-xl border border-gray-800">
                <ShieldCheck size={16} className="text-emerald-400" />
                <span>JAKIM Halal & MeSTI Certified</span>
              </div>
              <div className="flex items-center gap-2 bg-[#131722] px-3.5 py-2 rounded-xl border border-gray-800">
                <Truck size={16} className="text-cyan-400" />
                <span>Refrigerated Fleet (1-2 Days)</span>
              </div>
              <div className="flex items-center gap-2 bg-[#131722] px-3.5 py-2 rounded-xl border border-gray-800">
                <Award size={16} className="text-amber-400" />
                <span>Defrost Guarantee</span>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4 pt-4">
              <Link
                href="/shop"
                className="bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-black font-bold px-8 py-4 rounded-xl text-sm uppercase tracking-wider shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all group"
              >
                <span>Browse Products</span>
                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Right Column: Hero Visual Product Cards */}
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-cyan-500/20 shadow-[0_0_50px_rgba(6,182,212,0.15)] bg-[#131722]">
              <Image
                src="https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=1000&q=80"
                alt="Premium Ribeye Steak"
                fill
                className="object-cover"
                priority
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent opacity-90" />

              {/* Floating Overlay Badge */}
              <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-md border border-cyan-500/30 px-3 py-1.5 rounded-full flex items-center gap-2">
                <Snowflake size={14} className="text-cyan-400" />
                <span className="font-mono text-xs text-cyan-300 font-bold">-18°C Deep Frozen</span>
              </div>

              {/* Bottom Hero Card Info */}
              <div className="absolute bottom-6 left-6 right-6 p-5 bg-[#131722]/90 backdrop-blur-md border border-gray-800 rounded-2xl">
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">Featured Best-Seller</span>
                <h3 className="font-display font-bold text-lg text-white mt-1">Premium Australian Beef Ribeye</h3>
                <div className="flex justify-between items-center mt-3">
                  <div>
                    <span className="text-xs text-gray-400 font-sans">Vacuum Pack (500g)</span>
                    <div className="font-mono font-extrabold text-amber-400 text-lg">RM 48.90</div>
                  </div>
                  <button
                    onClick={() => {
                      if (products[0]) addToCart(products[0]);
                    }}
                    className="bg-cyan-500 hover:bg-cyan-400 text-black font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/20 transition-all"
                  >
                    <ShoppingBag size={14} />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Cold-Chain Storage Temperature Banner */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-[#0f131c] border-y border-gray-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="p-6 bg-gradient-to-r from-blue-950/40 to-cyan-950/30 rounded-2xl border border-cyan-500/30 flex items-start gap-4">
            <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl shrink-0">
              <ThermometerSnowflake size={28} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-xs bg-cyan-400 text-black px-2 py-0.5 rounded">
                  -18°C DEEP FROZEN
                </span>
                <span className="text-xs text-gray-400">Meats, Seafood, Dim Sum</span>
              </div>
              <h4 className="font-display font-bold text-white text-base mt-2">Maximum Shelf Life & Flavor Retention</h4>
              <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                Flash-frozen at harvest to seal in cell structure and nutrients. Store immediately in freezer upon delivery.
              </p>
            </div>
          </div>

          <div className="p-6 bg-gradient-to-r from-emerald-950/40 to-teal-950/30 rounded-2xl border border-teal-500/30 flex items-start gap-4">
            <div className="p-3 bg-teal-500/20 text-teal-400 rounded-xl shrink-0">
              <Clock size={28} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-xs bg-teal-400 text-black px-2 py-0.5 rounded">
                  0-4°C CHILLED
                </span>
                <span className="text-xs text-gray-400">Fresh Bento Meals & Sauces</span>
              </div>
              <h4 className="font-display font-bold text-white text-base mt-2">Ready-to-Heat Convenience</h4>
              <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                Refrigerated fresh bentos ready for immediate microwave heating or short-term chiller storage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Categories Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="flex justify-between items-end mb-12">
          <div>
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">Explore Range</span>
            <h2 className="font-display font-extrabold text-3xl text-white mt-1">Product Categories</h2>
          </div>
          <Link href="/shop" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 uppercase tracking-wider">
            <span>View All</span>
            <ChevronRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-gray-800 hover:border-cyan-500/50 transition-all bg-[#131722] flex flex-col justify-end p-6"
            >
              <Image
                src={cat.img || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'}
                alt={cat.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-110"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/40 to-transparent" />
              
              <div className="relative z-10">
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                  {cat.itemCount} Items
                </span>
                <h3 className="font-display font-bold text-xl text-white mt-2 group-hover:text-cyan-300 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-gray-400 line-clamp-2 mt-1 leading-relaxed">
                  {cat.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Featured Best-Selling Frozen Products */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0f131c] border-t border-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between sm:items-end mb-12 gap-4">
            <div>
              <span className="text-xs font-mono text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles size={14} />
                Customer Favorites
              </span>
              <h2 className="font-display font-extrabold text-3xl text-white mt-1">Best-Selling Frozen Items</h2>
            </div>
            <Link href="/shop" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 uppercase tracking-wider">
              <span>View Full Catalog</span>
              <ChevronRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-96 bg-gray-900 rounded-2xl animate-pulse border border-gray-800" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.slice(0, 8).map((product) => (
                <div
                  key={product.id}
                  className="group bg-[#131722] border border-gray-800 hover:border-cyan-500/50 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300"
                >
                  <Link href={`/shop/${product.slug}`} className="block relative aspect-[4/3] bg-gray-900 overflow-hidden">
                    <Image
                      src={product.img}
                      alt={product.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      unoptimized
                    />
                    <div className="absolute top-3 left-3 flex flex-col gap-1">
                      <span className="bg-black/80 backdrop-blur-md text-cyan-300 border border-cyan-500/30 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                        {product.storageTemp}
                      </span>
                    </div>
                    {product.halal && (
                      <div className="absolute top-3 right-3 bg-emerald-950/80 backdrop-blur-md text-emerald-300 border border-emerald-500/30 text-[9px] font-bold px-2 py-0.5 rounded">
                        HALAL
                      </div>
                    )}
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono mb-1">
                        <span>{product.sku}</span>
                        <span>{product.packSize}</span>
                      </div>
                      
                      <Link href={`/shop/${product.slug}`}>
                        <h3 className="font-display font-bold text-base text-white hover:text-cyan-300 transition-colors line-clamp-1">
                          {product.title}
                        </h3>
                      </Link>
                      
                      <p className="text-xs text-gray-400 line-clamp-2 mt-1 leading-relaxed">
                        {product.desc}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-gray-800/80 flex justify-between items-center">
                      <div>
                        <span className="text-[10px] text-gray-400 uppercase">SST Included</span>
                        <div className="font-mono font-extrabold text-amber-400 text-lg">
                          RM {product.price.toFixed(2)}
                        </div>
                      </div>

                      <button
                        onClick={() => addToCart(product)}
                        className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold p-2.5 rounded-xl text-xs flex items-center justify-center transition-all shadow-md shadow-cyan-500/20"
                        title="Add to Cart"
                      >
                        <ShoppingBag size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Cold-Chain Logistics & Quality Assurance Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">Uncompromising Standards</span>
          <h2 className="font-display font-extrabold text-3xl text-white mt-1">Why Order From ZonBumi?</h2>
          <p className="text-gray-400 text-sm mt-2">
            We operate our own cold-room fulfillment center and dedicated refrigerated vehicle fleet to preserve zero temperature fluctuations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 bg-[#131722] border border-gray-800 rounded-3xl relative overflow-hidden">
            <div className="p-4 bg-cyan-500/10 text-cyan-400 rounded-2xl w-fit mb-6 border border-cyan-500/20">
              <Snowflake size={32} />
            </div>
            <h3 className="font-display font-bold text-xl text-white mb-2">Insulated Packaging</h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              Every shipment is packed in heavy-duty Styrofoam boxes loaded with dry ice blocks (+RM 8 surcharge option) guaranteeing -18°C temperature hold for up to 36 hours.
            </p>
          </div>

          <div className="p-8 bg-[#131722] border border-gray-800 rounded-3xl relative overflow-hidden">
            <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-2xl w-fit mb-6 border border-emerald-500/20">
              <ShieldCheck size={32} />
            </div>
            <h3 className="font-display font-bold text-xl text-white mb-2">JAKIM Halal & MeSTI</h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              All processing and packaging facilities adhere strictly to Malaysian JAKIM Halal regulations and Ministry of Health MeSTI food safety standard guidelines.
            </p>
          </div>

          <div className="p-8 bg-[#131722] border border-gray-800 rounded-3xl relative overflow-hidden">
            <div className="p-4 bg-amber-500/10 text-amber-400 rounded-2xl w-fit mb-6 border border-amber-500/20">
              <Award size={32} />
            </div>
            <h3 className="font-display font-bold text-xl text-white mb-2">Defrost Guarantee</h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              Received defrosted or damaged goods? Submit photo proof on our Customer Claims Portal within 24 hours for instant refund or replacement credit.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#080b10] border-t border-gray-800 py-16 px-4 sm:px-6 lg:px-8 mt-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 text-xs">
          <div className="space-y-4 col-span-1 md:col-span-2">
            <div className="flex items-center gap-2">
              <Snowflake size={20} className="text-cyan-400" />
              <span className="font-display font-bold text-lg text-white">ZonBumi Frozen Food</span>
            </div>
            <p className="text-gray-400 leading-relaxed max-w-sm">
              Malaysia's premier online cold-chain grocery platform. Delivering deep frozen meats, dim sum, seafood, and ready-to-heat bentos direct to consumer households.
            </p>
            <p className="text-gray-600 font-mono text-[11px]">
              © 2026 Zon Bumijaya Enterprise (SSM: 202003035274). All rights reserved.
            </p>
          </div>

          <div>
            <h4 className="font-mono text-cyan-400 uppercase tracking-widest font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-gray-400">
              <li><Link href="/shop" className="hover:text-white transition-colors">Products Catalog</Link></li>
              <li><Link href="/shop?category=frozen-meats" className="hover:text-white transition-colors">Frozen Meats</Link></li>
              <li><Link href="/shop?category=dim-sum-pau" className="hover:text-white transition-colors">Dim Sum & Pau</Link></li>
              <li><Link href="/shop?category=frozen-seafood" className="hover:text-white transition-colors">Frozen Seafood</Link></li>
              <li><Link href="/account/claims" className="hover:text-white transition-colors">Defrost Claims Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-cyan-400 uppercase tracking-widest font-bold mb-4">Cold-Chain Hub</h4>
            <ul className="space-y-2.5 text-gray-400 leading-relaxed">
              <li>No. 95A, Jalan Tanjong 1</li>
              <li>Taman Desa Cemerlang</li>
              <li>81800 Ulu Tiram, Johor, Malaysia</li>
              <li className="pt-2 font-mono text-amber-400">Hotline: +60 11-3651 7252</li>
              <li className="font-mono">Email: saleszonbumi@gmail.com</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
