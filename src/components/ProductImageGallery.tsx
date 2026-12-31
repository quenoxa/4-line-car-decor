"use client";

import { useState } from "react";
import Image from "next/image";
import { Layers } from "lucide-react";
import type { ProductMediaItem } from "@/lib/types";

interface ProductImageGalleryProps {
  productName: string;
  images: ProductMediaItem[];
}

export function ProductImageGallery({
  productName,
  images,
}: ProductImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = images[selectedIndex] ?? images[0];

  if (!current) {
    return (
      <div className="aspect-[4/5] w-full flex items-center justify-center bg-[#F5F5F3] text-[#080B12]/25">
        <Layers className="h-12 w-12" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F5F5F3]">
        <Image
          src={current.url}
          alt={current.alt || productName}
          fill
          unoptimized={current.url.startsWith("/api/media/")}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
          {images.map((img, idx) => (
            <button
              key={`${img.url}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View image ${idx + 1} for ${productName}`}
              className={`relative aspect-[4/5] overflow-hidden border transition-opacity ${
                idx === selectedIndex
                  ? "border-[#0035AD] opacity-100"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt || `${productName} view ${idx + 1}`}
                fill
                unoptimized={img.url.startsWith("/api/media/")}
                sizes="100px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
