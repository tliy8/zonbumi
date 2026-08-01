"use client";

import Link from 'next/link';
import { useAppStore } from '@/store/cartStore';

interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  formattedPrice: string;
  imageUrl: string;
  variant_id: number;
}

interface ShopGridProps {
  products: Product[];
  labels: {
    details: string;
    inStock: string;
    wholesale: string;
  };
}

export default function ShopGrid({ products, labels }: ShopGridProps) {
  const cart = useAppStore((state) => state.cart);
  const cartCount = cart?.lines?.length || 0;

  const heroProduct = products[0];
  const col1Product = products[1];
  const col2Product = products[2];

  return (
    <div className="w-full max-w-[1600px] mx-auto bg-white min-h-screen flex flex-col font-sans">
      
      {/* Top Header Section */}
      <div className="flex flex-col md:flex-row w-full border-b border-black">
        
        {/* Left Side: RAW. and Nav */}
        <div className="flex-1 flex flex-col justify-between pt-4 md:pt-8">
          <Link href="/" className="text-[120px] md:text-[180px] font-black leading-[0.8] tracking-tighter text-black pl-4 md:pl-8 uppercase">
            RAW.
          </Link>
          <div className="flex flex-wrap gap-4 md:gap-8 pl-4 md:pl-8 pb-4 pt-8 text-lg md:text-2xl font-bold uppercase tracking-tight text-black">
            <span className="cursor-pointer hover:underline">Timber</span>
            <span className="cursor-pointer hover:underline">Pallets</span>
            <span className="cursor-pointer hover:underline">Process</span>
            <span className="cursor-pointer hover:underline">Art</span>
            <Link href="/en/cart" className="cursor-pointer hover:underline">Cart ({cartCount})</Link>
          </div>
        </div>

        {/* Right Side: Sidebar Filters */}
        <div className="w-full md:w-64 border-t md:border-t-0 md:border-l border-black p-4 md:p-8 flex flex-col gap-8 text-black text-sm md:text-base font-bold tracking-tight">
          <div className="flex flex-col">
            <span className="mb-2">MATERIALS</span>
            <span className="font-normal cursor-pointer hover:underline">OAK</span>
            <span className="font-normal cursor-pointer hover:underline">PINE</span>
            <span className="font-normal cursor-pointer hover:underline">ASH</span>
            <span className="font-normal cursor-pointer hover:underline">ELM</span>
          </div>
          <div className="flex flex-col">
            <span className="mb-2">TYPE</span>
            <span className="font-normal cursor-pointer hover:underline">LOGS</span>
            <span className="font-normal cursor-pointer hover:underline">PLANKS</span>
            <span className="font-normal cursor-pointer hover:underline">PALLETS</span>
          </div>
          <div className="flex flex-col">
            <span className="mb-2">GRADE</span>
            <span className="font-normal cursor-pointer hover:underline">RAW</span>
            <span className="font-normal cursor-pointer hover:underline">DISTRESSED</span>
          </div>
        </div>
      </div>

      {/* Hero Product Section */}
      {heroProduct && (
        <div className="w-full flex flex-col border-b border-black">
          {/* Hero Image */}
          <Link href={`/en/shop/${heroProduct.sku}`} className="w-full h-[40vh] md:h-[60vh] relative overflow-hidden group border-b border-black block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={heroProduct.imageUrl} 
              alt={heroProduct.name} 
              className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105"
            />
          </Link>
          
          {/* Hero Text */}
          <div className="p-4 md:p-8 w-full">
            <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
              <Link href={`/en/shop/${heroProduct.sku}`} className="text-4xl md:text-7xl font-black uppercase tracking-tighter text-black leading-none hover:underline">
                {heroProduct.name} <span className="ml-4 md:ml-8">SHOP</span>
              </Link>
            </div>
            <span className="text-xl md:text-2xl font-bold uppercase tracking-tight text-black mt-2 md:mt-4 block">
              {heroProduct.sku.replace('-', ' ')}
            </span>
          </div>
        </div>
      )}

      {/* Grid Products Section */}
      <div className="flex flex-col md:flex-row w-full flex-grow">
        
        {/* Column 1 */}
        {col1Product && (
          <div className="flex-1 border-b md:border-b-0 md:border-r border-black flex flex-col">
            <div className="p-4 md:p-8 border-b border-black">
              <Link href={`/en/shop/${col1Product.sku}`} className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-black hover:underline">
                {col1Product.name}
              </Link>
            </div>
            <Link href={`/en/shop/${col1Product.sku}`} className="w-full flex-grow relative min-h-[300px] md:min-h-[500px] group overflow-hidden block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={col1Product.imageUrl} 
                alt={col1Product.name} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105"
              />
            </Link>
          </div>
        )}

        {/* Column 2 */}
        {col2Product && (
          <div className="flex-1 flex flex-col">
            <div className="p-4 md:p-8 border-b border-black">
              <Link href={`/en/shop/${col2Product.sku}`} className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-black hover:underline">
                {col2Product.name}
              </Link>
            </div>
            <Link href={`/en/shop/${col2Product.sku}`} className="w-full flex-grow relative min-h-[300px] md:min-h-[500px] group overflow-hidden block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={col2Product.imageUrl} 
                alt={col2Product.name} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105"
              />
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
