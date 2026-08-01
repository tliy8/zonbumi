"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  fetchLiveProducts,
  fetchLabels,
  LunarProduct,
  FilterLabel,
} from '@/lib/api/lunar';
import { useCart } from '@/context/CartContext';
import {
  Search,
  ShoppingBag,
  Snowflake,
  ShieldCheck,
  SlidersHorizontal,
  ArrowUpDown,
  AlertTriangle,
  RefreshCw,
  Tag,
} from 'lucide-react';

// ─── Error Banner ───────────────────────────────────────────────────────────────
function ErrorBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex items-start gap-3 bg-red-950/50 border border-red-500/40 rounded-xl p-4 text-xs text-red-300">
      <AlertTriangle size={16} className="text-red-400 mt-0.5 shrink-0" />
      <div className="flex-1">
        <p className="font-semibold text-red-200 mb-0.5">Connection Error</p>
        <p className="text-red-300/80 leading-relaxed">{message}</p>
      </div>
      <button
        onClick={onRetry}
        className="shrink-0 flex items-center gap-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-200 px-3 py-1.5 rounded-lg transition-colors font-semibold"
      >
        <RefreshCw size={12} />
        Retry
      </button>
    </div>
  );
}

// ─── Filter Skeleton ────────────────────────────────────────────────────────────
function FilterSkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-[#131722] border border-gray-800 rounded-2xl p-5 space-y-3 animate-pulse">
          <div className="h-4 w-1/2 bg-gray-800 rounded" />
          <div className="h-3 w-full bg-gray-800/60 rounded" />
          <div className="h-3 w-3/4 bg-gray-800/60 rounded" />
        </div>
      ))}
    </div>
  );
}

// ─── Icon for label handle ──────────────────────────────────────────────────────
function LabelIcon({ handle }: { handle: string }) {
  if (handle === 'storage_temp') return <Snowflake size={16} className="text-cyan-400" />;
  if (handle === 'certifications') return <ShieldCheck size={16} className="text-emerald-400" />;
  return <Tag size={16} className="text-gray-400" />;
}

