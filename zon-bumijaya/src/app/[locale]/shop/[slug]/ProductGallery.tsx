"use client";

import { useState } from 'react';

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  // Default to the first image in the array if it exists
  const [activeImg, setActiveImg] = useState(images[0] || '');

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image */}
      <div className="aspect-[4/3] relative overflow-hidden bg-surface-variant border border-white/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src={activeImg} 
          alt={productName} 
          className="w-full h-full object-cover transition-opacity duration-300"
        />
      </div>
      
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-4">
          {images.map((img, idx) => {
            const isActive = activeImg === img;
            return (
              <div 
                key={idx} 
                onClick={() => setActiveImg(img)}
                className={`aspect-square bg-surface-variant border overflow-hidden cursor-pointer transition-opacity ${isActive ? 'border-primary opacity-100' : 'border-white/5 opacity-50 hover:opacity-100'}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt={`${productName} thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
