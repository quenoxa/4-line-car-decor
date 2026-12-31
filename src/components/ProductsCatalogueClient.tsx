"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Layers, MessageCircle, Search, X } from "lucide-react";
import type { CategoryItem, ProductItem } from "@/lib/types";
import {
  buildCategoryEnquiryMessage,
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";

interface ProductsCatalogueClientProps {
  categories: CategoryItem[];
  products: ProductItem[];
  whatsappNumber: string;
  initialCategory?: string;
  initialQuery?: string;
}

export function ProductsCatalogueClient({
  categories,
  products,
  whatsappNumber,
  initialCategory = "all",
  initialQuery = "",
}: ProductsCatalogueClientProps) {
  const [activeCategory, setActiveCategory] = useState(initialCategory || "all");
  const [query, setQuery] = useState(initialQuery);
  const [previewCategory, setPreviewCategory] = useState<CategoryItem | null>(null);

  useEffect(() => {
    if (!previewCategory) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewCategory(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewCategory]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = activeCategory === "all" || p.category_slug === activeCategory;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        p.category_name.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [products, activeCategory, query]);

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter((c) => {
      const catOk = activeCategory === "all" || c.slug === activeCategory;
      const qOk =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [categories, activeCategory, query]);

  return (
    <div className="space-y-12">
      {/* Minimal Underline Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-5 border-b border-[#080B12]/12 min-w-0">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar max-w-full min-w-0">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`shrink-0 pb-2 text-[11px] font-medium tracking-[0.18em] uppercase border-b-2 transition-colors ${
              activeCategory === "all"
                ? "border-[#0035AD] text-[#0035AD]"
                : "border-transparent text-[#080B12]/55 hover:text-[#080B12]"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={`shrink-0 pb-2 text-[11px] font-medium tracking-[0.18em] uppercase border-b-2 transition-colors ${
                activeCategory === cat.slug
                  ? "border-[#0035AD] text-[#0035AD]"
                  : "border-transparent text-[#080B12]/55 hover:text-[#080B12]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#080B12]/45" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="w-full border-b border-[#080B12]/20 bg-transparent pl-6 pr-2 py-2 text-sm text-[#080B12] placeholder-[#080B12]/40 focus:border-[#0035AD] focus:outline-none"
          />
        </div>
      </div>

      {/* Published Products */}
      {filteredProducts.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#0035AD]">
            Showroom Catalogue ({filteredProducts.length})
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
            {filteredProducts.map((product) => (
              <article key={product.id} className="group flex flex-col">
                <Link
                  href={`/products/${product.slug}`}
                  className="relative block aspect-[4/5] overflow-hidden bg-[#F5F5F3] mb-4"
                >
                  {product.image_url ? (
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      fill
                      unoptimized={product.image_url.startsWith("/api/media/")}
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-[#080B12]/25">
                      <Layers className="h-8 w-8" />
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.18em] uppercase text-[#0035AD]">
                      <span>{product.category_name}</span>
                      {product.brand && (
                        <span className="text-[#080B12]/45">{product.brand}</span>
                      )}
                    </div>
                    <Link href={`/products/${product.slug}`}>
                      <h3 className="font-display font-bold text-2xl uppercase text-[#080B12] group-hover:text-[#0035AD] transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-xs leading-relaxed text-[#080B12]/65 line-clamp-2">
                      {product.short_description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#080B12]/10 flex items-center justify-between text-[11px] font-medium tracking-[0.16em] uppercase">
                    <Link
                      href={`/products/${product.slug}`}
                      className="text-[#080B12]/70 hover:text-[#0035AD]"
                    >
                      Details
                    </Link>
                    <a
                      href={buildWhatsAppUrl(
                        buildProductEnquiryMessage(product.name, product.brand),
                        whatsappNumber
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#0035AD] hover:text-[#080B12]"
                    >
                      <span>Enquire</span>
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Editorial Category Grid */}
      <div className="space-y-6">
        <h2 className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#080B12]/55">
          {products.length > 0 ? "Browse Categories" : "Automotive Accessory Categories"}
        </h2>

        {filteredCategories.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#080B12]/55">
            No matching categories found for &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
            {filteredCategories.map((cat, idx) => {
              const imgSrc = cat.image_url || `/images/products/${cat.slug}.webp`;
              return (
                <article key={cat.slug} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => setPreviewCategory(cat)}
                    className="relative block aspect-[4/5] w-full overflow-hidden bg-[#F5F5F3] mb-5 text-left cursor-pointer"
                    aria-label={`View ${cat.name} details`}
                  >
                    <Image
                      src={imgSrc}
                      alt={`${cat.name} — 4 LINE CAR DECORS automotive accessories`}
                      fill
                      unoptimized={imgSrc.startsWith("/api/media/")}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </button>

                  <div className="flex flex-1 flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] tracking-[0.2em] uppercase">
                        <span className="font-mono-spec text-[#0035AD]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="text-[#080B12]/45">Category</span>
                      </div>
                      <h3 className="font-display font-bold text-2xl sm:text-[28px] leading-tight uppercase text-[#080B12] group-hover:text-[#0035AD] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#080B12]/65">
                        {cat.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#080B12]/10 flex items-center justify-between text-[11px] font-medium tracking-[0.16em] uppercase">
                      <button
                        type="button"
                        onClick={() => setPreviewCategory(cat)}
                        className="text-[#080B12]/70 hover:text-[#0035AD]"
                      >
                        Preview
                      </button>

                      <a
                        href={buildWhatsAppUrl(
                          buildCategoryEnquiryMessage(cat.name),
                          whatsappNumber
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#0035AD] hover:text-[#080B12]"
                      >
                        <span>Enquire</span>
                        <ArrowRight className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Minimalist Category Preview Modal */}
      <AnimatePresence>
        {previewCategory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#080B12]/80 p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={previewCategory.name}
          >
            <div className="relative w-full max-w-3xl bg-[#FFFFFF] text-[#080B12] grid grid-cols-1 md:grid-cols-12 overflow-hidden">
              <button
                type="button"
                onClick={() => setPreviewCategory(null)}
                aria-label="Close details"
                className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center bg-[#FFFFFF] text-[#080B12] hover:text-[#0035AD]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="md:col-span-5 relative aspect-[4/5] bg-[#F5F5F3]">
                <Image
                  src={
                    previewCategory.image_url ||
                    `/images/products/${previewCategory.slug}.webp`
                  }
                  alt={previewCategory.name}
                  fill
                  unoptimized={Boolean(
                    previewCategory.image_url?.startsWith("/api/media/")
                  )}
                  sizes="(max-width: 768px) 100vw, 340px"
                  className="object-cover"
                />
              </div>

              <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-between gap-8">
                <div className="space-y-4">
                  <span className="text-[10px] font-medium tracking-[0.24em] uppercase text-[#0035AD]">
                    Category Preview
                  </span>
                  <h3 className="font-display font-bold text-3xl sm:text-4xl uppercase text-[#080B12]">
                    {previewCategory.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#080B12]/70">
                    {previewCategory.description}
                  </p>
                  <p className="text-xs leading-relaxed text-[#080B12]/55 pt-3 border-t border-[#080B12]/10">
                    Illustrative preview. Contact our Coimbatore showroom on WhatsApp for
                    confirmed compatible models, stock, and pricing.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      buildCategoryEnquiryMessage(previewCategory.name),
                      whatsappNumber
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 bg-[#0035AD] text-[#FFFFFF] px-5 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#080B12] transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory(previewCategory.slug);
                      setPreviewCategory(null);
                    }}
                    className="inline-flex items-center justify-center border border-[#080B12]/20 px-5 py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase text-[#080B12] hover:border-[#080B12]"
                  >
                    Filter Catalogue
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