export default function FrozenFoodShopPage() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams ? searchParams.get('category') || 'all' : 'all';

  const { addToCart } = useCart();

  // ── Data state ──────────────────────────────────────────────────────────────
  const [products, setProducts] = useState<LunarProduct[]>([]);
  const [labels, setLabels] = useState<FilterLabel[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingFilters, setLoadingFilters] = useState(true);
  const [productError, setProductError] = useState<string | null>(null);
  const [filterError, setFilterError] = useState<string | null>(null);

  // ── Filter state ─────────────────────────────────────────────────────────────
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  // Map: labelHandle → Set<valueHandle>
  const [labelSelections, setLabelSelections] = useState<Record<string, Set<string>>>({});
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('default');

  // ── Load products ─────────────────────────────────────────────────────────────
  const loadProducts = useCallback(async () => {
    setLoadingProducts(true);
    setProductError(null);
    try {
      const prods = await fetchLiveProducts();
      setProducts(prods);
    } catch (err: any) {
      setProductError(err.message || 'Failed to load products from backend.');
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  // ── Load labels ───────────────────────────────────────────────────────────────
  const loadLabels = useCallback(async () => {
    setLoadingFilters(true);
    setFilterError(null);
    try {
      const fetched = await fetchLabels();
      setLabels(fetched);
    } catch (err: any) {
      setFilterError(err.message || 'Failed to load filter labels from backend.');
      setLabels([]);
    } finally {
      setLoadingFilters(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
    loadLabels();
  }, [loadProducts, loadLabels]);

  // Sync category from URL query param
  useEffect(() => {
    if (searchParams) {
      const cat = searchParams.get('category');
      if (cat) setSelectedCategory(cat);
    }
  }, [searchParams]);

  // ── Toggle label value selection ─────────────────────────────────────────────
  const toggleLabelValue = useCallback((labelHandle: string, valueHandle: string) => {
    setLabelSelections((prev) => {
      const current = new Set(prev[labelHandle] || []);
      if (current.has(valueHandle)) {
        current.delete(valueHandle);
      } else {
        current.add(valueHandle);
      }
      return { ...prev, [labelHandle]: current };
    });
  }, []);

  // ── Derive category label from labels list ────────────────────────────────────
  const categoryLabel = useMemo(
    () => labels.find((l) => l.handle === 'category'),
    [labels]
  );
  const otherLabels = useMemo(
    () => labels.filter((l) => l.handle !== 'category'),
    [labels]
  );

  // ── Filtered products ─────────────────────────────────────────────────────────
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Category
        if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;

        // Dynamic label filters (union within a label = OR, different labels = AND)
        for (const [labelHandle, selectedValues] of Object.entries(labelSelections)) {
          if (selectedValues.size === 0) continue;

          // Map label handle → product field
          if (labelHandle === 'storage_temp') {
            if (!selectedValues.has(p.tempCode)) return false;
          } else if (labelHandle === 'certifications') {
            const hasCert =
              (selectedValues.has('halal') && p.halal) ||
              (selectedValues.has('mesti') && p.mesti);
            if (!hasCert) return false;
          }
          // For unknown label handles, skip filtering (future extensibility)
        }

        // Search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          if (
            !p.title.toLowerCase().includes(q) &&
            !p.sku.toLowerCase().includes(q) &&
            !p.desc.toLowerCase().includes(q)
          ) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [products, selectedCategory, labelSelections, searchQuery, sortBy]);

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    Object.values(labelSelections).some((s) => s.size > 0) ||
    searchQuery.trim().length > 0;

  const resetAllFilters = () => {
    setSelectedCategory('all');
    setLabelSelections({});
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-[#0b0e14] text-gray-100 pb-24">

      {/* Sub-Header Banner */}
      <div className="bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/40 via-[#0f131c] to-[#0f131c] border-b border-gray-800 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
              <Snowflake size={14} />
              <span>Direct Cold-Chain Catalog</span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
              Frozen Food Storefront
            </h1>
            <p className="text-xs text-gray-400 mt-1 max-w-xl">
              All items packaged in insulated boxes with dry ice. Select categories and filters to refine your search.
            </p>
          </div>

          {/* Search Input */}
          <div className="w-full md:w-80 relative">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search meats, dim sum, SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#131722] border border-gray-800 focus:border-cyan-500 text-white font-sans text-xs pl-10 pr-4 py-3 rounded-xl outline-none transition-all placeholder:text-gray-500"
            />
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* ─── Left Column: Filter Sidebar ─────────────────────────────── */}
          <div className="lg:col-span-3 space-y-6">

            {/* Filter error banner */}
            {filterError && (
              <ErrorBanner message={filterError} onRetry={loadLabels} />
            )}

            {/* Filter skeleton while loading */}
            {loadingFilters && !filterError && <FilterSkeleton />}

            {/* ── Category Filter Widget (sourced from labels) ─────────────── */}
            {!loadingFilters && !filterError && categoryLabel && (
              <div className="bg-[#131722] border border-gray-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-800">
                  <span className="font-display font-bold text-sm text-white flex items-center gap-2">
                    <SlidersHorizontal size={16} className="text-cyan-400" />
                    {categoryLabel.name}
                  </span>
                  {selectedCategory !== 'all' && (
                    <button
                      onClick={() => setSelectedCategory('all')}
                      className="text-[11px] text-cyan-400 hover:underline"
                    >
                      Reset
                    </button>
                  )}
                </div>

                <div className="space-y-1 text-xs">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`w-full text-left px-3 py-2 rounded-xl transition-all flex justify-between items-center ${
                      selectedCategory === 'all'
                        ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold'
                        : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                    }`}
                  >
                    <span>All Products</span>
                    <span className="font-mono text-[10px]">{products.length}</span>
                  </button>

                  {categoryLabel.values.map((val) => (
                    <button
                      key={val.id}
                      onClick={() => setSelectedCategory(val.handle)}
                      className={`w-full text-left px-3 py-2 rounded-xl transition-all flex justify-between items-center ${
                        selectedCategory === val.handle
                          ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold'
                          : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                      }`}
                    >
                      <span>{val.value}</span>
                      <span className="font-mono text-[10px]">
                        {products.filter((p) => p.category === val.handle).length}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Dynamic Label Filters (Storage Temp, Certifications, etc.) ── */}
            {!loadingFilters && !filterError &&
              otherLabels.map((label) => {
                const currentSelections = labelSelections[label.handle] || new Set<string>();
                return (
                  <div key={label.id} className="bg-[#131722] border border-gray-800 rounded-2xl p-5 space-y-4">
                    <h4 className="font-display font-bold text-sm text-white pb-3 border-b border-gray-800 flex items-center gap-2">
                      <LabelIcon handle={label.handle} />
                      {label.name}
                    </h4>

                    {label.handle === 'storage_temp' ? (
                      // Radio buttons for storage temp (mutually exclusive)
                      <div className="space-y-2 text-xs">
                        <label className="flex items-center gap-2 cursor-pointer text-gray-300 hover:text-white">
                          <input
                            type="radio"
                            name={`label-${label.handle}`}
                            checked={currentSelections.size === 0}
                            onChange={() =>
                              setLabelSelections((prev) => ({ ...prev, [label.handle]: new Set() }))
                            }
                            className="accent-cyan-400"
                          />
                          <span>All Temperatures</span>
                        </label>
                        {label.values.map((val) => (
                          <label key={val.id} className="flex items-center gap-2 cursor-pointer text-gray-300 hover:text-white">
                            <input
                              type="radio"
                              name={`label-${label.handle}`}
                              checked={currentSelections.has(val.handle)}
                              onChange={() =>
                                setLabelSelections((prev) => ({
                                  ...prev,
                                  [label.handle]: new Set([val.handle]),
                                }))
                              }
                              className="accent-cyan-400"
                            />
                            <span>{val.value}</span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      // Checkboxes for other labels (multi-select)
                      <div className="space-y-2 text-xs">
                        {label.values.map((val) => (
                          <label key={val.id} className="flex items-center gap-2.5 cursor-pointer text-gray-300 hover:text-white">
                            <input
                              type="checkbox"
                              checked={currentSelections.has(val.handle)}
                              onChange={() => toggleLabelValue(label.handle, val.handle)}
                              className="rounded border-gray-700 accent-emerald-500 focus:ring-emerald-400"
                            />
                            <span>{val.value}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>

          {/* ─── Right Column: Products Grid ──────────────────────────────── */}
          <div className="lg:col-span-9 space-y-6">

            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-[#131722] border border-gray-800 rounded-2xl gap-4">
              <div className="text-xs text-gray-400">
                Showing <strong className="text-white font-mono">{filteredProducts.length}</strong> items
                {selectedCategory !== 'all' && (
                  <span> in <strong className="text-cyan-400">{selectedCategory}</strong></span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {hasActiveFilters && (
                  <button
                    onClick={resetAllFilters}
                    className="text-[11px] text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-400/50 px-2.5 py-1 rounded-lg transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
                <div className="flex items-center gap-2 text-xs">
                  <ArrowUpDown size={14} className="text-gray-400" />
                  <span className="text-gray-400">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-[#0b0e14] border border-gray-800 text-white font-sans py-1.5 px-3 rounded-lg outline-none focus:border-cyan-400"
                  >
                    <option value="default">Popularity / Default</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Customer Rating</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Product error banner */}
            {productError && (
              <ErrorBanner message={productError} onRetry={loadProducts} />
            )}

            {/* Products Grid */}
            {loadingProducts ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-96 bg-gray-900 rounded-2xl animate-pulse border border-gray-800" />
                ))}
              </div>
            ) : !productError && filteredProducts.length === 0 ? (
              <div className="py-20 text-center bg-[#131722] border border-gray-800 rounded-2xl p-8">
                <Snowflake size={40} className="mx-auto text-gray-600 mb-4" />
                <h3 className="font-display font-bold text-lg text-white">No Products Found</h3>
                <p className="text-xs text-gray-400 max-w-sm mx-auto mt-1">
                  Try clearing your search query or adjusting your filters.
                </p>
                {hasActiveFilters && (
                  <button
                    onClick={resetAllFilters}
                    className="mt-6 px-4 py-2 bg-cyan-500 text-black text-xs font-bold uppercase rounded-lg hover:bg-cyan-400 transition-colors"
                  >
                    Reset All Filters
                  </button>
                )}
              </div>
            ) : !productError ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="group bg-[#131722] border border-gray-800 hover:border-cyan-500/50 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/5"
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
                          className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-cyan-500/20"
                        >
                          <ShoppingBag size={14} />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
